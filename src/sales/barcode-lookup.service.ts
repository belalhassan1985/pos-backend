import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BarcodeLookupService {
  constructor(private readonly prisma: PrismaService) {}

  async lookup(tenantId: string, value: string) {
    const barcode = await this.prisma.barcode.findFirst({
      where: {
        tenantId,
        value: value.trim(),
        productVariant: {
          deletedAt: null,
          product: { deletedAt: null, status: ProductStatus.Active },
        },
      },
      include: {
        productVariant: {
          include: {
            product: { include: { unit: true, taxClass: true } },
            priceListItems: {
              where: {
                priceList: { tenantId, deletedAt: null, isDefault: true },
              },
              orderBy: { minQuantity: 'asc' },
              take: 1,
              include: { priceList: true },
            },
          },
        },
      },
    });

    if (!barcode) {
      throw new NotFoundException('Barcode not found for this tenant.');
    }

    const price = barcode.productVariant.priceListItems[0];

    return {
      barcode: {
        id: barcode.id,
        value: barcode.value,
        type: barcode.type,
        isPrimary: barcode.isPrimary,
      },
      productVariant: barcode.productVariant,
      price: price
        ? {
            priceListId: price.priceListId,
            priceListName: price.priceList.name,
            currency: price.priceList.currency,
            unitPrice: price.unitPrice,
            minQuantity: price.minQuantity,
          }
        : null,
    };
  }
}
