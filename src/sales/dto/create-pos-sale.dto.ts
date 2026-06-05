import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength, ValidateNested } from 'class-validator';
import { SaleLineDto } from './sale-line.dto';
import { SalePaymentDto } from './sale-payment.dto';

export class CreatePosSaleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  number!: string;

  @IsUUID()
  branchId!: string;

  @IsUUID()
  shiftId!: string;

  @IsUUID()
  warehouseId!: string;

  @IsOptional()
  @IsUUID()
  registerId?: string;

  @IsOptional()
  @IsUUID()
  customerId?: string;

  @IsOptional()
  @IsUUID()
  priceListId?: string;

  @IsOptional()
  @IsDateString()
  businessDate?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SaleLineDto)
  lines!: SaleLineDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SalePaymentDto)
  payments!: SalePaymentDto[];
}
