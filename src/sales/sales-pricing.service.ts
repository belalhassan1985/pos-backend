import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ProductStatus } from '@prisma/client';
import { toDecimal } from '../common/decimal.util';

type SalesTx = Prisma.TransactionClient;

export interface PricedSaleLine {
  productVariantId: string;
  unitId: string;
  batchId?: string;
  taxClassId: string;
  quantity: Prisma.Decimal;
  unitPrice: Prisma.Decimal;
  lineDiscount: Prisma.Decimal;
  taxRate: Prisma.Decimal;
  taxAmount: Prisma.Decimal;
  lineTotal: Prisma.Decimal;
  priceSource: string;
  isWeighted: boolean;
  parsedWeight?: Prisma.Decimal | null;
  productName: string;
  variantName: string | null;
  variantSku: string;
}

export interface SaleTotals {
  subtotal: Prisma.Decimal;
  discountTotal: Prisma.Decimal;
  taxTotal: Prisma.Decimal;
  grandTotal: Prisma.Decimal;
  currency: string;
}

interface ResolveLinesInput {
  tenantId: string;
  customerId?: string;
  priceListId?: string;
  businessDate: Date;
  lines: Array<{
    productVariantId?: string;
    barcode?: string;
    quantity: string;
    batchId?: string;
  }>;
}

@Injectable()
export class SalesPricingService {
  async resolveLines(tx: SalesTx, input: ResolveLinesInput): Promise<{
    lines: PricedSaleLine[];
    totals: SaleTotals;
    priceListId: string;
  }> {
    if (!input.lines.length) {
      throw new BadRequestException('At least one sale line is required.');
    }

    const settings = await tx.tenantSettings.findUnique({
      where: { tenantId: input.tenantId },
      select: { taxMode: true, baseCurrency: true },
    });
    const priceList = await this.resolvePriceList(tx, input);
    const pricedLines: PricedSaleLine[] = [];
    let subtotal = new Prisma.Decimal(0);
    let discountTotal = new Prisma.Decimal(0);
    let taxTotal = new Prisma.Decimal(0);
    let grandTotal = new Prisma.Decimal(0);

    for (const dtoLine of input.lines) {
      if (
        (dtoLine.productVariantId && dtoLine.barcode) ||
        (!dtoLine.productVariantId && !dtoLine.barcode)
      ) {
        throw new BadRequestException('Each sale line must provide exactly one productVariantId or barcode.');
      }

      const quantity = toDecimal(dtoLine.quantity, 'quantity');
      if (quantity.lte(0)) {
        throw new BadRequestException('quantity must be greater than zero.');
      }

      const variant = await this.resolveVariant(tx, input.tenantId, dtoLine);
      await this.ensureBatch(tx, input.tenantId, variant.productId, dtoLine.batchId);
      const unitPrice = await this.resolveUnitPrice(tx, {
        tenantId: input.tenantId,
        priceListId: priceList.id,
        productVariantId: variant.id,
        quantity,
        businessDate: input.businessDate,
      });
      const taxRate = await this.resolveTaxRate(
        tx,
        input.tenantId,
        variant.product.taxClassId,
        input.businessDate,
      );
      const lineDiscount = new Prisma.Decimal(0);
      const grossBeforeTax = quantity.mul(unitPrice).minus(lineDiscount);
      const taxParts = this.calculateTax(grossBeforeTax, taxRate, settings?.taxMode ?? 'Exclusive');

      pricedLines.push({
        productVariantId: variant.id,
        unitId: variant.product.unitId,
        batchId: dtoLine.batchId,
        taxClassId: variant.product.taxClassId,
        quantity,
        unitPrice,
        lineDiscount,
        taxRate,
        taxAmount: taxParts.taxAmount,
        lineTotal: taxParts.lineTotal,
        priceSource: `PriceList:${priceList.id}`,
        isWeighted: variant.product.isWeighted,
        parsedWeight: variant.product.isWeighted ? quantity : null,
        productName: variant.product.name,
        variantName: variant.name,
        variantSku: variant.variantSku,
      });

      subtotal = subtotal.plus(taxParts.subtotal);
      discountTotal = discountTotal.plus(lineDiscount);
      taxTotal = taxTotal.plus(taxParts.taxAmount);
      grandTotal = grandTotal.plus(taxParts.lineTotal);
    }

    return {
      lines: pricedLines,
      priceListId: priceList.id,
      totals: {
        subtotal,
        discountTotal,
        taxTotal,
        grandTotal,
        currency: priceList.currency ?? settings?.baseCurrency ?? 'IQD',
      },
    };
  }

