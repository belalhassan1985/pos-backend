import { Global, Module } from '@nestjs/common';
import { TenantContextInterceptor } from './tenant-context.interceptor';
import { TenantContextService } from './tenant-context.service';

@Global()
@Module({
  providers: [TenantContextInterceptor, TenantContextService],
  exports: [TenantContextInterceptor, TenantContextService],
})
export class TenantContextModule {}
