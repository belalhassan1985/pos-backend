import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CashMovementType, MovementType, PaymentMethod, Prisma, SaleStatus, ShiftStatus } from '@prisma/client';
import { mapPrismaError } from '../common/prisma-error.util';
import { InventoryPostingService } from '../inventory/inventory-posting.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDraftSaleDto } from './dto/create-draft-sale.dto';
import { CreatePosSaleDto } from './dto/create-pos-sale.dto';
import { PostDraftSaleDto } from './dto/post-draft-sale.dto';
import { PaymentsService, PreparedPayment } from './payments.service';
import { PricedSaleLine, SalesPricingService, SaleTotals } from './sales-pricing.service';

type SalesTx = Prisma.TransactionClient;
type ReceiptSale = {
  id: string;
  number: string;
  status: SaleStatus;
  businessDate: Date;
  currency: string;
  subtotal: Prisma.Decimal;
  discountTotal: Prisma.Decimal;
  taxTotal: Prisma.Decimal;
  grandTotal: Prisma.Decimal;
  paidTotal: Prisma.Decimal;
  changeDue: Prisma.Decimal;
  lines: unknown[];
  payments: unknown[];
  taxes: unknown[];
};

@Injectable()
export class SalesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pricing: SalesPricingService,
    private readonly payments: PaymentsService,
    private readonly inventoryPosting: InventoryPostingService,
  ) {}

  async createDraft(tenantId: string, userId: string, dto: CreateDraftSaleDto) {
    try {
      return await this.prisma.transactionForTenant(tenantId, async (tx) => {
        const businessDate = this.parseBusinessDate(dto.businessDate);
        await this.validateHeader(tx as SalesTx, tenantId, {
          branchId: dto.branchId,
          shiftId: dto.shiftId,
          registerId: dto.registerId,
          customerId: dto.customerId,
        });
        const resolved = await this.pricing.resolveLines(tx as SalesTx, {
          tenantId,
          customerId: dto.customerId,
          priceListId: dto.priceListId,
          businessDate,
          lines: dto.lines,
        });

        return tx.sale.create({
          data: {
            tenantId,
            number: dto.number.trim(),
            status: SaleStatus.Draft,
            branchId: dto.branchId,
            shiftId: dto.shiftId,
            registerId: dto.registerId,
            cashierId: userId,
            customerId: dto.customerId,
            subtotal: resolved.totals.subtotal,
            discountTotal: resolved.totals.discountTotal,
            taxTotal: resolved.totals.taxTotal,
            grandTotal: resolved.totals.grandTotal,
            paidTotal: new Prisma.Decimal(0),
            changeDue: new Prisma.Decimal(0),
            costTotal: new Prisma.Decimal(0),
            currency: resolved.totals.currency,
            businessDate,
            lines: { create: this.createLineInputs(tenantId, resolved.lines, businessDate) },
            taxes: { create: this.createTaxInputs(tenantId, resolved.lines) },
          },
          include: this.includeSale(),
        });
      });
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findDrafts(tenantId: string) {
    return this.prisma.sale.findMany({
      where: { tenantId, status: SaleStatus.Draft },
      include: this.includeSale(),
      orderBy: { createdAt: 'desc' },
    });
  }

  findSales(tenantId: string) {
    return this.prisma.sale.findMany({
      where: { tenantId, status: { not: SaleStatus.Draft } },
      include: this.includeSale(),
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const sale = await this.prisma.sale.findFirst({
      where: { id, tenantId },
      include: this.includeSale(),
    });

    if (!sale) {
      throw new NotFoundException('Sale not found.');
    }

    return sale;
  }

  async cancelDraft(tenantId: string, id: string) {
    const sale = await this.findOne(tenantId, id);
    if (sale.status !== SaleStatus.Draft) {
      throw new BadRequestException('Only draft sales can be cancelled.');
    }

    await this.prisma.transactionForTenant(tenantId, (tx) =>
      tx.sale.update({ where: { id }, data: { status: SaleStatus.Void } }),
    );

    return this.findOne(tenantId, id);
  }

  async postDraft(tenantId: string, id: string, dto: PostDraftSaleDto) {
    try {
      return await this.prisma.transactionForTenant(tenantId, async (tx) => {
        const sale = await tx.sale.findFirst({
          where: { id, tenantId },
          include: { lines: true },
        });

        if (!sale) {
          throw new NotFoundException('Draft sale not found.');
        }

        if (sale.status !== SaleStatus.Draft) {
          throw new BadRequestException('Only draft sales can be posted.');
        }

        const location = await this.inventoryPosting.getOrCreateWarehouseLocation(
          tx as SalesTx,
          tenantId,
          dto.warehouseId,
        );
        await this.ensureWarehouseMatchesBranch(tx as SalesTx, tenantId, dto.warehouseId, sale.branchId);
        const preparedPayments = this.payments.preparePayments(dto.payments, sale.grandTotal);
        const costTotal = await this.postInventoryForExistingLines(
          tx as SalesTx,
          tenantId,
          sale.id,
          location.id,
          sale.businessDate,
          sale.lines,
        );

        await this.createPayments(tx as SalesTx, tenantId, sale.id, preparedPayments.payments);
        await this.createCashMovements(
          tx as SalesTx,
          tenantId,
          sale.id,
          sale.shiftId,
          preparedPayments.payments,
        );

        const updated = await tx.sale.update({
          where: { id: sale.id },
          data: {
            status: SaleStatus.Finalized,
            paidTotal: preparedPayments.paidTotal,
            changeDue: preparedPayments.changeDue,
            costTotal,
          },
          include: this.includeSale(),
        });

        return this.withReceiptPayload(updated);
      });
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  async createFinalized(tenantId: string, userId: string, dto: CreatePosSaleDto) {
    try {
      return await this.prisma.transactionForTenant(tenantId, async (tx) => {
        const businessDate = this.parseBusinessDate(dto.businessDate);
        await this.validateHeader(tx as SalesTx, tenantId, {
          branchId: dto.branchId,
          shiftId: dto.shiftId,
          registerId: dto.registerId,
          customerId: dto.customerId,
        });
        await this.ensureWarehouseMatchesBranch(tx as SalesTx, tenantId, dto.warehouseId, dto.branchId);
        const location = await this.inventoryPosting.getOrCreateWarehouseLocation(
          tx as SalesTx,
          tenantId,
          dto.warehouseId,
        );
        const resolved = await this.pricing.resolveLines(tx as SalesTx, {
          tenantId,
          customerId: dto.customerId,
          priceListId: dto.priceListId,
          businessDate,
          lines: dto.lines,
        });
        const preparedPayments = this.payments.preparePayments(
          dto.payments,
          resolved.totals.grandTotal,
        );
        const lineCosts = await this.resolveLineCosts(
          tx as SalesTx,
          tenantId,
          location.id,
          resolved.lines,
        );
        const costTotal = lineCosts.reduce(
          (total, line) => total.plus(line.unitCost.mul(line.quantity)),
          new Prisma.Decimal(0),
        );

        const sale = await tx.sale.create({
          data: {
            tenantId,
            number: dto.number.trim(),
            status: SaleStatus.Finalized,
            branchId: dto.branchId,
            shiftId: dto.shiftId,
            registerId: dto.registerId,
            cashierId: userId,
            customerId: dto.customerId,
            subtotal: resolved.totals.subtotal,
            discountTotal: resolved.totals.discountTotal,
            taxTotal: resolved.totals.taxTotal,
            grandTotal: resolved.totals.grandTotal,
            paidTotal: preparedPayments.paidTotal,
            changeDue: preparedPayments.changeDue,
            costTotal,
            currency: resolved.totals.currency,
            businessDate,
            lines: {
              create: this.createLineInputs(
                tenantId,
                resolved.lines.map((line, index) => ({
                  ...line,
                  unitCostAtSale: lineCosts[index]?.unitCost,
                })),
                businessDate,
              ),
            },
            taxes: { create: this.createTaxInputs(tenantId, resolved.lines) },
          },
        });

        await this.createPayments(tx as SalesTx, tenantId, sale.id, preparedPayments.payments);
        await this.createCashMovements(
          tx as SalesTx,
          tenantId,
          sale.id,
          dto.shiftId,
          preparedPayments.payments,
        );

        for (const line of resolved.lines) {
          const unitCost =
            lineCosts.find((cost) => cost.productVariantId === line.productVariantId)?.unitCost ??
            new Prisma.Decimal(0);
          await this.inventoryPosting.postWithinTransaction(tx as SalesTx, {
            tenantId,
            productVariantId: line.productVariantId,
            locationId: location.id,
            batchId: line.batchId,
            movementType: MovementType.Sale,
            quantityDelta: line.quantity.negated(),
            unitCost,
            sourceType: 'Sale',
            sourceId: sale.id,
            businessDate,
          });
        }

        const finalized = await tx.sale.findUniqueOrThrow({
          where: { id: sale.id },
          include: this.includeSale(),
        });

        return this.withReceiptPayload(finalized);
      });
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  receipt(tenantId: string, id: string) {
    return this.findOne(tenantId, id).then((sale) => this.withReceiptPayload(sale).receipt);
  }

  private includeSale() {
    return {
      branch: true,
      shift: true,
      register: true,
      customer: true,
      lines: {
        include: {
          productVariant: { include: { product: true } },
          unit: true,
          taxClass: true,
        },
      },
      payments: true,
      taxes: { include: { taxClass: true } },
    } satisfies Prisma.SaleInclude;
  }

  private createLineInputs(
    tenantId: string,
    lines: Array<PricedSaleLine & { unitCostAtSale?: Prisma.Decimal }>,
    businessDate: Date,
  ) {
    return lines.map((line) => ({
      tenantId,
      productVariantId: line.productVariantId,
      unitId: line.unitId,
      batchId: line.batchId,
      taxClassId: line.taxClassId,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      lineDiscount: line.lineDiscount,
      taxRate: line.taxRate,
      taxAmount: line.taxAmount,
      lineTotal: line.lineTotal,
      unitCostAtSale: line.unitCostAtSale ?? new Prisma.Decimal(0),
      priceSource: line.priceSource,
      isWeighted: line.isWeighted,
      parsedWeight: line.parsedWeight,
      businessDate,
    }));
  }

  private createTaxInputs(tenantId: string, lines: PricedSaleLine[]) {
    const grouped = new Map<string, { rate: Prisma.Decimal; base: Prisma.Decimal; amount: Prisma.Decimal }>();

    for (const line of lines) {
      const existing = grouped.get(line.taxClassId);
      const base = line.lineTotal.minus(line.taxAmount);

      if (existing) {
        existing.base = existing.base.plus(base);
        existing.amount = existing.amount.plus(line.taxAmount);
      } else {
        grouped.set(line.taxClassId, {
          rate: line.taxRate,
          base,
          amount: line.taxAmount,
        });
      }
    }

    return Array.from(grouped.entries()).map(([taxClassId, tax]) => ({
      tenantId,
      taxClassId,
      rate: tax.rate,
      base: tax.base,
      amount: tax.amount,
    }));
  }

  private async validateHeader(
    tx: SalesTx,
    tenantId: string,
    input: {
      branchId: string;
      shiftId: string;
      registerId?: string;
      customerId?: string;
    },
  ): Promise<void> {
    const branch = await tx.branch.findFirst({
      where: { id: input.branchId, tenantId, deletedAt: null, isActive: true },
      select: { id: true },
    });
    if (!branch) throw new NotFoundException('Branch not found for this tenant.');

    const shift = await tx.shift.findFirst({
      where: {
        id: input.shiftId,
        tenantId,
        status: ShiftStatus.Open,
        register: { branchId: input.branchId },
      },
      select: { id: true, registerId: true },
    });
    if (!shift) throw new NotFoundException('Open shift not found for this branch.');

    if (input.registerId) {
      const register = await tx.register.findFirst({
        where: {
          id: input.registerId,
          tenantId,
          branchId: input.branchId,
          isActive: true,
        },
        select: { id: true },
      });
      if (!register) throw new NotFoundException('Register not found for this tenant/branch.');

      if (shift.registerId !== input.registerId) {
        throw new BadRequestException('Register does not match the open shift.');
      }
    }

    if (input.customerId) {
      const customer = await tx.customer.findFirst({
        where: { id: input.customerId, tenantId, deletedAt: null, isActive: true },
        select: { id: true },
      });
      if (!customer) throw new NotFoundException('Customer not found for this tenant.');
    }
  }

  private async ensureWarehouseMatchesBranch(
    tx: SalesTx,
    tenantId: string,
    warehouseId: string,
    branchId: string,
  ): Promise<void> {
    const warehouse = await tx.warehouse.findFirst({
      where: { id: warehouseId, tenantId, deletedAt: null, isActive: true },
      select: { id: true, branchId: true },
    });

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found for this tenant.');
    }

    if (warehouse.branchId && warehouse.branchId !== branchId) {
      throw new BadRequestException('Warehouse does not belong to the sale branch.');
    }
  }

  private async resolveLineCosts(
    tx: SalesTx,
    tenantId: string,
    locationId: string,
    lines: PricedSaleLine[],
  ): Promise<Array<{ productVariantId: string; quantity: Prisma.Decimal; unitCost: Prisma.Decimal }>> {
    const costs = [];

    for (const line of lines) {
      const stockItem = await tx.stockItem.findUnique({
        where: {
          tenantId_productVariantId_locationId: {
            tenantId,
            productVariantId: line.productVariantId,
            locationId,
          },
        },
        select: { averageCost: true },
      });
      costs.push({
        productVariantId: line.productVariantId,
        quantity: line.quantity,
        unitCost: stockItem?.averageCost ?? new Prisma.Decimal(0),
      });
    }

    return costs;
  }

  private async postInventoryForExistingLines(
    tx: SalesTx,
    tenantId: string,
    saleId: string,
    locationId: string,
    businessDate: Date,
    lines: Array<{
      productVariantId: string;
      batchId: string | null;
      quantity: Prisma.Decimal;
      id: string;
    }>,
  ): Promise<Prisma.Decimal> {
    let costTotal = new Prisma.Decimal(0);

    for (const line of lines) {
      const stockItem = await tx.stockItem.findUnique({
        where: {
          tenantId_productVariantId_locationId: {
            tenantId,
            productVariantId: line.productVariantId,
            locationId,
          },
        },
        select: { averageCost: true },
      });
      const unitCost = stockItem?.averageCost ?? new Prisma.Decimal(0);
      costTotal = costTotal.plus(unitCost.mul(line.quantity));

      await tx.saleLine.update({
        where: { id: line.id },
        data: { unitCostAtSale: unitCost },
      });

      await this.inventoryPosting.postWithinTransaction(tx, {
        tenantId,
        productVariantId: line.productVariantId,
        locationId,
        batchId: line.batchId ?? undefined,
        movementType: MovementType.Sale,
        quantityDelta: line.quantity.negated(),
        unitCost,
        sourceType: 'Sale',
        sourceId: saleId,
        businessDate,
      });
    }

    return costTotal;
  }

  private async createPayments(
    tx: SalesTx,
    tenantId: string,
    saleId: string,
    payments: PreparedPayment[],
  ): Promise<void> {
    await tx.salePayment.createMany({
      data: payments.map((payment) => ({
        tenantId,
        saleId,
        method: payment.method,
        amount: payment.amount,
        tendered: payment.tendered,
        change: payment.change,
        cardRef: payment.cardRef,
        externalAuthorized: payment.externalAuthorized,
      })),
    });
  }

  private async createCashMovements(
    tx: SalesTx,
    tenantId: string,
    saleId: string,
    shiftId: string,
    payments: PreparedPayment[],
  ): Promise<void> {
    const cashAmount = payments
      .filter((payment) => payment.method === PaymentMethod.Cash)
      .reduce((total, payment) => total.plus(payment.amount), new Prisma.Decimal(0));

    if (cashAmount.lte(0)) {
      return;
    }

    await tx.cashMovement.create({
      data: {
        tenantId,
        shiftId,
        movementType: CashMovementType.CashSale,
        amount: cashAmount,
        reason: 'POS sale',
        saleId,
      },
    });
  }

  private withReceiptPayload<T extends ReceiptSale>(sale: T) {
    return {
      sale,
      receipt: {
        saleId: sale.id,
        number: sale.number,
        status: sale.status,
        businessDate: sale.businessDate,
        currency: sale.currency,
        subtotal: sale.subtotal,
        discountTotal: sale.discountTotal,
        taxTotal: sale.taxTotal,
        grandTotal: sale.grandTotal,
        paidTotal: sale.paidTotal,
        changeDue: sale.changeDue,
        lines: sale.lines,
        payments: sale.payments,
        taxes: sale.taxes,
      },
    };
  }

  private parseBusinessDate(value?: string): Date {
    if (!value) {
      const now = new Date();
      return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('businessDate is invalid.');
    }

    return date;
  }
}
