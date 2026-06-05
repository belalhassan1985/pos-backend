import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/types/auth.types';
import { ListStockItemsQuery } from './dto/list-stock-items.query';
import { UpdateReorderDto } from './dto/update-reorder.dto';
import { StockItemsService } from './stock-items.service';

@UseGuards(JwtAuthGuard)
@Controller('stock-items')
export class StockItemsController {
  constructor(private readonly stockItems: StockItemsService) {}

  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser, @Query() query: ListStockItemsQuery) {
    return this.stockItems.findAll(user.tenantId, query);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.stockItems.findOne(user.tenantId, id);
  }

  @Patch(':id/reorder')
  updateReorder(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateReorderDto,
  ) {
    return this.stockItems.updateReorder(user.tenantId, id, dto);
  }
}
