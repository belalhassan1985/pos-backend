import {
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';

export function mapPrismaError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      throw new ConflictException('A record with this unique value already exists.');
    }
  }

  throw error instanceof Error
    ? error
    : new InternalServerErrorException('Unexpected database error.');
}