  private async resolvePriceList(tx: SalesTx, input: ResolveLinesInput) {
    if (input.priceListId) {
      const priceList = await tx.priceList.findFirst({
        where: this.activePriceListWhere(input.tenantId, input.businessDate, input.priceListId),
      });

      if (!priceList) {
        throw new NotFoundException('Price list not found for this tenant.');
      }

      return priceList;
    }

    if (input.customerId) {
      const customer = await tx.customer.findFirst({
        where: { id: input.customerId, tenantId: input.tenantId, deletedAt: null, isActive: true },
        select: { priceListId: true },
      });

      if (!customer) {
        throw new NotFoundException('Customer not found for this tenant.');
      }

      if (customer.priceListId) {
        const customerPriceList = await tx.priceList.findFirst({
          where: this.activePriceListWhere(input.tenantId, input.businessDate, customer.priceListId),
        });

        if (customerPriceList) {
          return customerPriceList;
        }
      }
    }

    const defaultPriceList = await tx.priceList.findFirst({
      where: {
        ...this.activePriceListWhere(input.tenantId, input.businessDate),
        isDefault: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!defaultPriceList) {
      throw new NotFoundException('Default active price list not found for this tenant.');
    }

    return defaultPriceList;
  }

  private activePriceListWhere(tenantId: string, businessDate: Date, id?: string) {
    return {
      id,
      tenantId,
      deletedAt: null,
      OR: [{ effectiveFrom: null }, { effectiveFrom: { lte: businessDate } }],
      AND: [{ OR: [{ effectiveTo: null }, { effectiveTo: { gte: businessDate } }] }],
    } satisfies Prisma.PriceListWhereInput;
  }

  private async resolveVariant(
    tx: SalesTx,
    tenantId: string,
    line: { productVariantId?: string; barcode?: string },
  ) {
    const where = line.productVariantId
      ? { id: line.productVariantId, tenantId }
      : { tenantId, barcodes: { some: { value: line.barcode?.trim() } } };

    const variant = await tx.productVariant.findFirst({
      where: {
        ...where,
        deletedAt: null,
        product: { deletedAt: null, status: ProductStatus.Active },
      },
      include: {
        product: { select: { id: true, name: true, unitId: true, taxClassId: true, isWeighted: true } },
      },
    });

    if (!variant) {
      throw new NotFoundException('Product variant not found for this tenant.');
    }

    return variant;
  }

  private async resolveUnitPrice(
    tx: SalesTx,
    input: {
      tenantId: string;
      priceListId: string;
      productVariantId: string;
      quantity: Prisma.Decimal;
      businessDate: Date;
    },
  ): Promise<Prisma.Decimal> {
    const item = await tx.priceListItem.findFirst({
      where: {
        tenantId: input.tenantId,
        priceListId: input.priceListId,
        productVariantId: input.productVariantId,
        minQuantity: { lte: input.quantity },
        OR: [{ effectiveFrom: null }, { effectiveFrom: { lte: input.businessDate } }],
        AND: [{ OR: [{ effectiveTo: null }, { effectiveTo: { gte: input.businessDate } }] }],
      },
      orderBy: { minQuantity: 'desc' },
    });

    if (!item) {
      throw new NotFoundException('Price list item not found for a sale line variant.');
    }

    return item.unitPrice;
  }

  private async resolveTaxRate(
    tx: SalesTx,
    tenantId: string,
    taxClassId: string,
    businessDate: Date,
  ): Promise<Prisma.Decimal> {
    const rate = await tx.taxRate.findFirst({
      where: {
        tenantId,
        taxClassId,
        effectiveFrom: { lte: businessDate },
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: businessDate } }],
      },
      orderBy: { effectiveFrom: 'desc' },
    });

    return rate?.rate ?? new Prisma.Decimal(0);
  }

  private calculateTax(amount: Prisma.Decimal, rate: Prisma.Decimal, taxMode: 'Inclusive' | 'Exclusive') {
    if (amount.lt(0)) {
      throw new BadRequestException('Line total cannot be negative.');
    }

    if (rate.lte(0)) {
      return { subtotal: amount, taxAmount: new Prisma.Decimal(0), lineTotal: amount };
    }

    if (taxMode === 'Inclusive') {
      const divisor = new Prisma.Decimal(1).plus(rate);
      const subtotal = amount.div(divisor);
      const taxAmount = amount.minus(subtotal);
      return { subtotal, taxAmount, lineTotal: amount };
    }

    const taxAmount = amount.mul(rate);
    return { subtotal: amount, taxAmount, lineTotal: amount.plus(taxAmount) };
  }

  private async ensureBatch(
    tx: SalesTx,
    tenantId: string,
    productId: string,
    batchId?: string,
  ): Promise<void> {
    if (!batchId) {
      return;
    }

    const batch = await tx.batch.findFirst({
      where: { id: batchId, tenantId, productId },
      select: { id: true },
    });

    if (!batch) {
      throw new NotFoundException('Batch not found for this tenant/product.');
    }
  }
}
