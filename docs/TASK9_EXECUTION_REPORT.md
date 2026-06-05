# Task #9 Execution Report

## Scope

Implemented protected Cash Register + Shift Management APIs for:

- Registers
- Shift opening
- Shift closing
- Cash movements
- Cash in
- Cash out
- Shift summary
- End-of-day foundation summary

`schema.prisma` was not modified. RLS migration was not applied. No frontend was
created.

## Tenant Safety

- Every controller is protected with `JwtAuthGuard`.
- Every service receives `tenantId` only from `@CurrentUser()`.
- No DTO accepts `tenantId`.
- Branch, register, shift, POS device, and user references are validated in the
  tenant scope.
- Write paths use `PrismaService.transactionForTenant(...)`.

## Register Behavior

Registers are created and updated within a tenant and branch.

Registers are not hard deleted. `PATCH /registers/:id/deactivate` sets
`isActive=false`, preserving references from shifts and sales.

## Shift Workflow

Opening a shift creates the following records atomically:

- `Shift(status=Open)`
- `CashMovement(movementType=OpeningFloat)`
- `DrawerCount(kind=Opening)`

The schema documents a raw SQL partial index for one open shift per register,
but no Prisma-level constraint exists. Task #9 enforces one open shift per
register at the application layer before creating a new open shift.

Closing a shift creates a closing drawer count and updates the shift with:

- `status=Closed`
- `closedById`
- `closedAt`
- `expectedCash`
- `countedCash`
- `variance`
- incremented `rowVersion`

## Cash Movement Behavior

Cash in/out endpoints create `CashMovement` rows only. They do not directly
edit shift totals.

POS sales from Task #8 remain compatible because they already create
`CashMovement(movementType=CashSale)` linked to the shift and sale.

## Closing Calculation

Closing totals are calculated server-side from `CashMovement` records:

```text
opening cash = sum OpeningFloat
cash sales = sum CashSale
cash in = sum CashIn
cash out = sum CashOut + Payout + Drop
cash refunds = sum CashRefund
expected cash = opening cash + cash sales + cash in - cash out - cash refunds
variance = counted cash - expected cash
```

The client only provides `countedCash`; cash totals are never trusted from
client input.

## End-Of-Day Summary Behavior

`GET /shifts/end-of-day` is read-only and summarizes shifts opened for a branch
on the requested date.

It returns:

- branch
- business date
- shift count
- aggregate cash totals
- per-shift summaries

No accounting journal, drawer settlement, or lock/finalization is performed in
this task.

## Endpoints

All endpoints require a bearer JWT.

### Registers

- `POST /registers`
- `GET /registers`
- `GET /registers/:id`
- `PATCH /registers/:id`
- `PATCH /registers/:id/deactivate`

### Shifts

- `POST /shifts/open`
- `GET /shifts`
- `GET /shifts/:id`
- `GET /shifts/open/by-register/:registerId`
- `POST /shifts/:id/cash-in`
- `POST /shifts/:id/cash-out`
- `POST /shifts/:id/close`
- `GET /shifts/:id/summary`
- `GET /shifts/end-of-day`

## Files Added Or Updated

- `src/app.module.ts`
- `src/cash-register/*`
- `docs/TASK9_EXECUTION_REPORT.md`

## Verification Results

Executed from `backend`:

| Command | Result |
|---|---|
| `npx prisma validate` | Passed |
| `npx prisma generate` | Passed |
| `npm run build` | Passed |

## Pending Items

- RLS remains documentation-only and unapplied.
- One-open-shift enforcement is application-level only until the documented raw
  SQL partial index is applied in a later database-hardening task.
- Cash movement append-only database permissions are not applied yet.
- End-of-day is a read-only foundation summary, not an accounting close.
- Offline/device shift workflows are not implemented beyond optional
  `posDeviceId` validation.
