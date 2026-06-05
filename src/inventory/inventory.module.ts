import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { InventoryPostingService } from './inventory-posting.service';
import { OpeningBalancesController } from './opening-balances.controller';
import { OpeningBalancesService } from './opening-balances.service';
import { StockAdjustmentsController } from './stock-adjustments.controller';
import { StockAdjustmentsService } from './stock-adjustments.service';
import { StockItemsController } from './stock-items.controller';
import { StockItemsService } from './stock-items.service';
import { StockTransfersController } from './stock-transfers.controller';
import { StockTransfersService } from './stock-transfers.service';

@Module({
  imports: [PrismaModule],
  controllers: [
    StockItemsController,
    OpeningBalancesController,
    StockAdjustmentsController,
    StockTransfersController,
  ],
  providers: [
    InventoryPostingService,
    StockItemsService,
    OpeningBalancesService,
    StockAdjustmentsService,
    StockTransfersService,
  ],
  exports: [InventoryPostingService],
})
export class InventoryModule {}
