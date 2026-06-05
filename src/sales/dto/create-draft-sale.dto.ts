import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength, ValidateNested } from 'class-validator';
import { SaleLineDto } from './sale-line.dto';

export class CreateDraftSaleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  number!: string;

  @IsUUID()
  branchId!: string;

  @IsUUID()
  shiftId!: string;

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
}
