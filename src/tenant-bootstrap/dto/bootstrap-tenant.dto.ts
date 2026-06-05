import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class BootstrapTenantDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  companyName!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  tenantSlug!: string;

  @IsEmail()
  @MaxLength(254)
  adminEmail!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  adminFullName!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(256)
  adminPassword!: string;

  @IsOptional()
  @IsString()
  @MaxLength(256)
  setupKey?: string;
}
