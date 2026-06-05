import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/types/auth.types';
import { CreateOpeningBalanceDto } from './dto/opening-balance.dto';
import { OpeningBalancesService } from './opening-balances.service';

@UseGuards(JwtAuthGuard)
@Controller('inventory/opening-balances')
export class OpeningBalancesController {
  constructor(private readonly openingBalances: OpeningBalancesService) {}

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateOpeningBalanceDto) {
    return this.openingBalances.create(user.tenantId, dto);
  }
}
