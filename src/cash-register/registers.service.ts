import { Injectable, NotFoundException } from '@nestjs/common';
import { mapPrismaError } from '../common/prisma-error.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRegisterDto, UpdateRegisterDto } from './dto/register.dto';

@Injectable()
export class RegistersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateRegisterDto) {
    await this.ensureBranch(tenantId, dto.branchId);

    try {
      return await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.register.create({
          data: {
            tenantId,
            branchId: dto.branchId,
            code: dto.code.trim(),
            name: dto.name.trim(),
            isActive: dto.isActive,
          },
          include: { branch: true },
        }),
      );
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string) {
    return this.prisma.register.findMany({
      where: { tenantId },
      include: { branch: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const register = await this.prisma.register.findFirst({
      where: { id, tenantId },
      include: { branch: true },
    });

    if (!register) {
      throw new NotFoundException('Register not found.');
    }

    return register;
  }

  async update(tenantId: string, id: string, dto: UpdateRegisterDto) {
    await this.findOne(tenantId, id);

    try {
      await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.register.update({
          where: { id },
          data: {
            code: dto.code?.trim(),
            name: dto.name?.trim(),
            isActive: dto.isActive,
          },
        }),
      );

      return this.findOne(tenantId, id);
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  async deactivate(tenantId: string, id: string) {
    await this.findOne(tenantId, id);

    await this.prisma.transactionForTenant(tenantId, (tx) =>
      tx.register.update({
        where: { id },
        data: { isActive: false },
      }),
    );

    return this.findOne(tenantId, id);
  }

  private async ensureBranch(tenantId: string, branchId: string): Promise<void> {
    const branch = await this.prisma.branch.findFirst({
      where: { id: branchId, tenantId, deletedAt: null, isActive: true },
      select: { id: true },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found for this tenant.');
    }
  }
}
