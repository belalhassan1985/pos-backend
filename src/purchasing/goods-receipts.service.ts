import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { MovementType, Prisma, PurchaseOrderStatus } from '@prisma/client';
import { assertGreaterThanZero, optionalDate, toDecimal } from '../common/decimal.util';
import { mapPrismaError } from '../common/prisma-error.util';
import { InventoryPostingService } from '../inventory/inventory-posting.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGoodsReceiptDto } from './dto/goods-receipt.dto';

@Injectable()
export class GoodsReceiptsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryPosting: InventoryPostingService,
  ) {}

  async create(tenantId: string, userId: string, dto: CreateGoodsReceiptDto) {
    if (!dto.lines.length) throw new BadRequestException('At least one receipt line is required.');
    const businessDate = this.inventoryPosting.parseBusinessDate(dto.businessDate ?? dto.receivedAt);

    try {
      return await this.prisma.transactionForTenant(tenantId, async (tx) => {
        await this.ensureSupplier(tx as Prisma.TransactionClient, tenantId, dto.supplierId);
        const order = dto.purchaseOrderId
          ? await this.ensurePurchaseOrder(tx as Prisma.TransactionClient, tenantId, dto.purchaseOrderId, dto.supplierId)
          : null;
        const location = await this.inventoryPosting.getOrCreateWarehouseLocation(
          tx as Prisma.TransactionClient,
          tenantId,
          dto.warehouseId,
        );

        const receipt = await tx.goodsReceipt.create({
          data: {
            tenantId,
            number: dto.number.trim(),
            purchaseOrderId: dto.purchaseOrderId,
            supplierId: dto.supplierId,
            locationId: location.id,
            receivedAt: optionalDate(dto.receivedAt) ?? new Date(),
            createdById: userId,
          },
        });

        const postedLines = [];

        for (const line of dto.lines) {
          const qtyReceived = toDecimal(line.qtyReceived, 'qtyReceived');
          const unitCost = toDecimal(line.unitCost, 'unitCost');
          assertGreaterThanZero(qtyReceived, 'qtyReceived');
          await this.ensureVariant(tx as Prisma.TransactionClient, tenantId, line.productVariantId);
          const batchId = await this.findOrCreateBatch(tx as Prisma.TransactionClient, tenantId, line);

          const receiptLine = await tx.goodsReceiptLine.create({
            data: {
              tenantId,
              goodsReceiptId: receipt.id,
              productVariantId: line.productVariantId,
              qtyReceived,
              unitCost,
              batchNumber: line.batchNumber?.trim(),
              expiryDate: optionalDate(line.expiryDate),
            },
          });

          if (order) {
            await this.incrementPurchaseOrderLineReceived(
              tx as Prisma.TransactionClient,
              tenantId,
              order.id,
              line.productVariantId,
              qtyReceived,
            );
          }

          const posting = await this.inventoryPosting.postWithinTransaction(tx as Prisma.TransactionClient, {
            tenantId,
            productVariantId: line.productVariantId,
            locationId: location.id,
            batchId,
            quantityDelta: qtyReceived,
            unitCost,
            movementType: MovementType.Receipt,
            sourceType: 'GoodsReceipt',
            sourceId: receipt.id,
            businessDate,
          });

          postedLines.push({ goodsReceiptLineId: receiptLine.id, ...posting });
        }

        if (order) {
          await this.refreshPurchaseOrderReceiptStatus(tx as Prisma.TransactionClient, tenantId, order.id);
        }

        return { ...receipt, lines: postedLines };
      });
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string) {
    return this.prisma.goodsReceipt.findMany({
      where: { tenantId },
      include: this.includeRelations(),
      orderBy: { receivedAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const receipt = await this.prisma.goodsReceipt.findFirst({
      where: { id, tenantId },
      include: this.includeRelations(),
    });
    if (!receipt) throw new NotFoundException('Goods receipt not found.');
    return receipt;
  }

  private includeRelations() {
    return {
      supplier: true,
      purchaseOrder: true,
      location: { include: { warehouse: true } },
      lines: { include: { productVariant: true } },
    } satisfies Prisma.GoodsReceiptInclude;
  }

  private async ensureSupplier(tx: Prisma.TransactionClient, tenantId: string, supplierId: string) {
    const supplier = await tx.supplier.findFirst({
      where: { id: supplierId, tenantId, deletedAt: null, isActive: true },
      select: { id: true },
    });
    if (!supplier) throw new NotFoundException('Supplier not found for this tenant.');
  }

  private async ensurePurchaseOrder(
    tx: Prisma.TransactionClient,
    tenantId: string,
    purchaseOrderId: string,
    supplierId: string,
  ) {
    const order = await tx.purchaseOrder.findFirst({
      where: {
        id: purchaseOrderId,
        tenantId,
        supplierId,
        status: { notIn: [PurchaseOrderStatus.Cancelled, PurchaseOrderStatus.Closed] },
      },
      include: { lines: true },
    });
    if (!order) throw new NotFoundException('Purchase order not found for this supplier.');
    return order;
  }

  private async ensureVariant(tx: Prisma.TransactionClient, tenantId: string, productVariantId: string) {
    const variant = await tx.productVariant.findFirst({
      where: { id: productVariantId, tenantId, deletedAt: null, product: { deletedAt: null } },
      select: { id: true },
    });
    if (!variant) throw new NotFoundException('Product variant not found for this tenant.');
  }

  private async findOrCreateBatch(
    tx: Prisma.TransactionClient,
    tenantId: string,
    line: { productVariantId: string; batchNumber?: string; expiryDate?: string },
  ): Promise<string | undefined> {
    if (!line.batchNumber) return undefined;
    const variant = await tx.productVariant.findFirst({
      where: { id: line.productVariantId, tenantId },
      select: { productId: true },
    });
    if (!variant) throw new NotFoundException('Product variant not found for batch.');

    const batchNumber = line.batchNumber.trim();
    const existing = await tx.batch.findUnique({
      where: {
        tenantId_productId_batchNumber: {
          tenantId,
          productId: variant.productId,
          batchNumber,
        },
      },
      select: { id: true },
    });
    if (existing) return existing.id;

    const batch = await tx.batch.create({
      data: {
        tenantId,
        productId: variant.productId,
        batchNumber,
        expiryDate: optionalDate(line.expiryDate),
      },
      select: { id: true },
    });
    return batch.id;
  }

  private async incrementPurchaseOrderLineReceived(
    tx: Prisma.TransactionClient,
    tenantId: string,
    purchaseOrderId: string,
    productVariantId: string,
    qtyReceived: Prisma.Decimal,
  ): Promise<void> {
    const line = await tx.purchaseOrderLine.findFirst({
      where: { tenantId, purchaseOrderId, productVariantId },
      select: { id: true },
    });
    if (!line) throw new BadRequestException('Received product variant is not on the purchase order.');
    await tx.purchaseOrderLine.update({
      where: { id: line.id },
      data: { qtyReceived: { increment: qtyReceived } },
    });
  }

  private async refreshPurchaseOrderReceiptStatus(
    tx: Prisma.TransactionClient,
    tenantId: string,
    purchaseOrderId: string,
  ): Promise<void> {
    const lines = await tx.purchaseOrderLine.findMany({
      where: { tenantId, purchaseOrderId },
      select: { qtyOrdered: true, qtyReceived: true },
    });
    const anyReceived = lines.some((line) => line.qtyReceived.gt(0));
    const allReceived = lines.length > 0 && lines.every((line) => line.qtyReceived.gte(line.qtyOrdered));
    const status = allReceived
      ? PurchaseOrderStatus.Received
      : anyReceived
        ? PurchaseOrderStatus.PartiallyReceived
        : PurchaseOrderStatus.Placed;
    await tx.purchaseOrder.update({ where: { id: purchaseOrderId }, data: { status } });
  }
}
