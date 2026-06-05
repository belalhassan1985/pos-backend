import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID, Matches, MaxLength, ValidateNested } from 'class-validator';

const DECIMAL_STRING = /^\d+(\.\d+)?$/;

export class GoodsReceiptLineDto {
  @IsUUID()
  productVariantId!: string;

  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  qtyReceived!: string;

  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  unitCost!: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  batchNumber?: string;

  @IsOptional()
  @IsDateString()
  expiryDate?: string;
}

export class CreateGoodsReceiptDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  number!: string;

  @IsOptional()
  @IsUUID()
  purchaseOrderId?: string;

  @IsUUID()
  supplierId!: string;

  @IsUUID()
  warehouseId!: string;

  @IsOptional()
  @IsDateString()
  receivedAt?: string;

  @IsOptional()
  @IsDateString()
  businessDate?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GoodsReceiptLineDto)
  lines!: GoodsReceiptLineDto[];
}
