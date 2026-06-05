import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';

const DECIMAL_STRING = /^\d+(\.\d+)?$/;

export class UpdateReorderDto {
  @IsOptional()
  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  reorderLevel?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  reorderQty?: string | null;
}
