import { Injectable, NotFoundException } from '@nestjs/common';
import { mapPrismaError } from '../common/prisma-error.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBarcodeDto } from './dto/create-barcode.dto';
import { ListBarcodesQuery } from './dto/list-barcodes.query';
import { UpdateBarcodeDto } from './dto/update-barcode.dto';

@Injectable()
export class BarcodesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(tenantId: string, dto: CreateBarcodeDto) {
    await this.ensureVariant(tenantId, dto.productVariantId);

    try {
      return await this.prisma.transactionForTenant(tenantId, async (tx) => {
        if (dto.isPrimary) {
          await tx.barcode.updateMany({
            where: { tenantId, productVariantId: dto.productVariantId },
            data: { isPrimary: false },
          });
        }

        return tx.barcode.create({
          data: {
            tenantId,
            productVariantId: dto.productVariantId,
            value: dto.value.trim(),
            type: dto.type,
            isPrimary: dto.isPrimary,
          },
          include: { productVariant: true },
        });
      });
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string, query: ListBarcodesQuery) {
    return this.prisma.barcode.findMany({
      where: {
        tenantId,
        productVariantId: query.productVariantId,
        value: query.value ? { contains: query.value.trim(), mode: 'insensitive' } : undefined,
        productVariant: { deletedAt: null, product: { deletedAt: null } },
      },
      include: { productVariant: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const barcode = await this.prisma.barcode.findFirst({
      where: {
        id,
        tenantId,
        productVariant: { deletedAt: null, product: { deletedAt: null } },
      },
      include: { productVariant: true },
    });

    if (!barcode) {
      throw new NotFoundException('Barcode not found.');
    }

    return barcode;
  }

  async update(tenantId: string, id: string, dto: UpdateBarcodeDto) {
    const existing = await this.findOne(tenantId, id);

    try {
      await this.prisma.transactionForTenant(tenantId, async (tx) => {
        if (dto.isPrimary) {
          await tx.barcode.updateMany({
            where: { tenantId, productVariantId: existing.productVariantId, id: { not: id } },
            data: { isPrimary: false },
          });
        }

        await tx.barcode.update({
          where: { id },
          data: {
            value: dto.value?.trim(),
            type: dto.type,
            isPrimary: dto.isPrimary,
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
      tx.barcode.delete({ where: { id } }),
    );

    return { deleted: true };
  }

  private async ensureVariant(tenantId: string, productVariantId: string): Promise<void> {
    const variant = await this.prisma.productVariant.findFirst({
      where: {
        id: productVariantId,
        tenantId,
        deletedAt: null,
        product: { deletedAt: null },
      },
      select: { id: true },
    });

    if (!variant) {
      throw new NotFoundException('Product variant not found for this tenant.');
    }
  }
}
