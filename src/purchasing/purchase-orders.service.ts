import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, PurchaseOrderStatus } from '@prisma/client';
import { assertGreaterThanZero, optionalDate, toDecimal } from '../common/decimal.util';
import { mapPrismaError } from '../common/prisma-error.util';
import { InventoryPostingService } from '../inventory/inventory-posting.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePurchaseOrderDto, UpdatePurchaseOrderDto } from './dto/purchase-order.dto';

@Injectable()
export class PurchaseOrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryPosting: InventoryPostingService,
  ) {}

  async create(tenantId: string, userId: string, dto: CreatePurchaseOrderDto) {
    if (!dto.lines.length) {
      throw new BadRequestException('At least one purchase order line is required.');
    }

    try {
      return await this.prisma.transactionForTenant(tenantId, async (tx) => {
        await this.ensureSupplier(tx as Prisma.TransactionClient, tenantId, dto.supplierId);
        const location = await this.inventoryPosting.getOrCreateWarehouseLocation(
          tx as Prisma.TransactionClient,
          tenantId,
          dto.warehouseId,
        );

        let subtotal = new Prisma.Decimal(0);
        const lines = [];

        for (const line of dto.lines) {
          await Promise.all([
            this.ensureVariant(tx as Prisma.TransactionClient, tenantId, line.productVariantId),
            this.ensureUnit(tx as Prisma.TransactionClient, tenantId, line.unitId),
          ]);
          const qtyOrdered = toDecimal(line.qtyOrdered, 'qtyOrdered');
          const unitCost = toDecimal(line.unitCost, 'unitCost');
          assertGreaterThanZero(qtyOrdered, 'qtyOrdered');
          const lineTotal = qtyOrdered.mul(unitCost);
          subtotal = subtotal.plus(lineTotal);
          lines.push({ ...line, qtyOrdered, unitCost, lineTotal });
        }

        return tx.purchaseOrder.create({
          data: {
            tenantId,
            number: dto.number.trim(),
            supplierId: dto.supplierId,
            locationId: location.id,
            expectedAt: optionalDate(dto.expectedAt),
            subtotal,
            taxTotal: new Prisma.Decimal(0),
            total: subtotal,
            createdById: userId,
            lines: {
              create: lines.map((line) => ({
                tenantId,
                productVariantId: line.productVariantId,
                unitId: line.unitId,
                qtyOrdered: line.qtyOrdered,
                unitCost: line.unitCost,
                lineTotal: line.lineTotal,
              })),
            },
          },
          include: this.includeRelations(),
        });
      });
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string) {
    return this.prisma.purchaseOrder.findMany({
      where: { tenantId },
      include: this.includeRelations(),
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const order = await this.prisma.purchaseOrder.findFirst({
      where: { id, tenantId },
      include: this.includeRelations(),
    });

    if (!order) {
      throw new NotFoundException('Purchase order not found.');
    }

    return order;
  }

  async update(tenantId: string, id: string, dto: UpdatePurchaseOrderDto) {
    await this.findOne(tenantId, id);

    await this.prisma.transactionForTenant(tenantId, (tx) =>
      tx.purchaseOrder.update({
        where: { id },
        data: { expectedAt: optionalDate(dto.expectedAt) },
      }),
    );

    return this.findOne(tenantId, id);
  }

  async place(tenantId: string, id: string) {
    const order = await this.findOne(tenantId, id);
    if (order.status !== PurchaseOrderStatus.Draft) {
      throw new BadRequestException('Only draft purchase orders can be placed.');
    }

    await this.prisma.transactionForTenant(tenantId, (tx) =>
      tx.purchaseOrder.update({
        where: { id },
        data: { status: PurchaseOrderStatus.Placed },
      }),
    );

    return this.findOne(tenantId, id);
  }

  async cancel(tenantId: string, id: string) {
    const order = await this.findOne(tenantId, id);
    if (
      order.status === PurchaseOrderStatus.Received ||
      order.status === PurchaseOrderStatus.Closed
    ) {
      throw new BadRequestException('Received or closed purchase orders cannot be cancelled.');
    }

    await this.prisma.transactionForTenant(tenantId, (tx) =>
      tx.purchaseOrder.update({
        where: { id },
        data: { status: PurchaseOrderStatus.Cancelled },
      }),
    );

    return this.findOne(tenantId, id);
  }

  private includeRelations() {
    return {
      supplier: true,
      location: { include: { warehouse: true } },
      lines: { include: { productVariant: true, unit: true } },
    } satisfies Prisma.PurchaseOrderInclude;
  }

  private async ensureSupplier(tx: Prisma.TransactionClient, tenantId: string, supplierId: string) {
    const supplier = await tx.supplier.findFirst({
      where: { id: supplierId, tenantId, deletedAt: null, isActive: true },
      select: { id: true },
    });
    if (!supplier) throw new NotFoundException('Supplier not found for this tenant.');
  }

  private async ensureVariant(tx: Prisma.TransactionClient, tenantId: string, productVariantId: string) {
    const variant = await tx.productVariant.findFirst({
      where: { id: productVariantId, tenantId, deletedAt: null, product: { deletedAt: null } },
      select: { id: true },
    });
    if (!variant) throw new NotFoundException('Product variant not found for this tenant.');
  }

  private async ensureUnit(tx: Prisma.TransactionClient, tenantId: string, unitId: string) {
    const unit = await tx.unit.findFirst({ where: { id: unitId, tenantId }, select: { id: true } });
    if (!unit) throw new NotFoundException('Unit not found for this tenant.');
  }
}
