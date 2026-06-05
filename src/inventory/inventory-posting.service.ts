import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { LocationKind, MovementType, Prisma, RecordSource } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { assertGreaterThanZero } from '../common/decimal.util';
import { PrismaService } from '../prisma/prisma.service';

type InventoryTx = Prisma.TransactionClient;

export interface PostingInput {
  tenantId: string;
  productVariantId: string;
  locationId: string;
  quantityDelta: Prisma.Decimal;
  unitCost?: Prisma.Decimal;
  movementType: MovementType;
  sourceType: string;
  sourceId: string;
  businessDate: Date;
  batchId?: string;
}

export interface PostingResult {
  stockItemId: string;
  movementId: string;
  productVariantId: string;
  locationId: string;
  quantityBefore: Prisma.Decimal;
  quantityAfter: Prisma.Decimal;
  quantityDelta: Prisma.Decimal;
}

@Injectable()
export class InventoryPostingService {
  constructor(private readonly prisma: PrismaService) {}

  async post(tenantId: string, input: Omit<PostingInput, 'tenantId'>): Promise<PostingResult> {
    return this.prisma.transactionForTenant(tenantId, (tx) =>
      this.postWithinTransaction(tx as InventoryTx, { ...input, tenantId }),
    );
  }

  async postWithinTransaction(tx: InventoryTx, input: PostingInput): Promise<PostingResult> {
    await Promise.all([
      this.ensureVariant(tx, input.tenantId, input.productVariantId),
      this.ensureLocation(tx, input.tenantId, input.locationId),
      this.ensureBatch(tx, input),
    ]);

    const stockItem = await this.findOrCreateStockItem(tx, input);
    const tenantSettings = await tx.tenantSettings.findUnique({
      where: { tenantId: input.tenantId },
      select: { allowsNegativeStock: true },
    });

    const quantityBefore = stockItem.quantityOnHand;
    const quantityAfter = quantityBefore.plus(input.quantityDelta);
    const allowsNegativeStock = tenantSettings?.allowsNegativeStock ?? false;

    if (!allowsNegativeStock && quantityAfter.lt(0)) {
      throw new BadRequestException('Insufficient stock for this operation.');
    }

    const unitCost = input.unitCost ?? new Prisma.Decimal(0);
    const nextAverageCost = this.calculateAverageCost(
      quantityBefore,
      stockItem.averageCost,
      input.quantityDelta,
      unitCost,
    );

    const [updatedStockItem, movement] = await Promise.all([
      tx.stockItem.update({
        where: { id: stockItem.id },
        data: {
          quantityOnHand: quantityAfter,
          averageCost: nextAverageCost,
          rowVersion: { increment: 1 },
        },
      }),
      tx.stockMovement.create({
        data: {
          tenantId: input.tenantId,
          productVariantId: input.productVariantId,
          locationId: input.locationId,
          batchId: input.batchId,
          movementType: input.movementType,
          quantityDelta: input.quantityDelta,
          unitCost,
          sourceType: input.sourceType,
          sourceId: input.sourceId,
          businessDate: input.businessDate,
          source: RecordSource.Online,
        },
      }),
    ]);

    return {
      stockItemId: updatedStockItem.id,
      movementId: movement.id,
      productVariantId: input.productVariantId,
      locationId: input.locationId,
      quantityBefore,
      quantityAfter,
      quantityDelta: input.quantityDelta,
    };
  }

  async getOrCreateWarehouseLocation(
    tx: InventoryTx,
    tenantId: string,
    warehouseId: string,
  ): Promise<{ id: string }> {
    const warehouse = await tx.warehouse.findFirst({
      where: { id: warehouseId, tenantId, deletedAt: null, isActive: true },
      select: { id: true },
    });

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found for this tenant.');
    }

    const existing = await tx.location.findFirst({
      where: { tenantId, kind: LocationKind.Warehouse, warehouseId },
      select: { id: true },
    });

    if (existing) {
      return existing;
    }

    return tx.location.create({
      data: {
        tenantId,
        kind: LocationKind.Warehouse,
        warehouseId,
      },
      select: { id: true },
    });
  }

  createSourceId(): string {
    return randomUUID();
  }

  parseBusinessDate(value?: string): Date {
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

  ensurePositiveQuantity(quantity: Prisma.Decimal, fieldName: string): void {
    assertGreaterThanZero(quantity, fieldName);
  }

  private async findOrCreateStockItem(tx: InventoryTx, input: PostingInput) {
    const existing = await tx.stockItem.findUnique({
      where: {
        tenantId_productVariantId_locationId: {
          tenantId: input.tenantId,
          productVariantId: input.productVariantId,
          locationId: input.locationId,
        },
      },
    });

    if (existing) {
      return existing;
    }

    return tx.stockItem.create({
      data: {
        tenantId: input.tenantId,
        productVariantId: input.productVariantId,
        locationId: input.locationId,
        averageCost: input.unitCost ?? new Prisma.Decimal(0),
      },
    });
  }

  private calculateAverageCost(
    quantityBefore: Prisma.Decimal,
    currentAverageCost: Prisma.Decimal,
    quantityDelta: Prisma.Decimal,
    unitCost: Prisma.Decimal,
  ): Prisma.Decimal {
    if (quantityDelta.lte(0)) {
      return currentAverageCost;
    }

    if (quantityBefore.lte(0)) {
      return unitCost;
    }

    const nextQuantity = quantityBefore.plus(quantityDelta);

    if (nextQuantity.lte(0)) {
      return unitCost;
    }

    return quantityBefore
      .mul(currentAverageCost)
      .plus(quantityDelta.mul(unitCost))
      .div(nextQuantity);
  }

  private async ensureVariant(
    tx: InventoryTx,
    tenantId: string,
    productVariantId: string,
  ): Promise<void> {
    const variant = await tx.productVariant.findFirst({
      where: {
        id: productVariantId,
        tenantId,
        deletedAt: null,
        product: { deletedAt: null },
      },
      select: { id: true },
    });

    if (!variant) {
      throw new NotFoundException('Product variant not found for this tenant.');
    }
  }

  private async ensureLocation(tx: InventoryTx, tenantId: string, locationId: string): Promise<void> {
    const location = await tx.location.findFirst({
      where: { id: locationId, tenantId },
      select: { id: true },
    });

    if (!location) {
      throw new NotFoundException('Inventory location not found for this tenant.');
    }
  }

  private async ensureBatch(tx: InventoryTx, input: PostingInput): Promise<void> {
    if (!input.batchId) {
      return;
    }

    const variant = await tx.productVariant.findFirst({
      where: { id: input.productVariantId, tenantId: input.tenantId },
      select: { productId: true },
    });

    const batch = await tx.batch.findFirst({
      where: {
        id: input.batchId,
        tenantId: input.tenantId,
        productId: variant?.productId,
      },
      select: { id: true },
    });

    if (!batch) {
      throw new NotFoundException('Batch not found for this tenant/product.');
    }
  }
}
