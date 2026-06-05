import { Injectable, NotFoundException } from '@nestjs/common';
import { mapPrismaError } from '../common/prisma-error.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';

@Injectable()
export class UnitsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateUnitDto) {
    try {
      return await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.unit.create({
          data: {
            tenantId,
            code: dto.code.trim(),
            name: dto.name.trim(),
            isDecimal: dto.isDecimal,
          },
        }),
      );
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string) {
    return this.prisma.unit.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const unit = await this.prisma.unit.findFirst({ where: { id, tenantId } });

    if (!unit) {
      throw new NotFoundException('Unit not found.');
    }

    return unit;
  }

  async update(tenantId: string, id: string, dto: UpdateUnitDto) {
    await this.findOne(tenantId, id);

    try {
      await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.unit.update({
          where: { id },
          data: {
            code: dto.code?.trim(),
            name: dto.name?.trim(),
            isDecimal: dto.isDecimal,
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

    try {
      await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.unit.delete({ where: { id } }),
      );

      return { deleted: true };
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }
}
