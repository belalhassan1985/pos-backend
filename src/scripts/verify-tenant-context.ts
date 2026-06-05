import 'dotenv/config';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContextService } from '../tenant-context/tenant-context.service';

const DEFAULT_TEST_TENANT_ID = '00000000-0000-4000-8000-000000000002';

interface TenantSettingRow {
  tenant_id: string | null;
}

async function main(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required to verify tenant context behavior.');
  }

  const tenantId = process.env.TEST_TENANT_ID ?? DEFAULT_TEST_TENANT_ID;
  const tenantContext = new TenantContextService();
  const prisma = new PrismaService(tenantContext);

  await prisma.onModuleInit();

  try {
    const observedTenantId = await prisma.runWithTenant({ tenantId }, async (client) => {
      const rows = await client.$queryRaw<TenantSettingRow[]>`
        SELECT current_setting('app.tenant_id', true) AS tenant_id
      `;

      return rows[0]?.tenant_id ?? null;
    });

    if (observedTenantId !== tenantId) {
      throw new Error(
        `Expected app.tenant_id to be ${tenantId}, received ${observedTenantId ?? 'null'}.`,
      );
    }

    console.log(`Tenant context verified for ${tenantId}.`);
  } finally {
    await prisma.onModuleDestroy();
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Tenant context verification failed: ${message}`);
  process.exitCode = 1;
});
