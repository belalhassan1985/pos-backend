# Task #8 Execution Report

## Scope

Implemented protected POS Sales MVP APIs for:

- Customers CRUD
- Barcode lookup
- Draft sales / sales orders using `Sale(status=Draft)`
- Finalized POS sale posting
- Sale lines
- Sale payments
- Server-side totals
- Server-side price lookup from `PriceList` / `PriceListItem`
- Inventory deduction through `InventoryPostingService`
- Non-persisted receipt payload returned from finalized sales

`schema.prisma` was not modified. RLS migration was not applied. No frontend was
created.

## Sales Order Mapping

The schema has no separate `SalesOrder` model. The MVP maps sales orders to
`Sale` records with `status=Draft`.

Draft sales:

- require an open shift because `Sale.shiftId` is required by the schema
- store server-priced sale lines
- do not create payments
- do not create stock movements
- do not reduce inventory

Draft sales can be posted later through `POST /sales-orders/:id/post`.

## POS Posting Workflow

`POST /pos/sales` runs inside `PrismaService.transactionForTenant(...)` and:

1. Validates branch, open shift, optional register, optional customer, and
   warehouse ownership in the authenticated tenant.
2. Resolves each line by either `productVariantId` or barcode.
3. Looks up unit prices from `PriceListItem`.
4. Calculates sale totals server-side.
5. Creates `Sale`, `SaleLine`, `SaleTax`, and `SalePayment` records.
6. Creates `CashMovement(CashSale)` for cash payment amount.
7. Posts outbound inventory movements through `InventoryPostingService`.
8. Returns the finalized sale plus a receipt payload.

Only finalized POS sales and draft-sale posting reduce inventory.

## Inventory Deduction Behavior

Inventory deduction uses:

- `movementType=Sale`
- `sourceType='Sale'`
- `sourceId=sale.id`
- negative `quantityDelta`
- current `StockItem.averageCost` as sale cost

Negative stock remains blocked unless `TenantSettings.allowsNegativeStock` is
enabled, because all stock changes go through `InventoryPostingService`.

## Pricing Behavior

Unit prices are never accepted from client input.

Price list selection order:

1. Explicit tenant-owned `priceListId`, if provided.
2. Active customer price list, if the customer has one.
3. Active default tenant price list.

`PriceListItem` selection uses:

- same tenant
- matching product variant
- active effective date window
- highest `minQuantity` less than or equal to sale quantity

## Tax Behavior

Taxes are calculated server-side with existing schema fields:

- product `taxClassId`
- active `TaxRate`
- `TenantSettings.taxMode`
- persisted `SaleLine.taxRate`
- persisted `SaleLine.taxAmount`
- aggregated `SaleTax`

Advanced tax edge cases are deferred to Task #8B.

## Payment Behavior

Payments are created in the same transaction as the finalized sale.

The MVP requires payment amounts to equal the sale grand total. Cash payments
may include `tendered`; `change` and sale `changeDue` are calculated
server-side.

Customer ledger automation is deferred to Task #8B.

## Receipt Payload Behavior

No receipt table exists in the current schema. The MVP returns a receipt payload
derived from the finalized sale:

- sale id and number
- business date
- currency
- subtotal, discount total, tax total, grand total
- paid total and change due
- sale lines
- payments
- taxes

The receipt is not persisted separately.

## Endpoints

All endpoints require a bearer JWT.

### Customers

- `POST /customers`
- `GET /customers`
- `GET /customers/:id`
- `PATCH /customers/:id`
- `DELETE /customers/:id`

### Barcode Lookup

- `GET /pos/lookup/barcode/:value`

### Sales Orders / Draft Sales

- `POST /sales-orders`
- `GET /sales-orders`
- `GET /sales-orders/:id`
- `POST /sales-orders/:id/post`
- `POST /sales-orders/:id/cancel`

### POS Sales

- `POST /pos/sales`
- `GET /pos/sales`
- `GET /pos/sales/:id`
- `GET /pos/sales/:id/receipt`

## Files Added Or Updated

- `src/app.module.ts`
- `src/customers/*`
- `src/sales/*`
- `docs/TASK8_EXECUTION_REPORT.md`

## Verification Results

Executed from `backend`:

| Command | Result |
|---|---|
| `npx prisma validate` | Passed |
| `npx prisma generate` | Passed |
| `npm run build` | Passed |

## Pending Items

- RLS remains documentation-only and unapplied.
- Sales returns and credit notes are deferred to Task #8B.
- Customer ledger automation is deferred.
- Advanced discounts are deferred.
- Advanced tax edge cases are deferred.
- Parked sale lifecycle is deferred.
- Receipt persistence is not implemented because the schema has no receipt
  table.
