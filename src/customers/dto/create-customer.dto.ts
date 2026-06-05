import { IsBoolean, IsNotEmpty, IsObject, IsOptional, IsString, IsUUID, Matches, MaxLength } from 'class-validator';

const DECIMAL_STRING = /^\d+(\.\d+)?$/;

export class CreateCustomerDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  code!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  name!: string;

  @IsOptional()
  @IsObject()
  contact?: Record<string, unknown>;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  creditLimit?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  creditTerms?: string;

  @IsOptional()
  @IsUUID()
  priceListId?: string | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
