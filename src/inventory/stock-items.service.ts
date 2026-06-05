import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { toDecimal } from '../common/decimal.util';
import { PrismaService } from '../prisma/prisma.service';
import { InventoryPostingService } from './inventory-posting.service';
import { ListStockItemsQuery } from './dto/list-stock-items.query';
import { UpdateReorderDto } from './dto/update-reorder.dto';

@Injectable()
export class StockItemsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly posting: InventoryPostingService,
  ) {}

  async findAll(tenantId: string, query: ListStockItemsQuery) {
    const locationId = query.locationId ?? await this.resolveLocationId(tenantId, query.warehouseId);

    return this.prisma.stockItem.findMany({
      where: {
        tenantId,
        locationId,
        productVariantId: query.productVariantId,
      },
      include: {
        productVariant: { include: { product: true } },
        location: { include: { warehouse: true, branch: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const stockItem = await this.prisma.stockItem.findFirst({
      where: { id, tenantId },
      include: {
        productVariant: { include: { product: true } },
        location: { include: { warehouse: true, branch: true } },
      },
    });

    if (!stockItem) {
      throw new NotFoundException('Stock item not found.');
    }

    return stockItem;
  }

  async updateReorder(tenantId: string, id: string, dto: UpdateReorderDto) {
    await this.findOne(tenantId, id);

    await this.prisma.transactionForTenant(tenantId, (tx) =>
      tx.stockItem.update({
        where: { id },
        data: {
          reorderLevel: dto.reorderLevel === null
            ? null
            : dto.reorderLevel
              ? toDecimal(dto.reorderLevel, 'reorderLevel')
              : undefined,
          reorderQty: dto.reorderQty === null
            ? null
            : dto.reorderQty
              ? toDecimal(dto.reorderQty, 'reorderQty')
              : undefined,
        },
      }),
    );

    return this.findOne(tenantId, id);
  }

  private async resolveLocationId(
    tenantId: string,
    warehouseId?: string,
  ): Promise<string | undefined> {
    if (!warehouseId) {
      return undefined;
    }

    return this.prisma.transactionForTenant(tenantId, async (tx) => {
      const location = await this.posting.getOrCreateWarehouseLocation(
        tx as Prisma.TransactionClient,
        tenantId,
        warehouseId,
      );

      return location.id;
    });
  }
}
