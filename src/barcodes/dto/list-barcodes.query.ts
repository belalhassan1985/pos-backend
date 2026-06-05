import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class ListBarcodesQuery {
  @IsOptional()
  @IsUUID()
  productVariantId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  value?: string;
}
