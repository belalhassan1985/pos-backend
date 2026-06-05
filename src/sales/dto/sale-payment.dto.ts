import { PaymentMethod } from '@prisma/client';
import { IsBoolean, IsEnum, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

const DECIMAL_STRING = /^\d+(\.\d+)?$/;

export class SalePaymentDto {
  @IsEnum(PaymentMethod)
  method!: PaymentMethod;

  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  amount!: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  tendered?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  cardRef?: string;

  @IsOptional()
  @IsBoolean()
  externalAuthorized?: boolean;
}
