import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { BarcodesModule } from './barcodes/barcodes.module';
import { BranchesModule } from './branches/branches.module';
import { CashRegisterModule } from './cash-register/cash-register.module';
import { CategoriesModule } from './categories/categories.module';
import { InventoryModule } from './inventory/inventory.module';
import { PriceHistoryModule } from './price-history/price-history.module';
import { PriceListItemsModule } from './price-list-items/price-list-items.module';
import { PriceListsModule } from './price-lists/price-lists.module';
import { PrismaModule } from './prisma/prisma.module';
import { ProductVariantsModule } from './product-variants/product-variants.module';
import { ProductsModule } from './products/products.module';
import { PurchasingModule } from './purchasing/purchasing.module';
import { CustomersModule } from './customers/customers.module';
import { SalesModule } from './sales/sales.module';
import { TenantBootstrapModule } from './tenant-bootstrap/tenant-bootstrap.module';
import { TenantContextModule } from './tenant-context/tenant-context.module';
import { UnitsModule } from './units/units.module';
import { WarehousesModule } from './warehouses/warehouses.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    TenantContextModule,
    TenantBootstrapModule,
    AuthModule,
    BranchesModule,
    CashRegisterModule,
    WarehousesModule,
    UnitsModule,
    CategoriesModule,
    ProductsModule,
    ProductVariantsModule,
    BarcodesModule,
    PriceListsModule,
    PriceListItemsModule,
    PriceHistoryModule,
    InventoryModule,
    PurchasingModule,
    CustomersModule,
    SalesModule,
  ],
})
export class AppModule {}
