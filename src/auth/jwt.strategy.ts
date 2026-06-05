import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticatedUser, JwtPayload } from './types/auth.types';

function requireJwtSecret(config: ConfigService): string {
  const secret = config.get<string>('JWT_ACCESS_SECRET');

  if (!secret) {
    throw new Error('JWT_ACCESS_SECRET is required.');
  }

  return secret;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: requireJwtSecret(config),
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const user = await this.prisma.appUser.findFirst({
      where: {
        id: payload.userId,
        tenantId: payload.tenantId,
        email: payload.email,
        isActive: true,
        deletedAt: null,
      },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Authenticated user is no longer active.');
    }

    const hasRole = user.userRoles.some((userRole) => userRole.role.code === payload.role);

    if (!hasRole) {
      throw new UnauthorizedException('Authenticated role is no longer assigned.');
    }

    return {
      tenantId: payload.tenantId,
      userId: payload.userId,
      role: payload.role,
      email: payload.email,
    };
  }
}
