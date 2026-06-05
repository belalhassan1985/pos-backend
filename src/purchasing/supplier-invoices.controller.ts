import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthenticatedUser } from '../auth/types/auth.types';
import { CreateSupplierInvoiceDto } from './dto/supplier-invoice.dto';
import { SupplierInvoicesService } from './supplier-invoices.service';

@UseGuards(JwtAuthGuard)
@Controller('supplier-invoices')
export class SupplierInvoicesController {
  constructor(private readonly supplierInvoices: SupplierInvoicesService) {}

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateSupplierInvoiceDto) {
    return this.supplierInvoices.create(user.tenantId, dto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.supplierInvoices.findAll(user.tenantId);
  }

  @Get(':id')
  findOne(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.supplierInvoices.findOne(user.tenantId, id);
  }
}
