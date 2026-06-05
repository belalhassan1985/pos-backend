import { Injectable, NotFoundException } from '@nestjs/common';
import { mapPrismaError } from '../common/prisma-error.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { UpdateWarehouseDto } from './dto/update-warehouse.dto';

@Injectable()
export class WarehousesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateWarehouseDto) {
    await this.validateBranch(tenantId, dto.branchId);

    try {
      return await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.warehouse.create({
          data: {
            tenantId,
            code: dto.code.trim(),
            name: dto.name.trim(),
            branchId: dto.branchId,
            isActive: dto.isActive,
          },
        }),
      );
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string) {
    return this.prisma.warehouse.findMany({
      where: { tenantId, deletedAt: null },
      include: { branch: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const warehouse = await this.prisma.warehouse.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: { branch: true },
    });

    if (!warehouse) {
      throw new NotFoundException('Warehouse not found.');
    }

    return warehouse;
  }

  async update(tenantId: string, id: string, dto: UpdateWarehouseDto) {
    await this.findOne(tenantId, id);
    await this.validateBranch(tenantId, dto.branchId);

    try {
      await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.warehouse.update({
          where: { id },
          data: {
            code: dto.code?.trim(),
            name: dto.name?.trim(),
            branchId: dto.branchId,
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
      tx.warehouse.update({
        where: { id },
        data: { deletedAt: new Date(), isActive: false },
      }),
    );

    return { deleted: true };
  }

  private async validateBranch(tenantId: string, branchId?: string | null): Promise<void> {
    if (!branchId) {
      return;
    }

    const branch = await this.prisma.branch.findFirst({
      where: { id: branchId, tenantId, deletedAt: null },
      select: { id: true },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found for this tenant.');
    }
  }
}
