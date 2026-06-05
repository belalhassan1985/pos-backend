import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/types/auth.types';
import { CashMovementDto, CloseShiftDto, EndOfDayQuery, ListShiftsQuery, OpenShiftDto } from './dto/shift.dto';
import { ShiftsService } from './shifts.service';

@UseGuards(JwtAuthGuard)
@Controller('shifts')
export class ShiftsController {
  constructor(private readonly shifts: ShiftsService) {}

  @Post('open')
  open(@CurrentUser() user: AuthenticatedUser, @Body() dto: OpenShiftDto) {
    return this.shifts.open(user.tenantId, user.userId, dto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser, @Query() query: ListShiftsQuery) {
    return this.shifts.findAll(user.tenantId, query);
  }

  @Get('open/by-register/:registerId')
  findOpenByRegister(
    @CurrentUser() user: AuthenticatedUser,
    @Param('registerId') registerId: string,
  ) {
    return this.shifts.findOpenByRegister(user.tenantId, registerId);
  }

  @Get('end-of-day')
  endOfDay(@CurrentUser() user: AuthenticatedUser, @Query() query: EndOfDayQuery) {
    return this.shifts.endOfDay(user.tenantId, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.shifts.findOne(user.tenantId, id);
  }

  @Get(':id/summary')
  summary(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.shifts.summary(user.tenantId, id);
  }

  @Post(':id/cash-in')
  cashIn(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: CashMovementDto,
  ) {
    return this.shifts.cashIn(user.tenantId, id, dto);
  }

  @Post(':id/cash-out')
  cashOut(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: CashMovementDto,
  ) {
    return this.shifts.cashOut(user.tenantId, id, dto);
  }

  @Post(':id/close')
  close(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: CloseShiftDto,
  ) {
    return this.shifts.close(user.tenantId, user.userId, id, dto);
  }
}
