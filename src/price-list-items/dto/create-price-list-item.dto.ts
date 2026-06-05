import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID, Matches, MaxLength } from 'class-validator';

const DECIMAL_STRING = /^\d+(\.\d+)?$/;

export class CreatePriceListItemDto {
  @IsUUID()
  productVariantId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  unitPrice!: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  minQuantity?: string;

  @IsOptional()
  @IsDateString()
  effectiveFrom?: string;

  @IsOptional()
  @IsDateString()
  effectiveTo?: string;
}
