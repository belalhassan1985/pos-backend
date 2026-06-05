import { IsOptional, IsUUID } from 'class-validator';

export class ListPriceHistoryQuery {
  @IsOptional()
  @IsUUID()
  productVariantId?: string;

  @IsOptional()
  @IsUUID()
  priceListId?: string;
}
