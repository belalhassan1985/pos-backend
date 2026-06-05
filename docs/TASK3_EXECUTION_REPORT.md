# Task #3 Execution Report

## Scope

Implemented Auth + Tenant Bootstrap for the backend only.

- Tenant/company bootstrap flow
- Initial owner/admin user creation
- Login using tenant slug + email/password
- JWT payload with `tenantId`, `userId`, `role`, and `email`
- `JwtStrategy`
- `JwtAuthGuard`
- `CurrentUser` decorator
- DTO validation
- Minimal Nest `AppModule` and `main.ts`
- Prepared request-level tenant context interceptor

`schema.prisma` was not modified. RLS migration was not applied. No frontend was
created.

## Files Added Or Updated

- `src/main.ts`
- `src/app.module.ts`
- `src/auth/auth.module.ts`
- `src/auth/auth.controller.ts`
- `src/auth/auth.service.ts`
- `src/auth/jwt.strategy.ts`
- `src/auth/jwt-auth.guard.ts`
- `src/auth/current-user.decorator.ts`
- `src/auth/dto/login.dto.ts`
- `src/auth/types/auth.types.ts`
- `src/tenant-bootstrap/tenant-bootstrap.module.ts`
- `src/tenant-bootstrap/tenant-bootstrap.controller.ts`
- `src/tenant-bootstrap/tenant-bootstrap.service.ts`
- `src/tenant-bootstrap/dto/bootstrap-tenant.dto.ts`
- `src/tenant-context/tenant-context.interceptor.ts`
- `src/tenant-context/tenant-context.module.ts`
- `package.json`
- `package-lock.json`
- `.env.example`

## Endpoints

### `POST /tenant-bootstrap`

Creates a tenant/company, tenant settings, an `Owner` role, an initial admin
user, and a `UserRole` link in one transaction.

Request:

```json
{
  "companyName": "Demo Company",
  "tenantSlug": "demo-company",
  "adminEmail": "owner@example.com",
  "adminFullName": "Demo Owner",
  "adminPassword": "change-me-strong",
  "setupKey": "optional-after-first-bootstrap"
}
```

Safety rule:

- Allowed without `setupKey` only when there are zero tenants and zero owner
  assignments.
- After that, `SETUP_KEY` must exist in the environment and the request must
  provide a matching `setupKey`.

### `POST /auth/login`

Logs in using tenant slug + email/password. The client never supplies
`tenantId`; the backend derives it from the tenant slug.

Request:

```json
{
  "tenantSlug": "demo-company",
  "email": "owner@example.com",
  "password": "change-me-strong"
}
```

Response includes:

```json
{
  "accessToken": "...",
  "user": {
    "tenantId": "...",
    "userId": "...",
    "role": "Owner",
    "email": "owner@example.com"
  }
}
```

### `GET /auth/me`

Protected with `JwtAuthGuard`. Returns the authenticated JWT user context from
`@CurrentUser()`.

## Tenant Context

`TenantContextInterceptor` is prepared as an opt-in bridge. It reads the
authenticated request user and seeds `TenantContextService` with `tenantId` and
`userId`. It is not registered globally yet, so protected business APIs can wire
it deliberately once those APIs exist.

## Environment

New runtime variables documented in `.env.example`:

- `JWT_ACCESS_SECRET` - required for login and JWT validation.
- `JWT_ACCESS_EXPIRES_IN` - optional, defaults to `15m`.
- `SETUP_KEY` - required after initial bootstrap.
- `PORT` - optional, defaults to `3000`.

## Verification Results

Executed from `backend`:

| Command | Result |
|---|---|
| `npm install` | Passed |
| `npx prisma validate` | Passed |
| `npx prisma generate` | Passed |
| `npm run build` | Passed |

## Risks And Pending Items

- `JWT_ACCESS_SECRET` must be set before starting the app or using auth flows.
- Refresh-token rotation is not implemented in Task #3 even though the schema
  has `RefreshToken`; this task only issues access tokens.
- Login attempts are recorded only after a tenant slug resolves, because
  `LoginAttempt.tenantId` is required by the schema.
- Request-level tenant context is prepared but not globally forced yet.
- RLS remains documentation-only and unapplied.

## Task #3A Runtime Bootstrap Fix

Added runnable NestJS scripts while keeping existing Prisma and build scripts:

```json
{
  "start": "node dist/main.js",
  "start:dev": "nest start --watch"
}
```

Confirmed runtime dependencies are present:

- `@nestjs/common`
- `@nestjs/core`
- `@nestjs/platform-express`
- `reflect-metadata`
- `rxjs`

Added `@nestjs/cli` as a dev dependency for `npm run start:dev`.

`src/main.ts` already imports `reflect-metadata`, creates the Nest app with
`NestFactory`, registers the global validation pipe, and listens on
`process.env.PORT ?? 3000`.

Verification from `backend`:

| Command | Result |
|---|---|
| `npm install` | Passed |
| `npm run build` | Passed |
| `npm run start:dev` | Passed: compilation succeeded and Nest reported `Nest application successfully started` |

Runtime URL:

```text
http://localhost:3000
```

Mapped routes at startup:

- `POST /tenant-bootstrap`
- `POST /auth/login`
- `GET /auth/me`

No `schema.prisma` changes were made. RLS was not applied.
