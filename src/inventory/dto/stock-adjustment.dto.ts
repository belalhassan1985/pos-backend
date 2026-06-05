import { IsArray, IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID, Matches, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

const SIGNED_DECIMAL_STRING = /^-?\d+(\.\d+)?$/;
const DECIMAL_STRING = /^\d+(\.\d+)?$/;

export class StockAdjustmentLineDto {
  @IsUUID()
  productVariantId!: string;

  @IsOptional()
  @IsUUID()
  batchId?: string;

  @IsString()
  @MaxLength(32)
  @Matches(SIGNED_DECIMAL_STRING)
  quantityDelta!: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  unitCost?: string;
}

export class CreateStockAdjustmentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  number!: string;

  @IsUUID()
  warehouseId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(240)
  reason!: string;

  @IsOptional()
  @IsDateString()
  businessDate?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StockAdjustmentLineDto)
  lines!: StockAdjustmentLineDto[];
}
