import { IsBoolean, IsObject, IsOptional, IsString, IsUUID, Matches, MaxLength } from 'class-validator';

const DECIMAL_STRING = /^\d+(\.\d+)?$/;

export class UpdateCustomerDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  code?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsObject()
  contact?: Record<string, unknown> | null;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  creditLimit?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  creditTerms?: string | null;

  @IsOptional()
  @IsUUID()
  priceListId?: string | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
