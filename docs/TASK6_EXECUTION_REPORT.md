# Task #6 Execution Report

## Scope

Implemented protected Inventory Foundation APIs for:

- Stock items
- Opening balances
- Stock adjustments
- Stock transfers
- Durable stock movements through `InventoryPostingService`

`schema.prisma` was not modified. RLS migration was not applied. No frontend was
created.

## Stock Movement Design

`StockMovement` is the durable audit ledger. `StockItem` is only the current
balance/cache projection.

All stock-changing operations go through `InventoryPostingService`, which:

- validates tenant-owned product variant, location, and optional batch
- finds or creates the relevant `StockItem`
- computes `quantityBefore` and `quantityAfter`
- checks `TenantSettings.allowsNegativeStock`
- rejects negative stock unless explicitly allowed by tenant settings
- updates `StockItem.quantityOnHand`
- increments `StockItem.rowVersion`
- creates a `StockMovement` in the same transaction

No endpoint directly edits `StockItem.quantityOnHand`.

## Tenant Safety

- Every controller is protected with `JwtAuthGuard`.
- Every service receives `tenantId` only from `@CurrentUser()`.
- No DTO accepts `tenantId`.
- Warehouse, location, product variant, and batch references are validated in the
  tenant scope.
- Inventory posting operations use `PrismaService.transactionForTenant(...)`.

## Warehouse Location Mapping

Inventory movements use `Location`, while the API accepts `warehouseId` for
warehouse inventory workflows.

For warehouse operations, the posting service:

1. validates the warehouse belongs to the tenant and is active/not deleted
2. finds `Location(kind=Warehouse, warehouseId=...)`
3. creates the warehouse location if it does not already exist

## Opening Balances

`POST /inventory/opening-balances` posts opening balances by creating
`StockMovement(movementType=Opening)` rows and updating `StockItem` projection
inside the same transaction.

Opening balances do not directly set stock without movements.

## Stock Adjustments

`POST /stock-adjustments` creates:

- `StockAdjustment`
- `StockAdjustmentLine`
- `StockMovement(movementType=Adjustment)`
- updated `StockItem`

The adjustment response includes computed `quantityBefore` and `quantityAfter`.
These values are not persisted as explicit columns because the current schema has
no such fields. Auditability is preserved through `StockMovement` and
`StockAdjustmentLine.quantityDelta`.

## Stock Transfers

`POST /stock-transfers` posts transfers atomically:

- validates source and destination warehouses
- resolves/creates warehouse locations
- creates `StockTransfer`
- creates `StockTransferLine`
- creates outbound `StockMovement(movementType=TransferOut)`
- creates inbound `StockMovement(movementType=TransferIn)`
- updates source and destination `StockItem` projections

The initial implementation creates transfers as posted/closed in one call.

## Endpoints

All endpoints require a bearer JWT.

### Stock Items

- `GET /stock-items`
- `GET /stock-items/:id`
- `PATCH /stock-items/:id/reorder`

`GET /stock-items` supports optional filters:

- `warehouseId`
- `locationId`
- `productVariantId`

### Opening Balances

- `POST /inventory/opening-balances`

### Stock Adjustments

- `POST /stock-adjustments`
- `GET /stock-adjustments`
- `GET /stock-adjustments/:id`

### Stock Transfers

- `POST /stock-transfers`
- `GET /stock-transfers`
- `GET /stock-transfers/:id`

## Files Added Or Updated

- `src/app.module.ts`
- `src/common/decimal.util.ts`
- `src/inventory/*`
- `docs/TASK6_EXECUTION_REPORT.md`

## Verification Results

Executed from `backend`:

| Command | Result |
|---|---|
| `npx prisma validate` | Passed |
| `npx prisma generate` | Passed |
| `npm run build` | Passed |

## Pending Items

- RLS remains documentation-only and unapplied.
- Raw SQL append-only protections for `StockMovement` are not applied yet.
- Transfer lifecycle is simplified to immediate posted/closed transfer. Draft,
  ship, receive, and partial receive flows can be added later.
- Row-level locking is not yet implemented with raw SQL `SELECT ... FOR UPDATE`;
  current safety relies on tenant-scoped transactions and `rowVersion`.
- Batch stock quantity projection is not updated yet; batch support is only
  validated for movement references in this task.
