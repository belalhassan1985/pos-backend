import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { mapPrismaError } from '../common/prisma-error.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBranchDto } from './dto/create-branch.dto';
import { UpdateBranchDto } from './dto/update-branch.dto';

@Injectable()
export class BranchesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateBranchDto) {
    await this.validateLocaleSettings(tenantId, dto.localeSettingsId);

    try {
      return await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.branch.create({
          data: {
            tenantId,
            code: dto.code.trim(),
            name: dto.name.trim(),
            address: dto.address as Prisma.InputJsonValue | undefined,
            isActive: dto.isActive,
            localeSettingsId: dto.localeSettingsId,
          },
        }),
      );
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string) {
    return this.prisma.branch.findMany({
      where: { tenantId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const branch = await this.prisma.branch.findFirst({
      where: { id, tenantId, deletedAt: null },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found.');
    }

    return branch;
  }

  async update(tenantId: string, id: string, dto: UpdateBranchDto) {
    await this.findOne(tenantId, id);
    await this.validateLocaleSettings(tenantId, dto.localeSettingsId);

    try {
      await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.branch.update({
          where: { id },
          data: {
            code: dto.code?.trim(),
            name: dto.name?.trim(),
            address: dto.address as Prisma.InputJsonValue | undefined,
            isActive: dto.isActive,
            localeSettingsId: dto.localeSettingsId,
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
      tx.branch.update({
        where: { id },
        data: { deletedAt: new Date(), isActive: false },
      }),
    );

    return { deleted: true };
  }

  private async validateLocaleSettings(
    tenantId: string,
    localeSettingsId?: string | null,
  ): Promise<void> {
    if (!localeSettingsId) {
      return;
    }

    const localeSettings = await this.prisma.localeSettings.findFirst({
      where: { id: localeSettingsId, tenantId },
      select: { id: true },
    });

    if (!localeSettings) {
      throw new NotFoundException('Locale settings not found for this tenant.');
    }
  }
}
