import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/types/auth.types';
import { ListPriceHistoryQuery } from './dto/list-price-history.query';
import { PriceHistoryService } from './price-history.service';

@UseGuards(JwtAuthGuard)
@Controller('price-history')
export class PriceHistoryController {
  constructor(private readonly history: PriceHistoryService) {}

  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser, @Query() query: ListPriceHistoryQuery) {
    return this.history.findAll(user.tenantId, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.history.findOne(user.tenantId, id);
  }
}
