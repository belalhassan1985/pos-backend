import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CashMovementType, DrawerCountKind, Prisma, ShiftStatus } from '@prisma/client';
import { toDecimal } from '../common/decimal.util';
import { PrismaService } from '../prisma/prisma.service';
import { CashMovementDto, CloseShiftDto, EndOfDayQuery, ListShiftsQuery, OpenShiftDto } from './dto/shift.dto';

type CashTx = Prisma.TransactionClient;

export interface CashTotals {
  openingCash: Prisma.Decimal;
  cashSales: Prisma.Decimal;
  cashRefunds: Prisma.Decimal;
  cashIn: Prisma.Decimal;
  cashOut: Prisma.Decimal;
  expectedCash: Prisma.Decimal;
}

@Injectable()
export class ShiftsService {
  constructor(private readonly prisma: PrismaService) {}

  async open(tenantId: string, userId: string, dto: OpenShiftDto) {
    return this.prisma.transactionForTenant(tenantId, async (tx) => {
      await this.ensureUser(tx as CashTx, tenantId, userId);
      await this.ensureRegister(tx as CashTx, tenantId, dto.registerId);
      await this.ensurePosDevice(tx as CashTx, tenantId, dto.posDeviceId, dto.registerId);
      await this.ensureNoOpenShift(tx as CashTx, tenantId, dto.registerId);

      const openingFloat = toDecimal(dto.openingFloat, 'openingFloat');

      const shift = await tx.shift.create({
        data: {
          tenantId,
          registerId: dto.registerId,
          posDeviceId: dto.posDeviceId,
          openedById: userId,
          status: ShiftStatus.Open,
          openingFloat,
        },
      });

      await tx.cashMovement.create({
        data: {
          tenantId,
          shiftId: shift.id,
          movementType: CashMovementType.OpeningFloat,
          amount: openingFloat,
          reason: 'Opening float',
        },
      });

      await tx.drawerCount.create({
        data: {
          tenantId,
          shiftId: shift.id,
          kind: DrawerCountKind.Opening,
          countedAmount: openingFloat,
          denominations: dto.denominations as Prisma.InputJsonValue | undefined,
        },
      });

      return tx.shift.findUniqueOrThrow({
        where: { id: shift.id },
        include: this.includeShift(),
      });
    });
  }

