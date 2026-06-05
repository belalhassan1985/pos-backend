import { IsOptional, IsUUID } from 'class-validator';

export class ListProductVariantsQuery {
  @IsOptional()
  @IsUUID()
  productId?: string;
}
