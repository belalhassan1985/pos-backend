import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { toDecimal } from '../common/decimal.util';
import { mapPrismaError } from '../common/prisma-error.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateCustomerDto) {
    await this.ensurePriceList(tenantId, dto.priceListId);

    try {
      return await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.customer.create({
          data: {
            tenantId,
            code: dto.code.trim(),
            name: dto.name.trim(),
            contact: dto.contact as Prisma.InputJsonValue | undefined,
            creditLimit: dto.creditLimit
              ? toDecimal(dto.creditLimit, 'creditLimit')
              : new Prisma.Decimal(0),
            creditTerms: dto.creditTerms?.trim(),
            priceListId: dto.priceListId,
            isActive: dto.isActive,
          },
          include: { priceList: true },
        }),
      );
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string) {
    return this.prisma.customer.findMany({
      where: { tenantId, deletedAt: null },
      include: { priceList: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: { priceList: true },
    });

    if (!customer) {
      throw new NotFoundException('Customer not found.');
    }

    return customer;
  }

  async update(tenantId: string, id: string, dto: UpdateCustomerDto) {
    await this.findOne(tenantId, id);
    await this.ensurePriceList(tenantId, dto.priceListId);

    try {
      await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.customer.update({
          where: { id },
          data: {
            code: dto.code?.trim(),
            name: dto.name?.trim(),
            contact:
              dto.contact === undefined
                ? undefined
                : (dto.contact as Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput),
            creditLimit: dto.creditLimit ? toDecimal(dto.creditLimit, 'creditLimit') : undefined,
            creditTerms: dto.creditTerms === undefined ? undefined : dto.creditTerms?.trim() ?? null,
            priceListId: dto.priceListId,
            isActive: dto.isActive,
          },
        }),
      );

      return this.findOne(tenantId, id);
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);

    await this.prisma.transactionForTenant(tenantId, (tx) =>
      tx.customer.update({
        where: { id },
        data: { deletedAt: new Date(), isActive: false },
      }),
    );

    return { deleted: true };
  }

  private async ensurePriceList(tenantId: string, priceListId?: string | null): Promise<void> {
    if (!priceListId) {
      return;
    }

    const priceList = await this.prisma.priceList.findFirst({
      where: { id: priceListId, tenantId, deletedAt: null },
      select: { id: true },
    });

    if (!priceList) {
      throw new NotFoundException('Price list not found for this tenant.');
    }
  }
}
