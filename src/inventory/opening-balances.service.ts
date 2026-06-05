import { BadRequestException, Injectable } from '@nestjs/common';
import { MovementType, Prisma } from '@prisma/client';
import { assertGreaterThanZero, toDecimal } from '../common/decimal.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOpeningBalanceDto } from './dto/opening-balance.dto';
import { InventoryPostingService } from './inventory-posting.service';

@Injectable()
export class OpeningBalancesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly posting: InventoryPostingService,
  ) {}

  async create(tenantId: string, dto: CreateOpeningBalanceDto) {
    if (!dto.lines.length) {
      throw new BadRequestException('At least one opening balance line is required.');
    }

    const businessDate = this.posting.parseBusinessDate(dto.businessDate);
    const sourceId = this.posting.createSourceId();

    return this.prisma.transactionForTenant(tenantId, async (tx) => {
      const location = await this.posting.getOrCreateWarehouseLocation(
        tx as Prisma.TransactionClient,
        tenantId,
        dto.warehouseId,
      );

      const results = [];

      for (const line of dto.lines) {
        const quantity = toDecimal(line.quantity, 'quantity');
        assertGreaterThanZero(quantity, 'quantity');

        results.push(
          await this.posting.postWithinTransaction(tx as Prisma.TransactionClient, {
            tenantId,
            productVariantId: line.productVariantId,
            locationId: location.id,
            quantityDelta: quantity,
            unitCost: line.unitCost ? toDecimal(line.unitCost, 'unitCost') : undefined,
            movementType: MovementType.Opening,
            sourceType: 'OpeningBalance',
            sourceId,
            businessDate,
          }),
        );
      }

      return { sourceId, locationId: location.id, lines: results };
    });
  }
}
