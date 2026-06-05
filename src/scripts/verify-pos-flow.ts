import 'dotenv/config';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContextService } from '../tenant-context/tenant-context.service';

const BASE_URL = (process.env.POS_TEST_BASE_URL ?? 'http://localhost:3000').replace(/\/$/, '');
const TENANT_SLUG = process.env.POS_TEST_TENANT_SLUG ?? 'pos-test';
const ADMIN_EMAIL = process.env.POS_TEST_ADMIN_EMAIL ?? 'owner@pos-test.local';
const ADMIN_PASSWORD = process.env.POS_TEST_ADMIN_PASSWORD ?? 'change-me-strong';
const SETUP_KEY = process.env.POS_TEST_SETUP_KEY ?? process.env.SETUP_KEY;
const COMPANY_NAME = process.env.POS_TEST_COMPANY_NAME ?? 'POS Test Company';

interface AuthResponse {
  accessToken: string;
  user: {
    tenantId: string;
    userId: string;
    role: string;
    email: string;
  };
}

interface IdResponse {
  id: string;
  [key: string]: unknown;
}

interface StockItemResponse extends IdResponse {
  quantityOnHand: string | number;
}

interface ShiftSummaryResponse {
  cash: {
    openingCash: string | number;
    cashSales: string | number;
    cashIn: string | number;
    cashOut: string | number;
    expectedCash: string | number;
  };
  close: {
    expectedCash: string | number | null;
    countedCash: string | number | null;
    variance: string | number | null;
  };
}

interface PosSaleResponse {
  sale: IdResponse & {
    status: string;
    grandTotal: string | number;
  };
  receipt: {
    saleId: string;
    grandTotal: string | number;
  };
}

let authToken = '';

