import { BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

const DECIMAL_PATTERN = /^\d+(\.\d+)?$/;
const SIGNED_DECIMAL_PATTERN = /^-?\d+(\.\d+)?$/;

export function toDecimal(value: string, fieldName: string): Prisma.Decimal {
  const normalized = value.trim();

  if (!DECIMAL_PATTERN.test(normalized)) {
    throw new BadRequestException(`${fieldName} must be a positive decimal string.`);
  }

  return new Prisma.Decimal(normalized);
}

export function toSignedDecimal(value: string, fieldName: string): Prisma.Decimal {
  const normalized = value.trim();

  if (!SIGNED_DECIMAL_PATTERN.test(normalized)) {
    throw new BadRequestException(`${fieldName} must be a decimal string.`);
  }

  return new Prisma.Decimal(normalized);
}

export function assertGreaterThanZero(value: Prisma.Decimal, fieldName: string): void {
  if (value.lte(0)) {
    throw new BadRequestException(`${fieldName} must be greater than zero.`);
  }
}

export function assertNotZero(value: Prisma.Decimal, fieldName: string): void {
  if (value.equals(0)) {
    throw new BadRequestException(`${fieldName} must not be zero.`);
  }
}

export function optionalDate(value?: string | null): Date | null | undefined {
  if (value === null) {
    return null;
  }

  if (!value) {
    return undefined;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new BadRequestException('Date value is invalid.');
  }

  return date;
}

export function assertDateRange(
  effectiveFrom?: string | null,
  effectiveTo?: string | null,
): void {
  if (!effectiveFrom || !effectiveTo) {
    return;
  }

  const from = new Date(effectiveFrom);
  const to = new Date(effectiveTo);

  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
    throw new BadRequestException('Effective date value is invalid.');
  }

  if (to < from) {
    throw new BadRequestException('effectiveTo must be greater than or equal to effectiveFrom.');
  }
}
