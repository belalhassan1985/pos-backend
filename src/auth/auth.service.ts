import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { StringValue } from 'ms';
import { PrismaService } from '../prisma/prisma.service';
import { AuthResponse, JwtPayload } from './types/auth.types';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async login(dto: LoginDto): Promise<AuthResponse> {
    const tenantSlug = dto.tenantSlug.trim().toLowerCase();
    const email = dto.email.trim().toLowerCase();

    const tenant = await this.prisma.tenant.findUnique({
      where: { slug: tenantSlug },
    });

    if (!tenant) {
      throw new UnauthorizedException('Invalid tenant or credentials.');
    }

    const user = await this.prisma.appUser.findFirst({
      where: {
        tenantId: tenant.id,
        email,
        isActive: true,
        deletedAt: null,
      },
      include: {
        userRoles: {
          include: {
            role: true,
          },
          orderBy: {
            id: 'asc',
          },
        },
      },
    });

    const passwordValid = user
      ? await argon2.verify(user.passwordHash, dto.password)
      : false;

    await this.recordLoginAttempt(tenant.id, email, passwordValid);

    if (!user || !passwordValid) {
      throw new UnauthorizedException('Invalid tenant or credentials.');
    }

    const role = user.userRoles[0]?.role.code;

    if (!role) {
      throw new UnauthorizedException('User has no assigned role.');
    }

    await this.prisma.appUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const payload: JwtPayload = {
      tenantId: tenant.id,
      userId: user.id,
      role,
      email: user.email,
    };

    return {
      accessToken: await this.jwt.signAsync(payload, {
        secret: this.getJwtSecret(),
        expiresIn: this.getJwtExpiresIn(),
      }),
      user: payload,
    };
  }

  private async recordLoginAttempt(
    tenantId: string,
    email: string,
    success: boolean,
  ): Promise<void> {
    await this.prisma.loginAttempt.create({
      data: {
        tenantId,
        email,
        success,
      },
    });
  }

  private getJwtSecret(): string {
    const secret = this.config.get<string>('JWT_ACCESS_SECRET');

    if (!secret) {
      throw new Error('JWT_ACCESS_SECRET is required.');
    }

    return secret;
  }

  private getJwtExpiresIn(): StringValue | number {
    return (this.config.get<string>('JWT_ACCESS_EXPIRES_IN') ?? '15m') as
      | StringValue
      | number;
  }
}
