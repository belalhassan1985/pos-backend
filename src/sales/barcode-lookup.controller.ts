import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/types/auth.types';
import { BarcodeLookupService } from './barcode-lookup.service';

@UseGuards(JwtAuthGuard)
@Controller('pos/lookup')
export class BarcodeLookupController {
  constructor(private readonly barcodeLookup: BarcodeLookupService) {}

  @Get('barcode/:value')
  lookup(@CurrentUser() user: AuthenticatedUser, @Param('value') value: string) {
    return this.barcodeLookup.lookup(user.tenantId, value);
  }
}
