import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { mapPrismaError } from '../common/prisma-error.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { ListProductsQuery } from './dto/list-products.query';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateProductDto) {
    await this.validateRelations(tenantId, {
      categoryId: dto.categoryId,
      brandId: dto.brandId,
      taxClassId: dto.taxClassId,
      unitId: dto.unitId,
    });

    try {
      return await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.product.create({
          data: {
            tenantId,
            sku: dto.sku.trim(),
            name: dto.name.trim(),
            description: dto.description?.trim(),
            status: dto.status,
            batchPolicy: dto.batchPolicy,
            isWeighted: dto.isWeighted,
            categoryId: dto.categoryId,
            brandId: dto.brandId,
            taxClassId: dto.taxClassId,
            unitId: dto.unitId,
          },
          include: this.includeRelations(),
        }),
      );
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string, query: ListProductsQuery) {
    const search = query.search?.trim();

    return this.prisma.product.findMany({
      where: {
        tenantId,
        deletedAt: null,
        status: query.status,
        categoryId: query.categoryId,
        ...(search
          ? {
              OR: [
                { sku: { contains: search, mode: 'insensitive' } },
                { name: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: this.includeRelations(),
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const product = await this.prisma.product.findFirst({
      where: { id, tenantId, deletedAt: null },
      include: this.includeRelations(),
    });

    if (!product) {
      throw new NotFoundException('Product not found.');
    }

    return product;
  }

  async update(tenantId: string, id: string, dto: UpdateProductDto) {
    await this.findOne(tenantId, id);
    await this.validateRelations(tenantId, dto);

    try {
      await this.prisma.transactionForTenant(tenantId, (tx) =>
        tx.product.update({
          where: { id },
          data: {
            sku: dto.sku?.trim(),
            name: dto.name?.trim(),
            description: dto.description?.trim(),
            status: dto.status,
            batchPolicy: dto.batchPolicy,
            isWeighted: dto.isWeighted,
            categoryId: dto.categoryId,
            brandId: dto.brandId,
            taxClassId: dto.taxClassId,
            unitId: dto.unitId,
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
      tx.product.update({
        where: { id },
        data: { deletedAt: new Date() },
      }),
    );

    return { deleted: true };
  }

  private includeRelations() {
    return {
      category: true,
      brand: true,
      taxClass: true,
      unit: true,
      variants: {
        where: { deletedAt: null },
      },
    } satisfies Prisma.ProductInclude;
  }

  private async validateRelations(
    tenantId: string,
    ids: {
      categoryId?: string;
      brandId?: string | null;
      taxClassId?: string;
      unitId?: string;
    },
  ): Promise<void> {
    const checks: Promise<void>[] = [];

    if (ids.categoryId) {
      checks.push(this.ensureExists('category', tenantId, ids.categoryId));
    }

    if (ids.brandId) {
      checks.push(this.ensureExists('brand', tenantId, ids.brandId));
    }

    if (ids.taxClassId) {
      checks.push(this.ensureExists('taxClass', tenantId, ids.taxClassId));
    }

    if (ids.unitId) {
      checks.push(this.ensureExists('unit', tenantId, ids.unitId));
    }

    await Promise.all(checks);
  }

  private async ensureExists(
    model: 'brand' | 'category' | 'taxClass' | 'unit',
    tenantId: string,
    id: string,
  ): Promise<void> {
    const record = await this.findRelatedRecord(model, tenantId, id);

    if (!record) {
      throw new NotFoundException(`${model} not found for this tenant.`);
    }
  }

  private findRelatedRecord(
    model: 'brand' | 'category' | 'taxClass' | 'unit',
    tenantId: string,
    id: string,
  ): Promise<{ id: string } | null> {
    switch (model) {
      case 'brand':
        return this.prisma.brand.findFirst({
          where: { id, tenantId, deletedAt: null },
          select: { id: true },
        });
      case 'category':
        return this.prisma.category.findFirst({
          where: { id, tenantId, deletedAt: null },
          select: { id: true },
        });
      case 'taxClass':
        return this.prisma.taxClass.findFirst({
          where: { id, tenantId },
          select: { id: true },
        });
      case 'unit':
        return this.prisma.unit.findFirst({
          where: { id, tenantId },
          select: { id: true },
        });
    }
  }
}
