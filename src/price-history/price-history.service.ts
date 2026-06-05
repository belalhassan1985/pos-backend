import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ListPriceHistoryQuery } from './dto/list-price-history.query';

@Injectable()
export class PriceHistoryService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(tenantId: string, query: ListPriceHistoryQuery) {
    return this.prisma.priceHistory.findMany({
      where: {
        tenantId,
        productVariantId: query.productVariantId,
        priceListId: query.priceListId,
        productVariant: { deletedAt: null, product: { deletedAt: null } },
        priceList: query.priceListId ? { deletedAt: null } : undefined,
      },
      include: {
        productVariant: { include: { product: true } },
        priceList: true,
      },
      orderBy: { changedAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const history = await this.prisma.priceHistory.findFirst({
      where: { id, tenantId },
      include: {
        productVariant: { include: { product: true } },
        priceList: true,
      },
    });

    if (!history) {
      throw new NotFoundException('Price history record not found.');
    }

    return history;
  }
}