  findAll(tenantId: string, query: ListShiftsQuery) {
    return this.prisma.shift.findMany({
      where: {
        tenantId,
        registerId: query.registerId,
        status: query.status,
        register: query.branchId ? { branchId: query.branchId } : undefined,
      },
      include: this.includeShift(),
      orderBy: { openedAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const shift = await this.prisma.shift.findFirst({
      where: { id, tenantId },
      include: this.includeShift(),
    });

    if (!shift) {
      throw new NotFoundException('Shift not found.');
    }

    return shift;
  }

  async findOpenByRegister(tenantId: string, registerId: string) {
    await this.ensureRegister(this.prisma, tenantId, registerId);

    const shift = await this.prisma.shift.findFirst({
      where: { tenantId, registerId, status: ShiftStatus.Open },
      include: this.includeShift(),
      orderBy: { openedAt: 'desc' },
    });

    if (!shift) {
      throw new NotFoundException('Open shift not found for this register.');
    }

    return shift;
  }

  async cashIn(tenantId: string, shiftId: string, dto: CashMovementDto) {
    return this.createCashMovement(tenantId, shiftId, CashMovementType.CashIn, dto);
  }

  async cashOut(tenantId: string, shiftId: string, dto: CashMovementDto) {
    return this.createCashMovement(tenantId, shiftId, CashMovementType.CashOut, dto);
  }

  async close(tenantId: string, userId: string, shiftId: string, dto: CloseShiftDto) {
    return this.prisma.transactionForTenant(tenantId, async (tx) => {
      await this.ensureUser(tx as CashTx, tenantId, userId);
      const shift = await this.ensureOpenShift(tx as CashTx, tenantId, shiftId);
      const countedCash = toDecimal(dto.countedCash, 'countedCash');
      const totals = await this.calculateCashTotals(tx as CashTx, tenantId, shiftId);
      const variance = countedCash.minus(totals.expectedCash);

      await tx.drawerCount.create({
        data: {
          tenantId,
          shiftId,
          kind: DrawerCountKind.Closing,
          countedAmount: countedCash,
          denominations: dto.denominations as Prisma.InputJsonValue | undefined,
        },
      });

      await tx.shift.update({
        where: { id: shift.id },
        data: {
          status: ShiftStatus.Closed,
          closedById: userId,
          closedAt: new Date(),
          expectedCash: totals.expectedCash,
          countedCash,
          variance,
          rowVersion: { increment: 1 },
        },
      });

      return this.summaryWithinTransaction(tx as CashTx, tenantId, shiftId);
    });
  }

  async summary(tenantId: string, shiftId: string) {
    await this.findOne(tenantId, shiftId);
    return this.summaryWithinTransaction(this.prisma, tenantId, shiftId);
  }

  async endOfDay(tenantId: string, query: EndOfDayQuery) {
    const branch = await this.prisma.branch.findFirst({
      where: { id: query.branchId, tenantId, deletedAt: null },
      select: { id: true, code: true, name: true },
    });

    if (!branch) {
      throw new NotFoundException('Branch not found for this tenant.');
    }

    const { start, end } = this.dayRange(query.businessDate);
    const shifts = await this.prisma.shift.findMany({
      where: {
        tenantId,
        openedAt: { gte: start, lt: end },
        register: { branchId: query.branchId },
      },
      select: { id: true },
    });

    const summaries = await Promise.all(
      shifts.map((shift) => this.summaryWithinTransaction(this.prisma, tenantId, shift.id)),
    );

    const totals = summaries.reduce(
      (acc, summary) => ({
        openingCash: acc.openingCash.plus(summary.cash.openingCash),
        cashSales: acc.cashSales.plus(summary.cash.cashSales),
        cashRefunds: acc.cashRefunds.plus(summary.cash.cashRefunds),
        cashIn: acc.cashIn.plus(summary.cash.cashIn),
        cashOut: acc.cashOut.plus(summary.cash.cashOut),
        expectedCash: acc.expectedCash.plus(summary.cash.expectedCash),
        countedCash: acc.countedCash.plus(summary.close.countedCash ?? new Prisma.Decimal(0)),
        variance: acc.variance.plus(summary.close.variance ?? new Prisma.Decimal(0)),
      }),
      {
        openingCash: new Prisma.Decimal(0),
        cashSales: new Prisma.Decimal(0),
        cashRefunds: new Prisma.Decimal(0),
        cashIn: new Prisma.Decimal(0),
        cashOut: new Prisma.Decimal(0),
        expectedCash: new Prisma.Decimal(0),
        countedCash: new Prisma.Decimal(0),
        variance: new Prisma.Decimal(0),
      },
    );

    return {
      branch,
      businessDate: query.businessDate,
      shiftCount: summaries.length,
      totals,
      shifts: summaries,
    };
  }

  private async createCashMovement(
    tenantId: string,
    shiftId: string,
    movementType: CashMovementType,
    dto: CashMovementDto,
  ) {
    return this.prisma.transactionForTenant(tenantId, async (tx) => {
      await this.ensureOpenShift(tx as CashTx, tenantId, shiftId);
      const amount = toDecimal(dto.amount, 'amount');

      if (amount.lte(0)) {
        throw new BadRequestException('amount must be greater than zero.');
      }

      return tx.cashMovement.create({
        data: {
          tenantId,
          shiftId,
          movementType,
          amount,
          reason: dto.reason.trim(),
        },
      });
    });
  }

  private async summaryWithinTransaction(tx: CashTx, tenantId: string, shiftId: string) {
    const shift = await tx.shift.findFirst({
      where: { id: shiftId, tenantId },
      include: this.includeShift(),
    });

    if (!shift) {
      throw new NotFoundException('Shift not found.');
    }

    const totals = await this.calculateCashTotals(tx, tenantId, shiftId);
    const saleTotals = await tx.sale.aggregate({
      where: { tenantId, shiftId },
      _count: { id: true },
      _sum: { grandTotal: true, paidTotal: true },
    });

    return {
      shift,
      cash: totals,
      sales: {
        count: saleTotals._count.id,
        grandTotal: saleTotals._sum.grandTotal ?? new Prisma.Decimal(0),
        paidTotal: saleTotals._sum.paidTotal ?? new Prisma.Decimal(0),
      },
      close: {
        expectedCash: shift.expectedCash,
        countedCash: shift.countedCash,
        variance: shift.variance,
      },
    };
  }

  private async calculateCashTotals(
    tx: CashTx,
    tenantId: string,
    shiftId: string,
  ): Promise<CashTotals> {
    const movements = await tx.cashMovement.findMany({
      where: { tenantId, shiftId },
      select: { movementType: true, amount: true },
    });

    const totals = movements.reduce(
      (acc, movement) => {
        switch (movement.movementType) {
          case CashMovementType.OpeningFloat:
            acc.openingCash = acc.openingCash.plus(movement.amount);
            break;
          case CashMovementType.CashSale:
            acc.cashSales = acc.cashSales.plus(movement.amount);
            break;
          case CashMovementType.CashRefund:
            acc.cashRefunds = acc.cashRefunds.plus(movement.amount);
            break;
          case CashMovementType.CashIn:
            acc.cashIn = acc.cashIn.plus(movement.amount);
            break;
          case CashMovementType.CashOut:
          case CashMovementType.Payout:
          case CashMovementType.Drop:
            acc.cashOut = acc.cashOut.plus(movement.amount);
            break;
        }

        return acc;
      },
      {
        openingCash: new Prisma.Decimal(0),
        cashSales: new Prisma.Decimal(0),
        cashRefunds: new Prisma.Decimal(0),
        cashIn: new Prisma.Decimal(0),
        cashOut: new Prisma.Decimal(0),
      },
    );

    return {
      ...totals,
      expectedCash: totals.openingCash
        .plus(totals.cashSales)
        .plus(totals.cashIn)
        .minus(totals.cashOut)
        .minus(totals.cashRefunds),
    };
  }

  private includeShift() {
    return {
      register: { include: { branch: true } },
      posDevice: true,
      cashMovements: { orderBy: { occurredAt: 'asc' } },
      drawerCounts: { orderBy: { id: 'asc' } },
    } satisfies Prisma.ShiftInclude;
  }

  private async ensureNoOpenShift(
    tx: CashTx,
    tenantId: string,
    registerId: string,
  ): Promise<void> {
    const existing = await tx.shift.findFirst({
      where: { tenantId, registerId, status: ShiftStatus.Open },
      select: { id: true },
    });

    if (existing) {
      throw new BadRequestException('This register already has an open shift.');
    }
  }

  private async ensureOpenShift(tx: CashTx, tenantId: string, shiftId: string) {
    const shift = await tx.shift.findFirst({
      where: { id: shiftId, tenantId, status: ShiftStatus.Open },
      select: { id: true, registerId: true },
    });

    if (!shift) {
      throw new NotFoundException('Open shift not found for this tenant.');
    }

    return shift;
  }

  private async ensureRegister(tx: CashTx, tenantId: string, registerId: string): Promise<void> {
    const register = await tx.register.findFirst({
      where: {
        id: registerId,
        tenantId,
        isActive: true,
        branch: { deletedAt: null, isActive: true },
      },
      select: { id: true },
    });

    if (!register) {
      throw new NotFoundException('Active register not found for this tenant.');
    }
  }

  private async ensureUser(tx: CashTx, tenantId: string, userId: string): Promise<void> {
    const user = await tx.appUser.findFirst({
      where: { id: userId, tenantId, deletedAt: null, isActive: true },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('Active user not found for this tenant.');
    }
  }

  private async ensurePosDevice(
    tx: CashTx,
    tenantId: string,
    posDeviceId: string | undefined,
    registerId: string,
  ): Promise<void> {
    if (!posDeviceId) {
      return;
    }

    const device = await tx.posDevice.findFirst({
      where: { id: posDeviceId, tenantId, registerId },
      select: { id: true },
    });

    if (!device) {
      throw new NotFoundException('POS device not found for this tenant/register.');
    }
  }

  private dayRange(value: string): { start: Date; end: Date } {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('businessDate is invalid.');
    }

    const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 1);

    return { start, end };
  }
}
