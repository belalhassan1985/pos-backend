import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { Prisma, PrismaClient } from '@prisma/client';
import { TenantContext, TenantContextService } from '../tenant-context/tenant-context.service';

type PrismaClientLike = PrismaClient | Prisma.TransactionClient;
type TenantPrismaClient = PrismaClientLike;
type PrismaClientWithExtensions = PrismaClientLike & {
  $extends: PrismaClient['$extends'];
};

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly tenantContext: TenantContextService;

  private readonly tenantScopedModels = new Set(
    Prisma.dmmf.datamodel.models
      .filter((model) => model.fields.some((field) => field.name === 'tenantId'))
      .map((model) => model.name),
  );

  constructor(tenantContext: TenantContextService) {
    const datasourceUrl = process.env.DATABASE_URL;

    if (datasourceUrl) {
      super({ adapter: new PrismaPg(datasourceUrl) });
    } else {
      super();
    }

    this.tenantContext = tenantContext;
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }

  forCurrentTenant(): TenantPrismaClient {
    return this.forTenant(this.tenantContext.requireTenantId());
  }

  forTenant(tenantId: string): TenantPrismaClient {
    return this.extendTenantClient(this, tenantId);
  }

  async transactionForCurrentTenant<T>(
    callback: (client: TenantPrismaClient) => Promise<T>,
  ): Promise<T> {
    const tenantId = this.tenantContext.requireTenantId();
    return this.transactionForTenant(tenantId, callback);
  }

  async transactionForTenant<T>(
    tenantId: string,
    callback: (client: TenantPrismaClient) => Promise<T>,
  ): Promise<T> {
    return this.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT set_config('app.tenant_id', ${tenantId}, true)`;
      return callback(this.extendTenantClient(tx, tenantId));
    });
  }

  async runWithTenant<T>(
    context: TenantContext,
    callback: (client: TenantPrismaClient) => Promise<T>,
  ): Promise<T> {
    return this.tenantContext.run(context, () =>
      this.transactionForTenant(context.tenantId, callback),
    );
  }

  private extendTenantClient(client: PrismaClientLike, tenantId: string): TenantPrismaClient {
    const clientWithExtensions = client as Partial<PrismaClientWithExtensions>;

    if (typeof clientWithExtensions.$extends !== 'function') {
      return client;
    }

    return clientWithExtensions.$extends({
      name: 'tenant-isolation',
      query: {
        $allModels: {
          $allOperations: ({
            model,
            operation,
            args,
            query,
          }: {
            model?: string;
            operation: string;
            args: unknown;
            query: (args: unknown) => Prisma.PrismaPromise<unknown>;
          }) => {
            if (!model || !this.tenantScopedModels.has(model)) {
              return query(args);
            }

            return query(this.scopeArgs(operation, args, tenantId));
          },
        },
      },
    }) as TenantPrismaClient;
  }

  private scopeArgs(operation: string, args: unknown, tenantId: string): unknown {
    if (!args || typeof args !== 'object') {
      return args;
    }

    const scopedArgs = { ...(args as Record<string, unknown>) };

    if (operation === 'create') {
      scopedArgs.data = this.withTenantId(scopedArgs.data, tenantId);
      return scopedArgs;
    }

    if (operation === 'createMany') {
      scopedArgs.data = Array.isArray(scopedArgs.data)
        ? scopedArgs.data.map((item) => this.withTenantId(item, tenantId))
        : this.withTenantId(scopedArgs.data, tenantId);
      return scopedArgs;
    }

    if (operation === 'upsert') {
      scopedArgs.where = this.withTenantId(scopedArgs.where, tenantId);
      scopedArgs.create = this.withTenantId(scopedArgs.create, tenantId);
      return scopedArgs;
    }

    if (this.operationSupportsWhere(operation)) {
      scopedArgs.where = this.withTenantId(scopedArgs.where ?? {}, tenantId);
    }

    return scopedArgs;
  }

  private operationSupportsWhere(operation: string): boolean {
    return [
      'findUnique',
      'findUniqueOrThrow',
      'findFirst',
      'findFirstOrThrow',
      'findMany',
      'count',
      'aggregate',
      'groupBy',
      'update',
      'updateMany',
      'delete',
      'deleteMany',
    ].includes(operation);
  }

  private withTenantId(value: unknown, tenantId: string): unknown {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return value;
    }

    return {
      ...(value as Record<string, unknown>),
      tenantId,
    };
  }
}
