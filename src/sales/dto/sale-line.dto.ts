import { IsOptional, IsString, IsUUID, Matches, MaxLength, ValidateIf } from 'class-validator';

const DECIMAL_STRING = /^\d+(\.\d+)?$/;

export class SaleLineDto {
  @ValidateIf((line: SaleLineDto) => !line.barcode)
  @IsUUID()
  productVariantId?: string;

  @ValidateIf((line: SaleLineDto) => !line.productVariantId)
  @IsString()
  @MaxLength(120)
  barcode?: string;

  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  quantity!: string;

  @IsOptional()
  @IsUUID()
  batchId?: string;
}
