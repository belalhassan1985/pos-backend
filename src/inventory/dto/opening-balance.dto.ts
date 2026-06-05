import { IsArray, IsDateString, IsOptional, IsString, IsUUID, Matches, MaxLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

const DECIMAL_STRING = /^\d+(\.\d+)?$/;

export class OpeningBalanceLineDto {
  @IsUUID()
  productVariantId!: string;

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

export class CreateOpeningBalanceDto {
  @IsUUID()
  warehouseId!: string;

  @IsOptional()
  @IsDateString()
  businessDate?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OpeningBalanceLineDto)
  lines!: OpeningBalanceLineDto[];
}
