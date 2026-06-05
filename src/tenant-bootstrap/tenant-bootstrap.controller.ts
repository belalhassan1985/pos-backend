import { Body, Controller, Post } from '@nestjs/common';
import { BootstrapTenantDto } from './dto/bootstrap-tenant.dto';
import {
  BootstrapTenantResponse,
  TenantBootstrapService,
} from './tenant-bootstrap.service';

@Controller('tenant-bootstrap')
export class TenantBootstrapController {
  constructor(private readonly bootstrapService: TenantBootstrapService) {}

  @Post()
  bootstrap(@Body() dto: BootstrapTenantDto): Promise<BootstrapTenantResponse> {
    return this.bootstrapService.bootstrap(dto);
  }
}
