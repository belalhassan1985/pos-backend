import { ShiftStatus } from '@prisma/client';
import { IsDateString, IsEnum, IsNotEmpty, IsObject, IsOptional, IsString, IsUUID, Matches, MaxLength } from 'class-validator';

const DECIMAL_STRING = /^\d+(\.\d+)?$/;

export class OpenShiftDto {
  @IsUUID()
  registerId!: string;

  @IsOptional()
  @IsUUID()
  posDeviceId?: string;

  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  openingFloat!: string;

  @IsOptional()
  @IsObject()
  denominations?: Record<string, unknown>;
}

export class CashMovementDto {
  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  amount!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(240)
  reason!: string;
}

export class CloseShiftDto {
  @IsString()
  @MaxLength(32)
  @Matches(DECIMAL_STRING)
  countedCash!: string;

  @IsOptional()
  @IsObject()
  denominations?: Record<string, unknown>;
}

export class ListShiftsQuery {
  @IsOptional()
  @IsUUID()
  registerId?: string;

  @IsOptional()
  @IsUUID()
  branchId?: string;

  @IsOptional()
  @IsEnum(ShiftStatus)
  status?: ShiftStatus;
}

export class EndOfDayQuery {
  @IsUUID()
  branchId!: string;

  @IsDateString()
  businessDate!: string;
}