async function main(): Promise<void> {
  const suffix = Date.now().toString(36);
  logHeader('Task #10 POS flow integration test');
  logInfo(`Base URL: ${BASE_URL}`);
  logInfo(`Tenant slug: ${TENANT_SLUG}`);
  logInfo(`Run suffix: ${suffix}`);

  const auth = await authenticate();
  authToken = auth.accessToken;
  logOk('Authenticated', `tenantId=${auth.user.tenantId}, userId=${auth.user.userId}`);

  const taxClass = await ensureTaxPrerequisite(auth.user.tenantId, suffix);
  logOk('Tax prerequisite ready', `taxClassId=${taxClass.id}`);

  const branch = await step<IdResponse>('Create branch', 'POST', '/branches', {
    code: `BR-${suffix}`,
    name: `POS Test Branch ${suffix}`,
    isActive: true,
  });

  const register = await step<IdResponse>('Create register', 'POST', '/registers', {
    branchId: branch.id,
    code: `REG-${suffix}`,
    name: `POS Test Register ${suffix}`,
    isActive: true,
  });

  const shift = await step<IdResponse>('Open shift', 'POST', '/shifts/open', {
    registerId: register.id,
    openingFloat: '100.00',
  });

  const unit = await step<IdResponse>('Create unit', 'POST', '/units', {
    code: `EA${suffix.slice(-6)}`,
    name: `Each ${suffix}`,
    isDecimal: false,
  });

  const category = await step<IdResponse>('Create category', 'POST', '/categories', {
    name: `POS Category ${suffix}`,
  });

  const product = await step<IdResponse>('Create product', 'POST', '/products', {
    sku: `SKU-${suffix}`,
    name: `POS Product ${suffix}`,
    categoryId: category.id,
    taxClassId: taxClass.id,
    unitId: unit.id,
    status: 'Active',
  });

  const variant = await step<IdResponse>('Create product variant', 'POST', '/product-variants', {
    productId: product.id,
    variantSku: `VAR-${suffix}`,
    name: `Default ${suffix}`,
    isDefault: true,
  });

  const barcodeValue = `99${Date.now()}`;
  await step<IdResponse>('Create barcode', 'POST', '/barcodes', {
    productVariantId: variant.id,
    value: barcodeValue,
    type: 'Internal',
    isPrimary: true,
  });

  const priceList = await step<IdResponse>('Create default price list', 'POST', '/price-lists', {
    name: `Retail ${suffix}`,
    tier: 'Retail',
    currency: 'IQD',
    isDefault: true,
  });

  await step<IdResponse>('Create price list item', 'POST', `/price-lists/${priceList.id}/items`, {
    productVariantId: variant.id,
    unitPrice: '10.00',
    minQuantity: '0',
  });

  const warehouse = await step<IdResponse>('Create warehouse', 'POST', '/warehouses', {
    code: `WH-${suffix}`,
    name: `POS Warehouse ${suffix}`,
    branchId: branch.id,
    isActive: true,
  });

  await step('Post opening balance', 'POST', '/inventory/opening-balances', {
    warehouseId: warehouse.id,
    lines: [{ productVariantId: variant.id, quantity: '10', unitCost: '4.00' }],
  });

  const stockBefore = await getStockQuantity(warehouse.id, variant.id);
  assertDecimalEquals(stockBefore, 10, 'Expected opening stock to be 10.');
  logOk('Verified opening stock', `quantity=${stockBefore}`);

  const lookup = await step<{ productVariant: IdResponse }>(
    'Lookup product by barcode',
    'GET',
    `/pos/lookup/barcode/${encodeURIComponent(barcodeValue)}`,
  );
  assertEqual(lookup.productVariant.id, variant.id, 'Barcode lookup returned the wrong variant.');

  const sale = await step<PosSaleResponse>('Post POS sale', 'POST', '/pos/sales', {
    number: `SALE-${suffix}`,
    branchId: branch.id,
    shiftId: shift.id,
    warehouseId: warehouse.id,
    registerId: register.id,
    lines: [{ barcode: barcodeValue, quantity: '2' }],
    payments: [{ method: 'Cash', amount: '20.00', tendered: '20.00' }],
  });
  assertEqual(sale.sale.status, 'Finalized', 'POS sale was not finalized.');
  assertEqual(sale.receipt.saleId, sale.sale.id, 'Receipt payload does not reference the sale.');

  const stockAfter = await getStockQuantity(warehouse.id, variant.id);
  assertDecimalEquals(stockAfter, 8, 'Expected stock to decrease from 10 to 8.');
  logOk('Verified stock decreased', `before=${stockBefore}, after=${stockAfter}`);

  const shiftSummary = await step<ShiftSummaryResponse>(
    'Get shift summary',
    'GET',
    `/shifts/${shift.id}/summary`,
  );
  assertDecimalEquals(shiftSummary.cash.cashSales, 20, 'Expected cash sales to equal 20.');
  logOk('Verified CashSale movement in summary', `cashSales=${shiftSummary.cash.cashSales}`);

  const closeSummary = await step<ShiftSummaryResponse>('Close shift', 'POST', `/shifts/${shift.id}/close`, {
    countedCash: '120.00',
  });
  assertDecimalEquals(closeSummary.close.expectedCash, 120, 'Expected closing cash to equal 120.');
  assertDecimalEquals(closeSummary.close.countedCash, 120, 'Expected counted cash to equal 120.');
  assertDecimalEquals(closeSummary.close.variance, 0, 'Expected shift variance to equal 0.');

  const businessDate = new Date().toISOString().slice(0, 10);
  await step(
    'Get end-of-day summary',
    'GET',
    `/shifts/end-of-day?branchId=${encodeURIComponent(branch.id)}&businessDate=${businessDate}`,
  );

  logHeader('POS flow integration test completed successfully');
}

