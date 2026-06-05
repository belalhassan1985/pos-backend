import { Module } from '@nestjs/common';
import { InventoryModule } from '../inventory/inventory.module';
import { PrismaModule } from '../prisma/prisma.module';
import { BarcodeLookupController } from './barcode-lookup.controller';
import { BarcodeLookupService } from './barcode-lookup.service';
import { PaymentsService } from './payments.service';
import { PosSalesController } from './pos-sales.controller';
import { SalesOrdersController } from './sales-orders.controller';
import { SalesPricingService } from './sales-pricing.service';
import { SalesService } from './sales.service';

@Module({
  imports: [PrismaModule, InventoryModule],
  controllers: [SalesOrdersController, PosSalesController, BarcodeLookupController],
  providers: [SalesService, SalesPricingService, PaymentsService, BarcodeLookupService],
})
export class SalesModule {}
