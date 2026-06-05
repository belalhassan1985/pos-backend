import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { mapPrismaError } from '../common/prisma-error.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateCategoryDto) {
    await this.validateParent(tenantId, dto.parentId);

    try {
      return await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.category.create({
          data: {
            tenantId,
            name: dto.name.trim(),
            parentId: dto.parentId,
            sortOrder: dto.sortOrder,
          },
        }),
      );
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string) {
    return this.prisma.category.findMany({
      where: { tenantId, deletedAt: null },
      include: { parent: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });
  }

  async findOne(tenantId: string, id: string) {
    const category = await this.prisma.category.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: { parent: true, children: { where: { deletedAt: null } } },
    });

    if (!category) {
      throw new NotFoundException('Category not found.');
    }

    return category;
  }

  async update(tenantId: string, id: string, dto: UpdateCategoryDto) {
    await this.findOne(tenantId, id);

    if (dto.parentId === id) {
      throw new BadRequestException('Category cannot be its own parent.');
    }

    await this.validateParent(tenantId, dto.parentId);

    try {
      await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.category.update({
          where: { id },
          data: {
            name: dto.name?.trim(),
            parentId: dto.parentId,
            sortOrder: dto.sortOrder,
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
      tx.category.update({
        where: { id },
        data: { deletedAt: new Date() },
      }),
    );

    return { deleted: true };
  }

  private async validateParent(tenantId: string, parentId?: string | null): Promise<void> {
    if (!parentId) {
      return;
    }

    const parent = await this.prisma.category.findFirst({
      where: { id: parentId, tenantId, deletedAt: null },
      select: { id: true },
    });

    if (!parent) {
      throw new NotFoundException('Parent category not found for this tenant.');
    }
  }
}