async function authenticate(): Promise<AuthResponse> {
  logStep('Login', 'POST', '/auth/login');
  const login = await rawRequest<AuthResponse>('POST', '/auth/login', {
    tenantSlug: TENANT_SLUG,
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  });

  if (login.ok) {
    logOk('Login succeeded');
    return login.body;
  }

  logInfo(`Login failed with ${login.status}; attempting tenant bootstrap.`);
  const bootstrapBody: Record<string, string> = {
    companyName: COMPANY_NAME,
    tenantSlug: TENANT_SLUG,
    adminEmail: ADMIN_EMAIL,
    adminFullName: 'POS Test Owner',
    adminPassword: ADMIN_PASSWORD,
  };

  if (SETUP_KEY) {
    bootstrapBody.setupKey = SETUP_KEY;
  }

  await step('Bootstrap tenant/admin', 'POST', '/tenant-bootstrap', bootstrapBody, false);

  const retry = await rawRequest<AuthResponse>('POST', '/auth/login', {
    tenantSlug: TENANT_SLUG,
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  });

  if (!retry.ok) {
    throw new Error(`Login failed after bootstrap: HTTP ${retry.status} ${JSON.stringify(retry.body)}`);
  }

  logOk('Login after bootstrap succeeded');
  return retry.body;
}

async function ensureTaxPrerequisite(
  tenantId: string,
  suffix: string,
): Promise<{ id: string }> {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required for the TaxClass test prerequisite helper.');
  }

  const tenantContext = new TenantContextService();
  const prisma = new PrismaService(tenantContext);
  await prisma.onModuleInit();

  try {
    return await prisma.transactionForTenant(tenantId, async (tx) => {
      const name = `POS Test Tax ${suffix}`;
      const taxClass = await tx.taxClass.create({
        data: {
          tenantId,
          name,
          isDefault: false,
        },
        select: { id: true },
      });

      await tx.taxRate.create({
        data: {
          tenantId,
          taxClassId: taxClass.id,
          rate: new Prisma.Decimal(0),
          effectiveFrom: new Date('2020-01-01T00:00:00.000Z'),
        },
      });

      return taxClass;
    });
  } finally {
    await prisma.onModuleDestroy();
  }
}

async function getStockQuantity(warehouseId: string, productVariantId: string): Promise<string | number> {
  const items = await step<StockItemResponse[]>(
    'Get stock item',
    'GET',
    `/stock-items?warehouseId=${encodeURIComponent(warehouseId)}&productVariantId=${encodeURIComponent(
      productVariantId,
    )}`,
  );

  if (!items[0]) {
    throw new Error('Expected a stock item but none was returned.');
  }

  return items[0].quantityOnHand;
}

async function step<T = unknown>(
  label: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  path: string,
  body?: unknown,
  authenticated = true,
): Promise<T> {
  logStep(label, method, path);
  const response = await rawRequest<T>(method, path, body, authenticated);

  if (!response.ok) {
    throw new Error(`${label} failed: HTTP ${response.status} ${JSON.stringify(response.body)}`);
  }

  const id = response.body && typeof response.body === 'object' && 'id' in response.body
    ? ` id=${String((response.body as { id: unknown }).id)}`
    : '';
  logOk(label, id.trim());
  return response.body;
}

async function rawRequest<T>(
  method: string,
  path: string,
  body?: unknown,
  authenticated = false,
): Promise<{ ok: boolean; status: number; body: T }> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (authenticated) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await response.text();
  const parsed = text ? JSON.parse(text) as T : ({} as T);

  return {
    ok: response.ok,
    status: response.status,
    body: parsed,
  };
}

function assertEqual(actual: unknown, expected: unknown, message: string): void {
  if (actual !== expected) {
    throw new Error(`${message} Expected ${String(expected)}, received ${String(actual)}.`);
  }
}

function assertDecimalEquals(value: string | number | null, expected: number, message: string): void {
  if (value === null) {
    throw new Error(`${message} Received null.`);
  }

  const actual = Number(value);

  if (!Number.isFinite(actual) || Math.abs(actual - expected) > 0.000001) {
    throw new Error(`${message} Expected ${expected}, received ${String(value)}.`);
  }
}

function logHeader(message: string): void {
  console.log(`\n=== ${message} ===`);
}

function logStep(label: string, method: string, path: string): void {
  console.log(`START ${label}: ${method} ${path}`);
}

function logOk(label: string, detail?: string): void {
  console.log(`OK ${label}${detail ? ` (${detail})` : ''}`);
}

function logInfo(message: string): void {
  console.log(`INFO ${message}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`FAIL POS flow integration test: ${message}`);
  process.exitCode = 1;
});
