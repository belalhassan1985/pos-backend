import { IsOptional, IsUUID } from 'class-validator';

export class ListStockItemsQuery {
  @IsOptional()
  @IsUUID()
  warehouseId?: string;

  @IsOptional()
  @IsUUID()
  locationId?: string;

  @IsOptional()
  @IsUUID()
  productVariantId?: string;
}
