import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/types/auth.types';
import { CreatePosSaleDto } from './dto/create-pos-sale.dto';
import { SalesService } from './sales.service';

@UseGuards(JwtAuthGuard)
@Controller('pos/sales')
export class PosSalesController {
  constructor(private readonly sales: SalesService) {}

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreatePosSaleDto) {
    return this.sales.createFinalized(user.tenantId, user.userId, dto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.sales.findSales(user.tenantId);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.sales.findOne(user.tenantId, id);
  }

  @Get(':id/receipt')
  receipt(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.sales.receipt(user.tenantId, id);
  }
}
