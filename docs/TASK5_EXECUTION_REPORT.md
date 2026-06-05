# Task #5 Execution Report

## Scope

Implemented protected Product Variants + Barcodes + Pricing APIs for:

- Product variants
- Barcodes
- Price lists
- Price list items
- Price history

Branch price overrides are deferred to Task #5B.

`schema.prisma` was not modified. RLS migration was not applied. No frontend was
created.

## Tenant Safety

- Every controller is protected with `JwtAuthGuard`.
- Every service receives `tenantId` only from `@CurrentUser()`.
- No DTO accepts `tenantId`.
- Creates set `tenantId` server-side.
- Reads, updates, and deletes are scoped by `tenantId`.
- Related IDs are validated against the same tenant before writes:
  - `ProductVariant.productId`
  - `Barcode.productVariantId`
  - `PriceListItem.priceListId`
  - `PriceListItem.productVariantId`
- Write paths use `PrismaService.transactionForTenant(...)`.

## Pricing Notes

- Sale prices are implemented through `PriceList` and `PriceListItem.unitPrice`.
- `unitPrice` and `minQuantity` are accepted as decimal strings and converted to
  `Prisma.Decimal`.
- `PriceHistory` is appended when a price list item is created or when its unit
  price changes.
- Purchase price is not implemented as a catalog field because the schema does
  not define direct purchase-price columns on `Product` or `ProductVariant`.
  Purchase cost belongs to later purchasing/inventory flows.

## Behavior

- Product variants soft-delete through `deletedAt`.
- Setting a variant as default unsets other default variants for the same
  product.
- Barcode delete is hard delete because the schema has no `deletedAt`.
- Setting a barcode as primary unsets other primary barcodes for the same
  variant.
- Price lists soft-delete through `deletedAt`.
- Setting a price list as default unsets other active default price lists for
  the tenant.
- Price list item delete is hard delete because the schema has no `deletedAt`.
- Price history is read-only through the API.

## Endpoints

All endpoints require a bearer JWT.

### Product Variants

- `POST /product-variants`
- `GET /product-variants`
- `GET /product-variants/:id`
- `PATCH /product-variants/:id`
- `DELETE /product-variants/:id`

`GET /product-variants` supports optional `productId`.

### Barcodes

- `POST /barcodes`
- `GET /barcodes`
- `GET /barcodes/:id`
- `PATCH /barcodes/:id`
- `DELETE /barcodes/:id`

`GET /barcodes` supports optional `productVariantId` and `value`.

### Price Lists

- `POST /price-lists`
- `GET /price-lists`
- `GET /price-lists/:id`
- `PATCH /price-lists/:id`
- `DELETE /price-lists/:id`

### Price List Items

- `POST /price-lists/:priceListId/items`
- `GET /price-lists/:priceListId/items`
- `GET /price-list-items/:id`
- `PATCH /price-list-items/:id`
- `DELETE /price-list-items/:id`

### Price History

- `GET /price-history`
- `GET /price-history/:id`

`GET /price-history` supports optional `productVariantId` and `priceListId`.

## Files Added Or Updated

- `src/app.module.ts`
- `src/common/decimal.util.ts`
- `src/product-variants/*`
- `src/barcodes/*`
- `src/price-lists/*`
- `src/price-list-items/*`
- `src/price-history/*`
- `docs/TASK5_EXECUTION_REPORT.md`

## Verification Results

Executed from `backend`:

| Command | Result |
|---|---|
| `npx prisma validate` | Passed |
| `npx prisma generate` | Passed |
| `npm run build` | Passed |

## Pending Items

- Branch price overrides are deferred to Task #5B.
- Customer-specific pricing is not implemented yet.
- RLS remains documentation-only and unapplied.
