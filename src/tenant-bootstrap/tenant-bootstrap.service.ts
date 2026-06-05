import {
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, TenantStatus } from '@prisma/client';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service';
import { BootstrapTenantDto } from './dto/bootstrap-tenant.dto';

export interface BootstrapTenantResponse {
  tenantId: string;
  tenantSlug: string;
  adminUserId: string;
  role: string;
}

const OWNER_ROLE = 'Owner';

@Injectable()
export class TenantBootstrapService {
  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async bootstrap(dto: BootstrapTenantDto): Promise<BootstrapTenantResponse> {
    await this.assertBootstrapAllowed(dto.setupKey);

    const tenantSlug = dto.tenantSlug.trim().toLowerCase();
    const adminEmail = dto.adminEmail.trim().toLowerCase();
    const passwordHash = await argon2.hash(dto.adminPassword);

    try {
      return await this.prisma.$transaction(async (tx) => {
        const tenant = await tx.tenant.create({
          data: {
            name: dto.companyName.trim(),
            slug: tenantSlug,
            status: TenantStatus.Active,
          },
        });

        await tx.tenantSettings.create({
          data: {
            tenantId: tenant.id,
          },
        });

        const role = await tx.role.create({
          data: {
            tenantId: tenant.id,
            code: OWNER_ROLE,
            name: 'Owner',
            isSystem: true,
          },
        });

        const adminUser = await tx.appUser.create({
          data: {
            tenantId: tenant.id,
            email: adminEmail,
            fullName: dto.adminFullName.trim(),
            passwordHash,
            isActive: true,
          },
        });

        await tx.userRole.create({
          data: {
            tenantId: tenant.id,
            userId: adminUser.id,
            roleId: role.id,
          },
        });

        return {
          tenantId: tenant.id,
          tenantSlug: tenant.slug,
          adminUserId: adminUser.id,
          role: role.code,
        };
      });
    } catch (error: unknown) {
      if (this.isUniqueConstraintError(error)) {
        throw new ConflictException('Tenant slug or admin email already exists.');
      }

      throw error;
    }
  }

  private async assertBootstrapAllowed(setupKey?: string): Promise<void> {
    const [tenantCount, ownerCount] = await Promise.all([
      this.prisma.tenant.count(),
      this.prisma.userRole.count({
        where: {
          role: {
            code: OWNER_ROLE,
          },
        },
      }),
    ]);

    if (tenantCount === 0 && ownerCount === 0) {
      return;
    }

    const expectedSetupKey = this.config.get<string>('SETUP_KEY');

    if (!expectedSetupKey) {
      throw new InternalServerErrorException(
        'SETUP_KEY is required after initial bootstrap.',
      );
    }

    if (!setupKey || setupKey !== expectedSetupKey) {
      throw new ForbiddenException('A valid setup key is required.');
    }
  }

  private isUniqueConstraintError(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    );
  }
}
