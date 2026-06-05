import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { assertDateRange, optionalDate, toDecimal } from '../common/decimal.util';
import { mapPrismaError } from '../common/prisma-error.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePriceListItemDto } from './dto/create-price-list-item.dto';
import { UpdatePriceListItemDto } from './dto/update-price-list-item.dto';

@Injectable()
export class PriceListItemsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, userId: string, priceListId: string, dto: CreatePriceListItemDto) {
    await Promise.all([
      this.ensurePriceList(tenantId, priceListId),
      this.ensureVariant(tenantId, dto.productVariantId),
    ]);
    assertDateRange(dto.effectiveFrom, dto.effectiveTo);

    const unitPrice = toDecimal(dto.unitPrice, 'unitPrice');
    const minQuantity = dto.minQuantity ? toDecimal(dto.minQuantity, 'minQuantity') : undefined;

    try {
      return await this.prisma.transactionForTenant(tenantId, async (tx) => {
        const item = await tx.priceListItem.create({
          data: {
            tenantId,
            priceListId,
            productVariantId: dto.productVariantId,
            unitPrice,
            minQuantity,
            effectiveFrom: optionalDate(dto.effectiveFrom),
            effectiveTo: optionalDate(dto.effectiveTo),
          },
          include: this.includeRelations(),
        });

        await tx.priceHistory.create({
          data: {
            tenantId,
            productVariantId: dto.productVariantId,
            priceListId,
            oldPrice: null,
            newPrice: unitPrice,
            reason: 'Initial price list item',
            changedById: userId,
          },
        });

        return item;
      });
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  async findAll(tenantId: string, priceListId: string) {
    await this.ensurePriceList(tenantId, priceListId);

    return this.prisma.priceListItem.findMany({
      where: { tenantId, priceListId },
      include: this.includeRelations(),
      orderBy: { effectiveFrom: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const item = await this.prisma.priceListItem.findFirst({
      where: {
        id,
        tenantId,
        priceList: { deletedAt: null },
        productVariant: { deletedAt: null, product: { deletedAt: null } },
      },
      include: this.includeRelations(),
    });

    if (!item) {
      throw new NotFoundException('Price list item not found.');
    }

    return item;
  }

  async update(tenantId: string, userId: string, id: string, dto: UpdatePriceListItemDto) {
    const existing = await this.findOne(tenantId, id);
    assertDateRange(dto.effectiveFrom, dto.effectiveTo);

    const nextUnitPrice = dto.unitPrice ? toDecimal(dto.unitPrice, 'unitPrice') : undefined;
    const nextMinQuantity = dto.minQuantity ? toDecimal(dto.minQuantity, 'minQuantity') : undefined;
    const priceChanged = nextUnitPrice !== undefined && !existing.unitPrice.equals(nextUnitPrice);

    try {
      await this.prisma.transactionForTenant(tenantId, async (tx) => {
        await tx.priceListItem.update({
          where: { id },
          data: {
            unitPrice: nextUnitPrice,
            minQuantity: nextMinQuantity,
            effectiveFrom: optionalDate(dto.effectiveFrom),
            effectiveTo: optionalDate(dto.effectiveTo),
          },
        });

        if (priceChanged && nextUnitPrice) {
          await tx.priceHistory.create({
            data: {
              tenantId,
              productVariantId: existing.productVariantId,
              priceListId: existing.priceListId,
              oldPrice: existing.unitPrice,
              newPrice: nextUnitPrice,
              reason: dto.reason?.trim(),
              changedById: userId,
            },
          });
        }
      });

      return this.findOne(tenantId, id);
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);

    await this.prisma.transactionForTenant(tenantId, (tx) =>
      tx.priceListItem.delete({ where: { id } }),
    );

    return { deleted: true };
  }

  private includeRelations() {
    return {
      priceList: true,
      productVariant: { include: { product: true } },
    } satisfies Prisma.PriceListItemInclude;
  }

  private async ensurePriceList(tenantId: string, priceListId: string): Promise<void> {
    const priceList = await this.prisma.priceList.findFirst({
      where: { id: priceListId, tenantId, deletedAt: null },
      select: { id: true },
    });

    if (!priceList) {
      throw new NotFoundException('Price list not found for this tenant.');
    }
  }

  private async ensureVariant(tenantId: string, productVariantId: string): Promise<void> {
    const variant = await this.prisma.productVariant.findFirst({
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
}
