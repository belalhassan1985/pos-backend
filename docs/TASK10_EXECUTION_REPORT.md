# Task #10 Execution Report

## Scope

Implemented a backend integration/manual test pack for the full POS flow.

The test script runs against the HTTP API and verifies tenant-safe behavior
across bootstrap/auth, catalog, pricing, inventory, POS sale posting, cash
movement, shift close, and end-of-day summary.

`schema.prisma` was not modified. RLS migration was not applied. No frontend was
created. No business features were added.

## Script

Added:

```powershell
npm run test:pos-flow
```

which runs:

```powershell
node dist/scripts/verify-pos-flow.js
```

The script source is:

```text
src/scripts/verify-pos-flow.ts
```

## Environment

The script reads:

- `POS_TEST_BASE_URL`, defaults to `http://localhost:3000`
- `POS_TEST_TENANT_SLUG`, defaults to `pos-test`
- `POS_TEST_ADMIN_EMAIL`, defaults to `owner@pos-test.local`
- `POS_TEST_ADMIN_PASSWORD`, defaults to `change-me-strong`
- `POS_TEST_SETUP_KEY`, optional for bootstrap after the first tenant exists
- `POS_TEST_COMPANY_NAME`, optional
- `DATABASE_URL`, required only for the TaxClass/TaxRate test prerequisite

The backend server must already be running before executing the script.

`POS_TEST_SETUP_KEY` falls back to `SETUP_KEY` from `.env` so the script can
reuse the backend bootstrap configuration during local verification.

## Test Script Behavior

The script:

- prints each step as `START`, `OK`, or `FAIL`
- uses unique generated test data per run
- logs important created IDs
- stops on the first failed HTTP request or assertion
- uses bearer JWT auth for all protected endpoints
- uses HTTP APIs for the full flow wherever endpoints exist

## Tax Prerequisite Handling

Product creation requires `taxClassId`, but the backend does not currently have
a TaxClass/TaxRate HTTP API.

Task #10 therefore uses a small Prisma helper inside the script only to create a
minimal test tax setup:

- `TaxClass`
- `TaxRate(rate=0)`

All business-flow operations remain HTTP-driven.

## Full Flow Steps Covered

1. Login, or bootstrap tenant/admin then login.
2. Create branch.
3. Create register.
4. Open shift.
5. Create unit.
6. Create category.
7. Create product.
8. Create product variant.
9. Create barcode.
10. Create default price list.
11. Create price list item.
12. Create warehouse.
13. Post opening balance.
14. Verify opening stock.
15. Lookup product by barcode.
16. Post finalized POS sale.
17. Verify stock decreased.
18. Verify cash sale movement through shift summary.
19. Get shift summary.
20. Close shift.
21. Get end-of-day summary.

## Assertions

The script asserts:

- login returns JWT and tenant user context
- barcode lookup returns the created variant
- opening balance creates stock quantity `10`
- POS sale finalizes and returns a receipt payload
- stock decreases from `10` to `8`
- shift cash sales equal `20`
- close shift expected cash, counted cash, and variance are server-calculated
- end-of-day summary endpoint responds successfully

## Files Added Or Updated

- `src/scripts/verify-pos-flow.ts`
- `package.json`
- `docs/TASK10_EXECUTION_REPORT.md`

## Verification Results

Executed from `backend`:

| Command | Result |
|---|---|
| `npx prisma validate` | Passed |
| `npx prisma generate` | Passed |
| `npm run build` | Passed |
| `npm run test:pos-flow` | Passed |

## Discovered Issues

Initial script execution failed during tenant bootstrap with HTTP `403` because
the database already had tenants and `POS_TEST_SETUP_KEY` was not set. The script
was updated to fall back to `SETUP_KEY`, which is the existing backend bootstrap
configuration. No business logic was changed.

## Pending Items

- RLS remains documentation-only and unapplied.
- The script is a manual/integration smoke test, not an automated isolated test
  suite with database reset.
- The TaxClass/TaxRate prerequisite should move to HTTP once tax setup APIs
  exist.
