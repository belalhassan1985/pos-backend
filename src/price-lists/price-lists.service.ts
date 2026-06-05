import { Injectable, NotFoundException } from '@nestjs/common';
import { assertDateRange, optionalDate } from '../common/decimal.util';
import { mapPrismaError } from '../common/prisma-error.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePriceListDto } from './dto/create-price-list.dto';
import { UpdatePriceListDto } from './dto/update-price-list.dto';

@Injectable()
export class PriceListsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreatePriceListDto) {
    assertDateRange(dto.effectiveFrom, dto.effectiveTo);

    try {
      return await this.prisma.transactionForTenant(tenantId, async (tx) => {
        if (dto.isDefault) {
          await tx.priceList.updateMany({
            where: { tenantId, deletedAt: null },
            data: { isDefault: false },
          });
        }

        return tx.priceList.create({
          data: {
            tenantId,
            name: dto.name.trim(),
            tier: dto.tier,
            currency: dto.currency.trim().toUpperCase(),
            isDefault: dto.isDefault,
            effectiveFrom: optionalDate(dto.effectiveFrom),
            effectiveTo: optionalDate(dto.effectiveTo),
          },
          include: { items: true },
        });
      });
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string) {
    return this.prisma.priceList.findMany({
      where: { tenantId, deletedAt: null },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const priceList = await this.prisma.priceList.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: { items: true },
    });

    if (!priceList) {
      throw new NotFoundException('Price list not found.');
    }

    return priceList;
  }

  async update(tenantId: string, id: string, dto: UpdatePriceListDto) {
    await this.findOne(tenantId, id);
    assertDateRange(dto.effectiveFrom, dto.effectiveTo);

    try {
      await this.prisma.transactionForTenant(tenantId, async (tx) => {
        if (dto.isDefault) {
          await tx.priceList.updateMany({
            where: { tenantId, deletedAt: null, id: { not: id } },
            data: { isDefault: false },
          });
        }

        await tx.priceList.update({
          where: { id },
          data: {
            name: dto.name?.trim(),
            tier: dto.tier,
            currency: dto.currency?.trim().toUpperCase(),
            isDefault: dto.isDefault,
            effectiveFrom: optionalDate(dto.effectiveFrom),
            effectiveTo: optionalDate(dto.effectiveTo),
          },
        });
      });

      return this.findOne(tenantId, id);
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);

    await this.prisma.transactionForTenant(tenantId, (tx) =>
      tx.priceList.update({
        where: { id },
        data: { deletedAt: new Date(), isDefault: false },
      }),
    );

    return { deleted: true };
  }
}
