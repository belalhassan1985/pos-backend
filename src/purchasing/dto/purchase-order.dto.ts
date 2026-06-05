import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID, Matches, MaxLength, ValidateNested } from 'class-validator';

const DECIMAL_STRING = /^\d+(\.\d+)?$/;

export class PurchaseOrderLineDto {
  @IsUUID()
  productVariantId!: string;

  @IsUUID()
  unitId!: string;

  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  qtyOrdered!: string;

  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  unitCost!: string;
}

export class CreatePurchaseOrderDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  number!: string;

  @IsUUID()
  supplierId!: string;

  @IsUUID()
  warehouseId!: string;

  @IsOptional()
  @IsDateString()
  expectedAt?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PurchaseOrderLineDto)
  lines!: PurchaseOrderLineDto[];
}

export class UpdatePurchaseOrderDto {
  @IsOptional()
  @IsDateString()
  expectedAt?: string | null;
}
