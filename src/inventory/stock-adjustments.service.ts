import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { MovementType, Prisma } from '@prisma/client';
import { assertNotZero, toDecimal, toSignedDecimal } from '../common/decimal.util';
import { mapPrismaError } from '../common/prisma-error.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStockAdjustmentDto } from './dto/stock-adjustment.dto';
import { InventoryPostingService } from './inventory-posting.service';

@Injectable()
export class StockAdjustmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly posting: InventoryPostingService,
  ) {}

  async create(tenantId: string, userId: string, dto: CreateStockAdjustmentDto) {
    if (!dto.lines.length) {
      throw new BadRequestException('At least one adjustment line is required.');
    }

    const businessDate = this.posting.parseBusinessDate(dto.businessDate);

    try {
      return await this.prisma.transactionForTenant(tenantId, async (tx) => {
        const location = await this.posting.getOrCreateWarehouseLocation(
          tx as Prisma.TransactionClient,
          tenantId,
          dto.warehouseId,
        );

        const adjustment = await tx.stockAdjustment.create({
          data: {
            tenantId,
            number: dto.number.trim(),
            locationId: location.id,
            reason: dto.reason.trim(),
            createdById: userId,
          },
        });

        const postedLines = [];

        for (const line of dto.lines) {
          const quantityDelta = toSignedDecimal(line.quantityDelta, 'quantityDelta');
          assertNotZero(quantityDelta, 'quantityDelta');

          const adjustmentLine = await tx.stockAdjustmentLine.create({
            data: {
              tenantId,
              adjustmentId: adjustment.id,
              productVariantId: line.productVariantId,
              batchId: line.batchId,
              quantityDelta,
            },
          });

          const posting = await this.posting.postWithinTransaction(tx as Prisma.TransactionClient, {
            tenantId,
            productVariantId: line.productVariantId,
            locationId: location.id,
            batchId: line.batchId,
            quantityDelta,
            unitCost: line.unitCost ? toDecimal(line.unitCost, 'unitCost') : undefined,
            movementType: MovementType.Adjustment,
            sourceType: 'StockAdjustment',
            sourceId: adjustment.id,
            businessDate,
          });

          postedLines.push({
            adjustmentLineId: adjustmentLine.id,
            reason: adjustment.reason,
            ...posting,
          });
        }

        return { ...adjustment, lines: postedLines };
      });
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string) {
    return this.prisma.stockAdjustment.findMany({
      where: { tenantId },
      include: { location: { include: { warehouse: true } }, lines: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const adjustment = await this.prisma.stockAdjustment.findFirst({
      where: { id, tenantId },
      include: { location: { include: { warehouse: true } }, lines: true },
    });

    if (!adjustment) {
      throw new NotFoundException('Stock adjustment not found.');
    }

    return adjustment;
  }
}
