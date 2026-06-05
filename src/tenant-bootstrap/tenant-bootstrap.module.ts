import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { TenantBootstrapController } from './tenant-bootstrap.controller';
import { TenantBootstrapService } from './tenant-bootstrap.service';

@Module({
  imports: [PrismaModule],
  controllers: [TenantBootstrapController],
  providers: [TenantBootstrapService],
})
export class TenantBootstrapModule {}
