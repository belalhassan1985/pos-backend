import { IsArray, IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID, Matches, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

const DECIMAL_STRING = /^\d+(\.\d+)?$/;

export class StockTransferLineDto {
  @IsUUID()
  productVariantId!: string;

  @IsOptional()
  @IsUUID()
  batchId?: string;

  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  quantity!: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  unitCost?: string;
}

export class CreateStockTransferDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  number!: string;

  @IsUUID()
  fromWarehouseId!: string;

  @IsUUID()
  toWarehouseId!: string;

  @IsOptional()
  @IsDateString()
  businessDate?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StockTransferLineDto)
  lines!: StockTransferLineDto[];
}
