import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { mapPrismaError } from '../common/prisma-error.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductVariantDto } from './dto/create-product-variant.dto';
import { ListProductVariantsQuery } from './dto/list-product-variants.query';
import { UpdateProductVariantDto } from './dto/update-product-variant.dto';

@Injectable()
export class ProductVariantsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateProductVariantDto) {
    await this.ensureProduct(tenantId, dto.productId);

    try {
      return await this.prisma.transactionForTenant(tenantId, async (tx) => {
        if (dto.isDefault) {
          await tx.productVariant.updateMany({
            where: { tenantId, productId: dto.productId, deletedAt: null },
            data: { isDefault: false },
          });
        }

        return tx.productVariant.create({
          data: {
            tenantId,
            productId: dto.productId,
            variantSku: dto.variantSku.trim(),
            name: dto.name?.trim(),
            attributes: dto.attributes as Prisma.InputJsonValue | undefined,
            isDefault: dto.isDefault,
          },
          include: this.includeRelations(),
        });
      });
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string, query: ListProductVariantsQuery) {
    return this.prisma.productVariant.findMany({
      where: {
        tenantId,
        deletedAt: null,
        productId: query.productId,
        product: { deletedAt: null },
      },
      include: this.includeRelations(),
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const variant = await this.prisma.productVariant.findFirst({
      where: { id, tenantId, deletedAt: null, product: { deletedAt: null } },
      include: this.includeRelations(),
    });

    if (!variant) {
      throw new NotFoundException('Product variant not found.');
    }

    return variant;
  }

  async update(tenantId: string, id: string, dto: UpdateProductVariantDto) {
    const existing = await this.findOne(tenantId, id);

    try {
      await this.prisma.transactionForTenant(tenantId, async (tx) => {
        if (dto.isDefault) {
          await tx.productVariant.updateMany({
            where: { tenantId, productId: existing.productId, deletedAt: null, id: { not: id } },
            data: { isDefault: false },
          });
        }

        await tx.productVariant.update({
          where: { id },
          data: {
            variantSku: dto.variantSku?.trim(),
            name: dto.name === null ? null : dto.name?.trim(),
            attributes: dto.attributes as Prisma.InputJsonValue | undefined,
            isDefault: dto.isDefault,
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
      tx.productVariant.update({
        where: { id },
        data: { deletedAt: new Date(), isDefault: false },
      }),
    );

    return { deleted: true };
  }

  private includeRelations() {
    return {
      product: true,
      barcodes: true,
      priceListItems: true,
    } satisfies Prisma.ProductVariantInclude;
  }

  private async ensureProduct(tenantId: string, productId: string): Promise<void> {
    const product = await this.prisma.product.findFirst({
      where: { id: productId, tenantId, deletedAt: null },
      select: { id: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found for this tenant.');
    }
  }
}
