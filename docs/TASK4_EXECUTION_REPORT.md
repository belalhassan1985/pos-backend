# Task #4 Execution Report

## Scope

Implemented protected Core Catalog Foundation APIs for:

- Branches
- Warehouses
- Units
- Product Categories
- Products

`schema.prisma` was inspected and not modified. RLS migration was not applied.
No frontend was created.

## Tenant Safety

- Every controller is protected with `JwtAuthGuard`.
- Every service receives `tenantId` only from `@CurrentUser()`.
- No DTO accepts `tenantId`.
- Creates set `tenantId` server-side.
- Reads, updates, and deletes are scoped by `tenantId`.
- Related IDs are validated against the same tenant before writes:
  - `Warehouse.branchId`
  - `Category.parentId`
  - `Product.categoryId`
  - `Product.brandId`
  - `Product.taxClassId`
  - `Product.unitId`
- Write paths use `PrismaService.transactionForTenant(...)` so
  `app.tenant_id` is set transaction-locally even before RLS is enabled.

## Soft Delete

Soft delete is used where the schema has `deletedAt`:

- `Branch`
- `Warehouse`
- `Category`
- `Product`

`Unit` has no `deletedAt`, so its delete endpoint performs a tenant-guarded
hard delete.

## Product Variant Decision

The schema does not require `ProductVariant` for `Product` creation. Task #4
therefore implements Product CRUD only and does not create variants. Variants
can be added in a later pricing/barcode/inventory task.

## Endpoints

All endpoints require a bearer JWT.

### Branches

- `POST /branches`
- `GET /branches`
- `GET /branches/:id`
- `PATCH /branches/:id`
- `DELETE /branches/:id`

### Warehouses

- `POST /warehouses`
- `GET /warehouses`
- `GET /warehouses/:id`
- `PATCH /warehouses/:id`
- `DELETE /warehouses/:id`

### Units

- `POST /units`
- `GET /units`
- `GET /units/:id`
- `PATCH /units/:id`
- `DELETE /units/:id`

### Categories

- `POST /categories`
- `GET /categories`
- `GET /categories/:id`
- `PATCH /categories/:id`
- `DELETE /categories/:id`

### Products

- `POST /products`
- `GET /products`
- `GET /products/:id`
- `PATCH /products/:id`
- `DELETE /products/:id`

Product list supports optional query filters:

- `search`
- `status`
- `categoryId`

## Files Added Or Updated

- `src/app.module.ts`
- `src/common/prisma-error.util.ts`
- `src/branches/*`
- `src/warehouses/*`
- `src/units/*`
- `src/categories/*`
- `src/products/*`
- `docs/TASK4_EXECUTION_REPORT.md`

## Verification Results

Executed from `backend`:

| Command | Result |
|---|---|
| `npx prisma validate` | Passed |
| `npx prisma generate` | Passed |
| `npm run build` | Passed |

## Pending Items

- No RLS policies are applied yet.
- Product variants, barcodes, pricing, tax-rate setup, and inventory stock are
  intentionally deferred to later tasks.
- Unit deletion can fail if related records exist; the schema has no soft-delete
  field for `Unit`, so this is expected.
