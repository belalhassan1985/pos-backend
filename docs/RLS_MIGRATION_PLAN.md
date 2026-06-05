# RLS Raw SQL Migration Plan

Status: plan only. Do not apply until reviewed.

## Goal

Add PostgreSQL row-level security as a database backstop for tenant-owned
tables, aligned with the app session GUC set by `PrismaService`:

```sql
SELECT set_config('app.tenant_id', '<tenant uuid>', true);
```

## Scope

- Enable RLS first on tenant-owned tables in `app`, `audit`, and `reporting`.
- Leave `platform` tables out of the first RLS pass unless a table is explicitly
  tenant-facing. Platform/operator access needs a separate policy decision.
- Do not change `schema.prisma`; this is a raw SQL companion migration.

## Policy Shape

For each tenant-owned table:

```sql
ALTER TABLE app.example ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.example FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON app.example
USING (tenant_id = current_setting('app.tenant_id', true)::uuid)
WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid);
```

Use `current_setting(..., true)` so missing context fails closed instead of
raising a noisy configuration error. The comparison evaluates to false when the
GUC is absent.

## Migration Generation Steps

1. Generate a table list from PostgreSQL metadata after the Prisma init
   migration:

   ```sql
   SELECT table_schema, table_name
   FROM information_schema.columns
   WHERE column_name = 'tenant_id'
     AND table_schema IN ('app', 'audit', 'reporting')
   ORDER BY table_schema, table_name;
   ```

2. Create one idempotent SQL block that loops through the result and enables
   RLS plus the `tenant_isolation` policy.

3. Run the SQL against a disposable database first and verify:
   - Queries without `app.tenant_id` return no tenant rows.
   - Queries with tenant A cannot read tenant B rows.
   - Inserts/updates with a mismatched `tenant_id` fail.

4. Add automated integration tests before applying to shared environments.

## Draft SQL

```sql
DO $$
DECLARE
  table_record record;
BEGIN
  FOR table_record IN
    SELECT c.table_schema, c.table_name
    FROM information_schema.columns c
    WHERE c.column_name = 'tenant_id'
      AND c.table_schema IN ('app', 'audit', 'reporting')
    ORDER BY c.table_schema, c.table_name
  LOOP
    EXECUTE format(
      'ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY',
      table_record.table_schema,
      table_record.table_name
    );

    EXECUTE format(
      'ALTER TABLE %I.%I FORCE ROW LEVEL SECURITY',
      table_record.table_schema,
      table_record.table_name
    );

    EXECUTE format(
      'DROP POLICY IF EXISTS tenant_isolation ON %I.%I',
      table_record.table_schema,
      table_record.table_name
    );

    EXECUTE format(
      'CREATE POLICY tenant_isolation ON %I.%I USING (tenant_id = current_setting(''app.tenant_id'', true)::uuid) WITH CHECK (tenant_id = current_setting(''app.tenant_id'', true)::uuid)',
      table_record.table_schema,
      table_record.table_name
    );
  END LOOP;
END $$;
```

## Stop Point

Do not create or apply this migration yet. The next step is review plus a test
database pass after the backend restructure and Prisma client generation are
confirmed.
