# Task #7 Execution Report

## Scope

Implemented protected Purchasing Foundation APIs for:

- Suppliers
- Purchase orders
- Purchase order lines
- Goods receipts
- Goods receipt lines
- Supplier invoices
- Supplier invoice lines
- Inventory receipt integration
- Weighted average cost foundation

`schema.prisma` was not modified. RLS migration was not applied. No frontend was
created.

## Purchasing Workflow

### Suppliers

Suppliers are tenant-scoped and soft deleted through `deletedAt`.

### Purchase Orders

Purchase orders create `PurchaseOrder` and `PurchaseOrderLine` records only.
They do not change inventory.

Supported workflow:

- Create as `Draft`
- Place/approve as `Placed`
- Move to `PartiallyReceived` or `Received` through goods receipts
- Cancel as `Cancelled`

The requested `Approved` state maps to schema status `Placed`, because the
schema does not define an `Approved` enum value.

### Goods Receipts

Goods receipts are the only Task #7 purchasing flow that posts inventory.

Creating a goods receipt:

- validates supplier, warehouse/location, optional purchase order, variants, and
  optional batches in the same tenant
- creates `GoodsReceipt`
- creates `GoodsReceiptLine`
- creates or reuses `Batch` when `batchNumber` is supplied
- posts inventory through `InventoryPostingService`
- creates `StockMovement(movementType=Receipt)`
- updates `PurchaseOrderLine.qtyReceived` when linked to a purchase order
- refreshes purchase order status to `PartiallyReceived` or `Received`

### Supplier Invoices

Supplier invoices create `SupplierInvoice` and `SupplierInvoiceLine` records
only. They do not change inventory.

Supplier ledger automation is deferred.

## Inventory Integration

Goods receipts call `InventoryPostingService.postWithinTransaction(...)` inside
the same `transactionForTenant(...)` transaction that creates receipt records.

Receipt movements use:

- `movementType=Receipt`
- `sourceType='GoodsReceipt'`
- `sourceId=goodsReceipt.id`
- `quantityDelta=qtyReceived`
- `unitCost=receiptLine.unitCost`

## Weighted Average Cost Behavior

`InventoryPostingService` now calculates weighted average cost for positive
incoming movements using existing `StockItem.averageCost`:

```text
newAverageCost =
  ((oldQuantity * oldAverageCost) + (receivedQuantity * receivedUnitCost))
  / (oldQuantity + receivedQuantity)
```

If old quantity is zero or negative, the incoming unit cost becomes the new
average cost. Outbound or non-positive movements keep the existing average cost.

No schema fields were added.

## Tenant Safety

- Every controller is protected with `JwtAuthGuard`.
- Every service receives `tenantId` only from `@CurrentUser()`.
- No DTO accepts `tenantId`.
- Supplier, purchase order, warehouse, product variant, unit, and invoice
  references are validated in tenant scope.
- Multi-record writes use `PrismaService.transactionForTenant(...)`.

## Endpoints

All endpoints require a bearer JWT.

### Suppliers

- `POST /suppliers`
- `GET /suppliers`
- `GET /suppliers/:id`
- `PATCH /suppliers/:id`
- `DELETE /suppliers/:id`

### Purchase Orders

- `POST /purchase-orders`
- `GET /purchase-orders`
- `GET /purchase-orders/:id`
- `PATCH /purchase-orders/:id`
- `POST /purchase-orders/:id/place`
- `POST /purchase-orders/:id/cancel`

### Goods Receipts

- `POST /goods-receipts`
- `GET /goods-receipts`
- `GET /goods-receipts/:id`

### Supplier Invoices

- `POST /supplier-invoices`
- `GET /supplier-invoices`
- `GET /supplier-invoices/:id`

## Files Added Or Updated

- `src/app.module.ts`
- `src/inventory/inventory-posting.service.ts`
- `src/purchasing/*`
- `docs/TASK7_EXECUTION_REPORT.md`

## Verification Results

Executed from `backend`:

| Command | Result |
|---|---|
| `npx prisma validate` | Passed |
| `npx prisma generate` | Passed |
| `npm run build` | Passed |

## Pending Items

- RLS remains documentation-only and unapplied.
- Supplier ledger automation is deferred.
- Purchase returns are not implemented yet.
- Goods receipts support batch creation, but Task #6 batch stock projection is
  still not updated.
- Purchase order lifecycle is intentionally simple and uses `Placed` as the
  approved state.
