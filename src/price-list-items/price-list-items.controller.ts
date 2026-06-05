import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/types/auth.types';
import { CreatePriceListItemDto } from './dto/create-price-list-item.dto';
import { UpdatePriceListItemDto } from './dto/update-price-list-item.dto';
import { PriceListItemsService } from './price-list-items.service';

@UseGuards(JwtAuthGuard)
@Controller()
export class PriceListItemsController {
  constructor(private readonly items: PriceListItemsService) {}

  @Post('price-lists/:priceListId/items')
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Param('priceListId') priceListId: string,
    @Body() dto: CreatePriceListItemDto,
  ) {
    return this.items.create(user.tenantId, user.userId, priceListId, dto);
  }

  @Get('price-lists/:priceListId/items')
  findAll(@CurrentUser() user: AuthenticatedUser, @Param('priceListId') priceListId: string) {
    return this.items.findAll(user.tenantId, priceListId);
  }

  @Get('price-list-items/:id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.items.findOne(user.tenantId, id);
  }

  @Patch('price-list-items/:id')
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdatePriceListItemDto,
  ) {
    return this.items.update(user.tenantId, user.userId, id, dto);
  }

  @Delete('price-list-items/:id')
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.items.remove(user.tenantId, id);
  }
}
