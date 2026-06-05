import { BarcodeType } from '@prisma/client';
import { IsBoolean, IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateBarcodeDto {
  @IsUUID()
  productVariantId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  value!: string;

  @IsOptional()
  @IsEnum(BarcodeType)
  type?: BarcodeType;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}
