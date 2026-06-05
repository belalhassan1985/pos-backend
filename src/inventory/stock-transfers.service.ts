import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { MovementType, Prisma, TransferStatus } from '@prisma/client';
import { assertGreaterThanZero, toDecimal } from '../common/decimal.util';
import { mapPrismaError } from '../common/prisma-error.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStockTransferDto } from './dto/stock-transfer.dto';
import { InventoryPostingService } from './inventory-posting.service';

@Injectable()
export class StockTransfersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly posting: InventoryPostingService,
  ) {}

  async create(tenantId: string, userId: string, dto: CreateStockTransferDto) {
    if (!dto.lines.length) {
      throw new BadRequestException('At least one transfer line is required.');
    }

    if (dto.fromWarehouseId === dto.toWarehouseId) {
      throw new BadRequestException('Source and destination warehouses must differ.');
    }

    const businessDate = this.posting.parseBusinessDate(dto.businessDate);

    try {
      return await this.prisma.transactionForTenant(tenantId, async (tx) => {
        const [fromLocation, toLocation] = await Promise.all([
          this.posting.getOrCreateWarehouseLocation(
            tx as Prisma.TransactionClient,
            tenantId,
            dto.fromWarehouseId,
          ),
          this.posting.getOrCreateWarehouseLocation(
            tx as Prisma.TransactionClient,
            tenantId,
            dto.toWarehouseId,
          ),
        ]);

        const transfer = await tx.stockTransfer.create({
          data: {
            tenantId,
            number: dto.number.trim(),
            fromLocationId: fromLocation.id,
            toLocationId: toLocation.id,
            status: TransferStatus.Closed,
            shippedAt: new Date(),
            receivedAt: new Date(),
            createdById: userId,
          },
        });

        const postedLines = [];

        for (const line of dto.lines) {
          const quantity = toDecimal(line.quantity, 'quantity');
          assertGreaterThanZero(quantity, 'quantity');
          const unitCost = line.unitCost ? toDecimal(line.unitCost, 'unitCost') : undefined;

          const transferLine = await tx.stockTransferLine.create({
            data: {
              tenantId,
              transferId: transfer.id,
              productVariantId: line.productVariantId,
              batchId: line.batchId,
              quantity,
              quantityReceived: quantity,
            },
          });

          const outbound = await this.posting.postWithinTransaction(tx as Prisma.TransactionClient, {
            tenantId,
            productVariantId: line.productVariantId,
            locationId: fromLocation.id,
            batchId: line.batchId,
            quantityDelta: quantity.neg(),
            unitCost,
            movementType: MovementType.TransferOut,
            sourceType: 'StockTransfer',
            sourceId: transfer.id,
            businessDate,
          });

          const inbound = await this.posting.postWithinTransaction(tx as Prisma.TransactionClient, {
            tenantId,
            productVariantId: line.productVariantId,
            locationId: toLocation.id,
            batchId: line.batchId,
            quantityDelta: quantity,
            unitCost,
            movementType: MovementType.TransferIn,
            sourceType: 'StockTransfer',
            sourceId: transfer.id,
            businessDate,
          });

          postedLines.push({
            transferLineId: transferLine.id,
            outbound,
            inbound,
          });
        }

        return { ...transfer, lines: postedLines };
      });
    } catch (error: unknown) {
      mapPrismaError(error);
    }
  }

  findAll(tenantId: string) {
    return this.prisma.stockTransfer.findMany({
      where: { tenantId },
      include: {
        fromLocation: { include: { warehouse: true } },
        toLocation: { include: { warehouse: true } },
        lines: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const transfer = await this.prisma.stockTransfer.findFirst({
      where: { id, tenantId },
      include: {
        fromLocation: { include: { warehouse: true } },
        toLocation: { include: { warehouse: true } },
        lines: true,
      },
    });

    if (!transfer) {
      throw new NotFoundException('Stock transfer not found.');
    }

    return transfer;
  }
}
