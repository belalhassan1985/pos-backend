import { IsDateString, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

const DECIMAL_STRING = /^\d+(\.\d+)?$/;

export class UpdatePriceListItemDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  unitPrice?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  minQuantity?: string;

  @IsOptional()
  @IsDateString()
  effectiveFrom?: string | null;

  @IsOptional()
  @IsDateString()
  effectiveTo?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  reason?: string;
}
