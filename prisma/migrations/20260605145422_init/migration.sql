-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "app";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "audit";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "platform";

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "reporting";

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "citext";

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- CreateEnum
CREATE TYPE "platform"."tenant_status" AS ENUM ('Provisional', 'Active', 'Suspended', 'Closed');

-- CreateEnum
CREATE TYPE "platform"."subscription_status" AS ENUM ('Trial', 'Active', 'PastDue', 'Grace', 'Suspended', 'Expired', 'Cancelled');

-- CreateEnum
CREATE TYPE "platform"."billing_interval" AS ENUM ('Monthly', 'Yearly');

-- CreateEnum
CREATE TYPE "platform"."billing_invoice_status" AS ENUM ('Draft', 'Open', 'Paid', 'Void', 'Uncollectible');

-- CreateEnum
CREATE TYPE "app"."record_source" AS ENUM ('Online', 'Offline', 'Sync', 'System', 'Platform');

-- CreateEnum
CREATE TYPE "app"."product_status" AS ENUM ('Active', 'Inactive', 'Discontinued');

-- CreateEnum
CREATE TYPE "app"."batch_policy" AS ENUM ('None', 'Batch', 'BatchExpiry', 'Serial');

-- CreateEnum
CREATE TYPE "app"."barcode_type" AS ENUM ('Ean', 'Upc', 'Internal', 'Scale');

-- CreateEnum
CREATE TYPE "app"."price_tier" AS ENUM ('Retail', 'SemiWholesale', 'Wholesale');

-- CreateEnum
CREATE TYPE "app"."promotion_type" AS ENUM ('Percentage', 'Fixed', 'BuyXGetY', 'Bundle', 'Category', 'Brand', 'Customer', 'DateBased');

-- CreateEnum
CREATE TYPE "app"."promotion_status" AS ENUM ('Scheduled', 'Active', 'Expired', 'Cancelled');

-- CreateEnum
CREATE TYPE "app"."promotion_scope_type" AS ENUM ('Product', 'Variant', 'Category', 'Brand', 'Customer', 'Segment', 'All');

-- CreateEnum
CREATE TYPE "app"."promotion_reward_type" AS ENUM ('Percent', 'Fixed', 'FreeItem', 'BundlePrice');

-- CreateEnum
CREATE TYPE "app"."stacking_policy" AS ENUM ('Exclusive', 'Combinable');

-- CreateEnum
CREATE TYPE "app"."location_kind" AS ENUM ('Branch', 'Warehouse');

-- CreateEnum
CREATE TYPE "app"."movement_type" AS ENUM ('Opening', 'Receipt', 'Sale', 'Return', 'TransferOut', 'TransferIn', 'Adjustment', 'Damage', 'Loss', 'CountCorrection');

-- CreateEnum
CREATE TYPE "app"."transfer_status" AS ENUM ('Draft', 'InTransit', 'Received', 'Closed', 'Cancelled');

-- CreateEnum
CREATE TYPE "app"."stock_count_status" AS ENUM ('Started', 'Counting', 'Variance', 'Posted');

-- CreateEnum
CREATE TYPE "app"."sale_status" AS ENUM ('Draft', 'Parked', 'Finalized', 'PartiallyReturned', 'Returned', 'Void');

-- CreateEnum
CREATE TYPE "app"."payment_method" AS ENUM ('Cash', 'Card', 'Credit', 'MixedComponent', 'Other');

-- CreateEnum
CREATE TYPE "app"."discount_source" AS ENUM ('Promotion', 'Manual');

-- CreateEnum
CREATE TYPE "app"."purchase_order_status" AS ENUM ('Draft', 'Placed', 'PartiallyReceived', 'Received', 'Closed', 'Cancelled');

-- CreateEnum
CREATE TYPE "app"."supplier_invoice_status" AS ENUM ('Recorded', 'PartiallyPaid', 'Paid');

-- CreateEnum
CREATE TYPE "app"."ledger_entry_type" AS ENUM ('Charge', 'Payment', 'Adjustment', 'CreditSale', 'Refund');

-- CreateEnum
CREATE TYPE "app"."shift_status" AS ENUM ('Open', 'Closing', 'Closed');

-- CreateEnum
CREATE TYPE "app"."cash_movement_type" AS ENUM ('OpeningFloat', 'CashSale', 'CashRefund', 'CashIn', 'CashOut', 'Payout', 'Drop');

-- CreateEnum
CREATE TYPE "app"."drawer_count_kind" AS ENUM ('Opening', 'Closing');

-- CreateEnum
CREATE TYPE "app"."device_status" AS ENUM ('Pending', 'Active', 'Suspended', 'Retired');

-- CreateEnum
CREATE TYPE "app"."offline_batch_status" AS ENUM ('Open', 'Submitting', 'Completed', 'Failed');

-- CreateEnum
CREATE TYPE "app"."offline_invoice_status" AS ENUM ('Captured', 'Submitted', 'Accepted', 'AcceptedWithConflict', 'Rejected');

-- CreateEnum
CREATE TYPE "app"."sync_item_status" AS ENUM ('OfflinePending', 'Syncing', 'Synced', 'Conflict', 'FailedRetryable', 'FailedEscalated');

-- CreateEnum
CREATE TYPE "app"."sync_op_type" AS ENUM ('ShiftOpen', 'Sale', 'CashMovement', 'CreditMovement', 'ShiftClose');

-- CreateEnum
CREATE TYPE "app"."conflict_type" AS ENUM ('PriceVariance', 'Oversell', 'OverLimit', 'InactiveProduct', 'Duplicate', 'ShiftMismatch');

-- CreateEnum
CREATE TYPE "app"."sync_exception_status" AS ENUM ('Open', 'InReview', 'Resolved', 'Dismissed');

-- CreateEnum
CREATE TYPE "app"."expense_status" AS ENUM ('Recorded', 'Approved', 'Rejected');

-- CreateEnum
CREATE TYPE "app"."notification_alert_type" AS ENUM ('LowStock', 'Expiry', 'Subscription', 'CashVariance', 'CreditLimit', 'SyncFailure');

-- CreateEnum
CREATE TYPE "app"."notification_severity" AS ENUM ('Info', 'Warning', 'Critical');

-- CreateEnum
CREATE TYPE "app"."notification_channel" AS ENUM ('InApp', 'Email', 'Sms', 'Push');

-- CreateEnum
CREATE TYPE "app"."notification_delivery_status" AS ENUM ('Pending', 'Sent', 'Failed');

-- CreateEnum
CREATE TYPE "app"."document_type" AS ENUM ('ProductImage', 'PurchaseDoc', 'ExpenseReceipt', 'CustomerDoc', 'SupplierDoc', 'ReturnDoc', 'AdjustmentEvidence', 'DamageEvidence', 'AuditEvidence', 'Other');

-- CreateEnum
CREATE TYPE "app"."account_type" AS ENUM ('Asset', 'Liability', 'Equity', 'Income', 'Expense');

-- CreateEnum
CREATE TYPE "app"."journal_source_type" AS ENUM ('Sale', 'Purchase', 'Expense', 'Payment', 'InventoryMovement', 'Manual');

-- CreateEnum
CREATE TYPE "app"."journal_entry_status" AS ENUM ('Draft', 'Posted');

-- CreateEnum
CREATE TYPE "platform"."tax_mode" AS ENUM ('Inclusive', 'Exclusive');

-- CreateEnum
CREATE TYPE "audit"."audit_actor_type" AS ENUM ('User', 'Device', 'System', 'PlatformSupport');

-- CreateEnum
CREATE TYPE "audit"."audit_action" AS ENUM ('Create', 'Update', 'Delete', 'Void', 'Refund', 'Adjust', 'PriceChange', 'RoleChange', 'Login', 'Impersonate', 'Activate', 'Retire', 'Other');

-- CreateTable
CREATE TABLE "platform"."tenant" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "status" "platform"."tenant_status" NOT NULL DEFAULT 'Provisional',
    "data_region" TEXT,
    "dedicated_db" BOOLEAN NOT NULL DEFAULT false,
    "datasource_key" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),

    CONSTRAINT "tenant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform"."tenant_settings" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "tax_mode" "platform"."tax_mode" NOT NULL DEFAULT 'Exclusive',
    "allows_negative_stock" BOOLEAN NOT NULL DEFAULT false,
    "enforce_expiry" BOOLEAN NOT NULL DEFAULT false,
    "default_batch_tracking" BOOLEAN NOT NULL DEFAULT false,
    "fiscal_year_start" DATE,
    "base_currency" CHAR(3) NOT NULL DEFAULT 'IQD',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),

    CONSTRAINT "tenant_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform"."feature_flag_set" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "flags" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),

    CONSTRAINT "feature_flag_set_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform"."plan" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "price" DECIMAL(18,4) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "billing_interval" "platform"."billing_interval" NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),

    CONSTRAINT "plan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform"."plan_feature" (
    "id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "feature_key" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "plan_feature_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform"."plan_limit" (
    "id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "limit_key" TEXT NOT NULL,
    "limit_value" BIGINT NOT NULL,

    CONSTRAINT "plan_limit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform"."subscription" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "status" "platform"."subscription_status" NOT NULL DEFAULT 'Trial',
    "trial_ends_at" TIMESTAMPTZ(6),
    "current_period_start" TIMESTAMPTZ(6),
    "current_period_end" TIMESTAMPTZ(6),
    "grace_ends_at" TIMESTAMPTZ(6),
    "cancel_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),

    CONSTRAINT "subscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform"."billing_invoice" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "subscription_id" UUID,
    "number" TEXT NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "status" "platform"."billing_invoice_status" NOT NULL DEFAULT 'Draft',
    "issued_at" TIMESTAMPTZ(6),
    "due_at" TIMESTAMPTZ(6),
    "paid_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "billing_invoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform"."tenant_payment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "billing_invoice_id" UUID,
    "amount" DECIMAL(18,4) NOT NULL,
    "method" TEXT NOT NULL,
    "processor_ref" TEXT,
    "status" TEXT NOT NULL,
    "paid_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tenant_payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform"."usage_metering" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "metric_key" TEXT NOT NULL,
    "period_start" TIMESTAMPTZ(6) NOT NULL,
    "period_end" TIMESTAMPTZ(6) NOT NULL,
    "value" BIGINT NOT NULL DEFAULT 0,

    CONSTRAINT "usage_metering_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."app_user" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "email" CITEXT NOT NULL,
    "username" TEXT,
    "full_name" TEXT,
    "password_hash" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "mfa_enabled" BOOLEAN NOT NULL DEFAULT false,
    "last_login_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "app_user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."role" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "is_system" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),

    CONSTRAINT "role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."permission" (
    "id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."role_permission" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "permission_id" UUID NOT NULL,

    CONSTRAINT "role_permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."user_role" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "role_id" UUID NOT NULL,
    "branch_id" UUID,

    CONSTRAINT "user_role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."refresh_token" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "family_id" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,
    "revoked_at" TIMESTAMPTZ(6),
    "replaced_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_token_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit"."login_attempt" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "email" CITEXT NOT NULL,
    "ip" INET,
    "success" BOOLEAN NOT NULL,
    "attempted_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "login_attempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."branch" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" JSONB,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "locale_settings_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "branch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."warehouse" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "branch_id" UUID,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "warehouse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."location" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "kind" "app"."location_kind" NOT NULL,
    "branch_id" UUID,
    "warehouse_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "location_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."category" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "parent_id" UUID,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."brand" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "brand_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."unit" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "is_decimal" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "unit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."unit_conversion" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "from_unit_id" UUID NOT NULL,
    "to_unit_id" UUID NOT NULL,
    "factor" DECIMAL(18,6) NOT NULL,

    CONSTRAINT "unit_conversion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."tax_class" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tax_class_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."tax_rate" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "tax_class_id" UUID NOT NULL,
    "rate" DECIMAL(7,4) NOT NULL,
    "effective_from" DATE NOT NULL,
    "effective_to" DATE,

    CONSTRAINT "tax_rate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."product" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "sku" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "status" "app"."product_status" NOT NULL DEFAULT 'Active',
    "batch_policy" "app"."batch_policy" NOT NULL DEFAULT 'None',
    "is_weighted" BOOLEAN NOT NULL DEFAULT false,
    "category_id" UUID NOT NULL,
    "brand_id" UUID,
    "tax_class_id" UUID NOT NULL,
    "unit_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."product_variant" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "variant_sku" TEXT NOT NULL,
    "name" TEXT,
    "attributes" JSONB,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "product_variant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."product_image" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "url" TEXT NOT NULL,
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_image_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."barcode" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "value" TEXT NOT NULL,
    "type" "app"."barcode_type" NOT NULL DEFAULT 'Ean',
    "is_primary" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "barcode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."barcode_sequence" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "prefix" TEXT NOT NULL,
    "next_value" BIGINT NOT NULL DEFAULT 1,

    CONSTRAINT "barcode_sequence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."scale_barcode_profile" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "prefix" TEXT NOT NULL,
    "total_length" INTEGER NOT NULL,
    "field_map" JSONB NOT NULL,
    "decimals" INTEGER NOT NULL DEFAULT 2,
    "check_digit_rule" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "scale_barcode_profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."price_list" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "tier" "app"."price_tier" NOT NULL DEFAULT 'Retail',
    "currency" CHAR(3) NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "effective_from" TIMESTAMPTZ(6),
    "effective_to" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "price_list_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."price_list_item" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "price_list_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "unit_price" DECIMAL(18,4) NOT NULL,
    "min_quantity" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "effective_from" TIMESTAMPTZ(6),
    "effective_to" TIMESTAMPTZ(6),

    CONSTRAINT "price_list_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."price_list_branch" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "price_list_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,

    CONSTRAINT "price_list_branch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."branch_price_override" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "unit_price" DECIMAL(18,4) NOT NULL,
    "effective_from" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "effective_to" TIMESTAMPTZ(6),

    CONSTRAINT "branch_price_override_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."customer_price_assignment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "price_list_id" UUID,
    "product_variant_id" UUID,
    "unit_price" DECIMAL(18,4),

    CONSTRAINT "customer_price_assignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."price_history" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "price_list_id" UUID,
    "old_price" DECIMAL(18,4),
    "new_price" DECIMAL(18,4) NOT NULL,
    "reason" TEXT,
    "changed_by" UUID,
    "changed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "price_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."promotion" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "promo_type" "app"."promotion_type" NOT NULL,
    "status" "app"."promotion_status" NOT NULL DEFAULT 'Scheduled',
    "effective_from" TIMESTAMPTZ(6) NOT NULL,
    "effective_to" TIMESTAMPTZ(6) NOT NULL,
    "stacking" "app"."stacking_policy" NOT NULL DEFAULT 'Exclusive',
    "priority" INTEGER NOT NULL DEFAULT 0,
    "max_uses" BIGINT,
    "max_uses_per_customer" BIGINT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "promotion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."promotion_scope" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "promotion_id" UUID NOT NULL,
    "scope_type" "app"."promotion_scope_type" NOT NULL,
    "target_id" UUID,

    CONSTRAINT "promotion_scope_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."promotion_condition" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "promotion_id" UUID NOT NULL,
    "condition" JSONB NOT NULL,

    CONSTRAINT "promotion_condition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."promotion_reward" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "promotion_id" UUID NOT NULL,
    "reward_type" "app"."promotion_reward_type" NOT NULL,
    "value" DECIMAL(18,4),
    "reward" JSONB,

    CONSTRAINT "promotion_reward_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."promotion_usage" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "promotion_id" UUID NOT NULL,
    "sale_id" UUID NOT NULL,
    "customer_id" UUID,
    "discount_amount" DECIMAL(18,4) NOT NULL,
    "used_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "promotion_usage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."stock_item" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "location_id" UUID NOT NULL,
    "quantity_on_hand" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "quantity_reserved" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "average_cost" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "reorder_level" DECIMAL(18,3),
    "reorder_qty" DECIMAL(18,3),
    "row_version" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMPTZ(6),

    CONSTRAINT "stock_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."batch" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "batch_number" TEXT NOT NULL,
    "expiry_date" DATE,
    "received_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "batch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."batch_stock" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "stock_item_id" UUID NOT NULL,
    "batch_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "quantity" DECIMAL(18,3) NOT NULL DEFAULT 0,

    CONSTRAINT "batch_stock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."stock_movement" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "location_id" UUID NOT NULL,
    "batch_id" UUID,
    "movement_type" "app"."movement_type" NOT NULL,
    "quantity_delta" DECIMAL(18,3) NOT NULL,
    "unit_cost" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "source_type" TEXT NOT NULL,
    "source_id" UUID NOT NULL,
    "occurred_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "business_date" DATE NOT NULL,
    "created_offline" BOOLEAN NOT NULL DEFAULT false,
    "source" "app"."record_source" NOT NULL DEFAULT 'Online',

    CONSTRAINT "stock_movement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."stock_transfer" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "from_location_id" UUID NOT NULL,
    "to_location_id" UUID NOT NULL,
    "status" "app"."transfer_status" NOT NULL DEFAULT 'Draft',
    "shipped_at" TIMESTAMPTZ(6),
    "received_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,

    CONSTRAINT "stock_transfer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."stock_transfer_line" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "transfer_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "batch_id" UUID,
    "quantity" DECIMAL(18,3) NOT NULL,
    "quantity_received" DECIMAL(18,3) NOT NULL DEFAULT 0,

    CONSTRAINT "stock_transfer_line_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."stock_count" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "location_id" UUID NOT NULL,
    "status" "app"."stock_count_status" NOT NULL DEFAULT 'Started',
    "snapshot_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,

    CONSTRAINT "stock_count_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."stock_count_line" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "stock_count_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "system_qty" DECIMAL(18,3) NOT NULL,
    "counted_qty" DECIMAL(18,3) NOT NULL,
    "variance" DECIMAL(18,3) NOT NULL DEFAULT 0,

    CONSTRAINT "stock_count_line_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."stock_adjustment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "location_id" UUID NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'posted',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,

    CONSTRAINT "stock_adjustment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."stock_adjustment_line" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "adjustment_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "batch_id" UUID,
    "quantity_delta" DECIMAL(18,3) NOT NULL,

    CONSTRAINT "stock_adjustment_line_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."sale" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "offline_reference" TEXT,
    "status" "app"."sale_status" NOT NULL DEFAULT 'Finalized',
    "branch_id" UUID NOT NULL,
    "shift_id" UUID NOT NULL,
    "register_id" UUID,
    "cashier_id" UUID NOT NULL,
    "customer_id" UUID,
    "pos_device_id" UUID,
    "subtotal" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "discount_total" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "tax_total" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "grand_total" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "paid_total" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "change_due" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "cost_total" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "currency" CHAR(3) NOT NULL,
    "business_date" DATE NOT NULL,
    "original_offline_at" TIMESTAMPTZ(6),
    "synced_at" TIMESTAMPTZ(6),
    "created_offline" BOOLEAN NOT NULL DEFAULT false,
    "source" "app"."record_source" NOT NULL DEFAULT 'Online',
    "row_version" INTEGER NOT NULL DEFAULT 0,
    "correlation_id" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."sale_line" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "sale_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "unit_id" UUID NOT NULL,
    "batch_id" UUID,
    "tax_class_id" UUID NOT NULL,
    "promotion_id" UUID,
    "quantity" DECIMAL(18,3) NOT NULL,
    "unit_price" DECIMAL(18,4) NOT NULL,
    "line_discount" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "tax_rate" DECIMAL(7,4) NOT NULL DEFAULT 0,
    "tax_amount" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "line_total" DECIMAL(18,4) NOT NULL,
    "unit_cost_at_sale" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "price_source" TEXT,
    "is_weighted" BOOLEAN NOT NULL DEFAULT false,
    "parsed_weight" DECIMAL(18,3),
    "business_date" DATE NOT NULL,

    CONSTRAINT "sale_line_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."sale_payment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "sale_id" UUID NOT NULL,
    "method" "app"."payment_method" NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "tendered" DECIMAL(18,4),
    "change" DECIMAL(18,4),
    "card_ref" TEXT,
    "external_authorized" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "sale_payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."sale_applied_discount" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "sale_id" UUID,
    "sale_line_id" UUID,
    "type" TEXT NOT NULL,
    "source" "app"."discount_source" NOT NULL DEFAULT 'Manual',
    "amount" DECIMAL(18,4) NOT NULL,
    "promotion_id" UUID,

    CONSTRAINT "sale_applied_discount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."sale_tax" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "sale_id" UUID NOT NULL,
    "tax_class_id" UUID NOT NULL,
    "rate" DECIMAL(7,4) NOT NULL,
    "base" DECIMAL(18,4) NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,

    CONSTRAINT "sale_tax_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."credit_note" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "original_sale_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "shift_id" UUID,
    "cashier_id" UUID NOT NULL,
    "reason" TEXT,
    "refund_method" TEXT,
    "refund_total" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "restock" BOOLEAN NOT NULL DEFAULT true,
    "business_date" DATE NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "credit_note_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."credit_note_line" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "credit_note_id" UUID NOT NULL,
    "sale_line_id" UUID NOT NULL,
    "quantity" DECIMAL(18,3) NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "restock_location_id" UUID,

    CONSTRAINT "credit_note_line_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."parked_sale" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "register_id" UUID,
    "cashier_id" UUID NOT NULL,
    "cart_payload" JSONB NOT NULL,
    "parked_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "parked_sale_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."purchase_order" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "supplier_id" UUID NOT NULL,
    "location_id" UUID NOT NULL,
    "status" "app"."purchase_order_status" NOT NULL DEFAULT 'Draft',
    "expected_at" TIMESTAMPTZ(6),
    "subtotal" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "tax_total" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "total" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,

    CONSTRAINT "purchase_order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."purchase_order_line" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "purchase_order_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "unit_id" UUID NOT NULL,
    "qty_ordered" DECIMAL(18,3) NOT NULL,
    "qty_received" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "unit_cost" DECIMAL(18,4) NOT NULL,
    "line_total" DECIMAL(18,4) NOT NULL,

    CONSTRAINT "purchase_order_line_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."goods_receipt" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "purchase_order_id" UUID,
    "location_id" UUID NOT NULL,
    "supplier_id" UUID NOT NULL,
    "received_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,

    CONSTRAINT "goods_receipt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."goods_receipt_line" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "goods_receipt_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "qty_received" DECIMAL(18,3) NOT NULL,
    "unit_cost" DECIMAL(18,4) NOT NULL,
    "batch_number" TEXT,
    "expiry_date" DATE,

    CONSTRAINT "goods_receipt_line_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."supplier_invoice" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "supplier_id" UUID NOT NULL,
    "purchase_order_id" UUID,
    "amount" DECIMAL(18,4) NOT NULL,
    "status" "app"."supplier_invoice_status" NOT NULL DEFAULT 'Recorded',
    "due_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "supplier_invoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."supplier_invoice_line" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "supplier_invoice_id" UUID NOT NULL,
    "product_variant_id" UUID,
    "description" TEXT,
    "amount" DECIMAL(18,4) NOT NULL,

    CONSTRAINT "supplier_invoice_line_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."supplier_payment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "supplier_id" UUID NOT NULL,
    "supplier_invoice_id" UUID,
    "amount" DECIMAL(18,4) NOT NULL,
    "method" TEXT NOT NULL,
    "paid_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "supplier_payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."purchase_return" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "supplier_id" UUID NOT NULL,
    "goods_receipt_id" UUID,
    "reason" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "purchase_return_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."purchase_return_line" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "purchase_return_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "batch_id" UUID,
    "quantity" DECIMAL(18,3) NOT NULL,
    "unit_cost" DECIMAL(18,4) NOT NULL,

    CONSTRAINT "purchase_return_line_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."customer" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contact" JSONB,
    "credit_limit" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "credit_terms" TEXT,
    "price_list_id" UUID,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "customer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."customer_ledger_entry" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "entry_type" "app"."ledger_entry_type" NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "balance_after" DECIMAL(18,4) NOT NULL,
    "source_type" TEXT NOT NULL,
    "source_id" UUID NOT NULL,
    "entry_date" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "customer_ledger_entry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."customer_payment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "customer_id" UUID NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "method" TEXT NOT NULL,
    "sale_id" UUID,
    "paid_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "customer_payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."supplier" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contact" JSONB,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6),
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "supplier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."supplier_ledger_entry" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "supplier_id" UUID NOT NULL,
    "entry_type" "app"."ledger_entry_type" NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "balance_after" DECIMAL(18,4) NOT NULL,
    "source_type" TEXT NOT NULL,
    "source_id" UUID NOT NULL,
    "entry_date" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "supplier_ledger_entry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."register" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "register_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."pos_device" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "register_id" UUID,
    "device_uid" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "status" "app"."device_status" NOT NULL DEFAULT 'Pending',
    "last_seen_at" TIMESTAMPTZ(6),
    "current_cache_version" BIGINT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pos_device_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."device_activation" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "pos_device_id" UUID NOT NULL,
    "activated_by" UUID NOT NULL,
    "activation_code" TEXT NOT NULL,
    "activated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "revoked_at" TIMESTAMPTZ(6),

    CONSTRAINT "device_activation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."shift" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "register_id" UUID NOT NULL,
    "pos_device_id" UUID,
    "opened_by" UUID NOT NULL,
    "closed_by" UUID,
    "status" "app"."shift_status" NOT NULL DEFAULT 'Open',
    "opened_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "closed_at" TIMESTAMPTZ(6),
    "opening_float" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "expected_cash" DECIMAL(18,4),
    "counted_cash" DECIMAL(18,4),
    "variance" DECIMAL(18,4),
    "row_version" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "shift_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."cash_movement" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "shift_id" UUID NOT NULL,
    "movement_type" "app"."cash_movement_type" NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "reason" TEXT,
    "sale_id" UUID,
    "occurred_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cash_movement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."drawer_count" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "shift_id" UUID NOT NULL,
    "kind" "app"."drawer_count_kind" NOT NULL,
    "counted_amount" DECIMAL(18,4) NOT NULL,
    "denominations" JSONB,

    CONSTRAINT "drawer_count_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit"."device_audit" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "pos_device_id" UUID NOT NULL,
    "action" TEXT NOT NULL,
    "actor_id" UUID,
    "details" JSONB,
    "at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "device_audit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."catalog_cache_version" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "pos_device_id" UUID NOT NULL,
    "version" BIGINT NOT NULL,
    "catalog_hash" TEXT NOT NULL,
    "refreshed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "catalog_cache_version_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."offline_batch" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "pos_device_id" UUID NOT NULL,
    "shift_id" UUID,
    "device_local_started_at" TIMESTAMPTZ(6) NOT NULL,
    "submitted_at" TIMESTAMPTZ(6),
    "status" "app"."offline_batch_status" NOT NULL DEFAULT 'Open',

    CONSTRAINT "offline_batch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."offline_invoice" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "pos_device_id" UUID NOT NULL,
    "offline_batch_id" UUID NOT NULL,
    "offline_reference" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "catalog_version_at_sale" BIGINT NOT NULL,
    "original_offline_at" TIMESTAMPTZ(6) NOT NULL,
    "status" "app"."offline_invoice_status" NOT NULL DEFAULT 'Captured',
    "resulting_sale_id" UUID,
    "conflict_flags" TEXT[],

    CONSTRAINT "offline_invoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."offline_invoice_line" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "offline_invoice_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "quantity" DECIMAL(18,3) NOT NULL,
    "charged_price" DECIMAL(18,4) NOT NULL,
    "parsed_weight" DECIMAL(18,3),

    CONSTRAINT "offline_invoice_line_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."offline_payment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "offline_invoice_id" UUID NOT NULL,
    "method" "app"."payment_method" NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,

    CONSTRAINT "offline_payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."sync_queue_item" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "pos_device_id" UUID NOT NULL,
    "offline_batch_id" UUID NOT NULL,
    "op_type" "app"."sync_op_type" NOT NULL,
    "idempotency_key" TEXT NOT NULL,
    "payload_ref" UUID NOT NULL,
    "status" "app"."sync_item_status" NOT NULL DEFAULT 'OfflinePending',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "last_error" TEXT,
    "sequence_no" BIGINT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sync_queue_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."sync_exception" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "offline_invoice_id" UUID NOT NULL,
    "conflict_type" "app"."conflict_type" NOT NULL,
    "detected" JSONB NOT NULL,
    "status" "app"."sync_exception_status" NOT NULL DEFAULT 'Open',
    "resolved_by" UUID,
    "resolved_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sync_exception_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit"."sync_log" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "pos_device_id" UUID NOT NULL,
    "op_type" "app"."sync_op_type" NOT NULL,
    "idempotency_key" TEXT NOT NULL,
    "result" TEXT NOT NULL,
    "logged_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sync_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."idempotency_key" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "scope" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "response_ref" TEXT,
    "first_seen_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "idempotency_key_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."expense_category" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "expense_category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."expense" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "expense_category_id" UUID NOT NULL,
    "branch_id" UUID NOT NULL,
    "amount" DECIMAL(18,4) NOT NULL,
    "currency" CHAR(3) NOT NULL,
    "expense_date" DATE NOT NULL,
    "description" TEXT,
    "status" "app"."expense_status" NOT NULL DEFAULT 'Recorded',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" UUID,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "expense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."notification_rule" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "alert_type" "app"."notification_alert_type" NOT NULL,
    "threshold" JSONB,
    "channels" "app"."notification_channel"[],
    "scope" JSONB,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_rule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."notification" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "rule_id" UUID,
    "alert_type" "app"."notification_alert_type" NOT NULL,
    "severity" "app"."notification_severity" NOT NULL DEFAULT 'Info',
    "title" TEXT NOT NULL,
    "body" TEXT,
    "payload" JSONB,
    "source_type" TEXT,
    "source_id" UUID,
    "dedupe_key" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."notification_recipient" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "notification_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "read_at" TIMESTAMPTZ(6),

    CONSTRAINT "notification_recipient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."notification_delivery" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "notification_id" UUID NOT NULL,
    "channel" "app"."notification_channel" NOT NULL,
    "status" "app"."notification_delivery_status" NOT NULL DEFAULT 'Pending',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "last_attempt_at" TIMESTAMPTZ(6),
    "error" TEXT,

    CONSTRAINT "notification_delivery_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."notification_preference" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "user_id" UUID,
    "alert_type" "app"."notification_alert_type" NOT NULL,
    "channel" "app"."notification_channel" NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "notification_preference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit"."audit_log" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "actor_type" "audit"."audit_actor_type" NOT NULL,
    "actor_id" UUID,
    "action" "audit"."audit_action" NOT NULL,
    "target_type" TEXT NOT NULL,
    "target_id" UUID,
    "change_set" JSONB,
    "source" "app"."record_source" NOT NULL DEFAULT 'Online',
    "correlation_id" UUID,
    "at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit"."activity_log" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "user_id" UUID,
    "activity" TEXT NOT NULL,
    "context" JSONB,
    "at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activity_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reporting"."rpt_daily_sales" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "business_date" DATE NOT NULL,
    "branch_id" UUID NOT NULL,
    "gross" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "discount" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "tax" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "net" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "cogs" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "txn_count" INTEGER NOT NULL DEFAULT 0,
    "cash_total" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "card_total" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "credit_total" DECIMAL(18,4) NOT NULL DEFAULT 0,

    CONSTRAINT "rpt_daily_sales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reporting"."rpt_product_sales" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "business_date" DATE NOT NULL,
    "branch_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "qty" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "net" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "cogs" DECIMAL(18,4) NOT NULL DEFAULT 0,

    CONSTRAINT "rpt_product_sales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reporting"."rpt_inventory_valuation" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "snapshot_date" DATE NOT NULL,
    "location_id" UUID NOT NULL,
    "product_variant_id" UUID NOT NULL,
    "quantity_on_hand" DECIMAL(18,3) NOT NULL DEFAULT 0,
    "average_cost" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "value" DECIMAL(18,4) NOT NULL DEFAULT 0,

    CONSTRAINT "rpt_inventory_valuation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reporting"."rpt_cash_summary" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "business_date" DATE NOT NULL,
    "register_id" UUID NOT NULL,
    "shift_id" UUID NOT NULL,
    "expected" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "counted" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "variance" DECIMAL(18,4) NOT NULL DEFAULT 0,

    CONSTRAINT "rpt_cash_summary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reporting"."rpt_customer_balance" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "snapshot_date" DATE NOT NULL,
    "customer_id" UUID NOT NULL,
    "balance" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "overdue" DECIMAL(18,4) NOT NULL DEFAULT 0,

    CONSTRAINT "rpt_customer_balance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reporting"."rpt_supplier_balance" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "snapshot_date" DATE NOT NULL,
    "supplier_id" UUID NOT NULL,
    "balance" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "due" DECIMAL(18,4) NOT NULL DEFAULT 0,

    CONSTRAINT "rpt_supplier_balance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."attachment" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "document_type" "app"."document_type" NOT NULL,
    "file_name" TEXT NOT NULL,
    "mime_type" TEXT NOT NULL,
    "size_bytes" BIGINT NOT NULL,
    "storage_url" TEXT NOT NULL,
    "checksum" TEXT,
    "folder_id" UUID,
    "uploaded_by" UUID,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "attachment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."attachment_link" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "attachment_id" UUID NOT NULL,
    "target_type" TEXT NOT NULL,
    "target_id" UUID NOT NULL,

    CONSTRAINT "attachment_link_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."document_folder" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "parent_id" UUID,
    "path" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deleted_at" TIMESTAMPTZ(6),

    CONSTRAINT "document_folder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."locale_settings" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'ar',
    "direction" TEXT NOT NULL DEFAULT 'rtl',
    "currency" CHAR(3) NOT NULL DEFAULT 'IQD',
    "number_format" JSONB,
    "date_format" TEXT,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "locale_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."document_template" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "template_type" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "content" JSONB NOT NULL,
    "direction" TEXT NOT NULL DEFAULT 'rtl',
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "document_template_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."translation_entry" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "locale" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,

    CONSTRAINT "translation_entry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."outbox_event" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "aggregate_type" TEXT NOT NULL,
    "aggregate_id" UUID NOT NULL,
    "event_type" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "occurred_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "published_at" TIMESTAMPTZ(6),
    "attempts" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "outbox_event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."numbering_sequence" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "scope" TEXT NOT NULL,
    "prefix" TEXT,
    "next_value" BIGINT NOT NULL DEFAULT 1,
    "branch_id" UUID,

    CONSTRAINT "numbering_sequence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."account" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "account_type" "app"."account_type" NOT NULL,
    "parent_id" UUID,
    "is_active" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."journal_entry" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "entry_date" DATE NOT NULL,
    "source_type" "app"."journal_source_type" NOT NULL,
    "source_id" UUID,
    "description" TEXT,
    "status" "app"."journal_entry_status" NOT NULL DEFAULT 'Draft',
    "posted_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "journal_entry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."journal_entry_line" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "journal_entry_id" UUID NOT NULL,
    "account_id" UUID NOT NULL,
    "debit" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "credit" DECIMAL(18,4) NOT NULL DEFAULT 0,
    "memo" TEXT,

    CONSTRAINT "journal_entry_line_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "app"."accounting_mapping" (
    "id" UUID NOT NULL,
    "tenant_id" UUID NOT NULL,
    "mapping_key" TEXT NOT NULL,
    "account_id" UUID NOT NULL,

    CONSTRAINT "accounting_mapping_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tenant_slug_key" ON "platform"."tenant"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "tenant_settings_tenant_id_key" ON "platform"."tenant_settings"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "feature_flag_set_tenant_id_key" ON "platform"."feature_flag_set"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "plan_code_key" ON "platform"."plan"("code");

-- CreateIndex
CREATE UNIQUE INDEX "plan_feature_plan_id_feature_key_key" ON "platform"."plan_feature"("plan_id", "feature_key");

-- CreateIndex
CREATE UNIQUE INDEX "plan_limit_plan_id_limit_key_key" ON "platform"."plan_limit"("plan_id", "limit_key");

-- CreateIndex
CREATE INDEX "subscription_tenant_id_status_idx" ON "platform"."subscription"("tenant_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "billing_invoice_tenant_id_number_key" ON "platform"."billing_invoice"("tenant_id", "number");

-- CreateIndex
CREATE INDEX "tenant_payment_tenant_id_idx" ON "platform"."tenant_payment"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "usage_metering_tenant_id_metric_key_period_start_key" ON "platform"."usage_metering"("tenant_id", "metric_key", "period_start");

-- CreateIndex
CREATE INDEX "app_user_tenant_id_idx" ON "app"."app_user"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "app_user_tenant_id_email_key" ON "app"."app_user"("tenant_id", "email");

-- CreateIndex
CREATE UNIQUE INDEX "app_user_tenant_id_username_key" ON "app"."app_user"("tenant_id", "username");

-- CreateIndex
CREATE INDEX "role_tenant_id_idx" ON "app"."role"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "role_tenant_id_code_key" ON "app"."role"("tenant_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "permission_key_key" ON "app"."permission"("key");

-- CreateIndex
CREATE INDEX "role_permission_tenant_id_idx" ON "app"."role_permission"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "role_permission_tenant_id_role_id_permission_id_key" ON "app"."role_permission"("tenant_id", "role_id", "permission_id");

-- CreateIndex
CREATE INDEX "user_role_tenant_id_idx" ON "app"."user_role"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_role_tenant_id_user_id_role_id_branch_id_key" ON "app"."user_role"("tenant_id", "user_id", "role_id", "branch_id");

-- CreateIndex
CREATE INDEX "refresh_token_tenant_id_user_id_idx" ON "app"."refresh_token"("tenant_id", "user_id");

-- CreateIndex
CREATE INDEX "refresh_token_family_id_idx" ON "app"."refresh_token"("family_id");

-- CreateIndex
CREATE INDEX "login_attempt_tenant_id_attempted_at_idx" ON "audit"."login_attempt"("tenant_id", "attempted_at");

-- CreateIndex
CREATE INDEX "branch_tenant_id_idx" ON "app"."branch"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "branch_tenant_id_code_key" ON "app"."branch"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "warehouse_tenant_id_idx" ON "app"."warehouse"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "warehouse_tenant_id_code_key" ON "app"."warehouse"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "location_tenant_id_idx" ON "app"."location"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "location_tenant_id_kind_branch_id_warehouse_id_key" ON "app"."location"("tenant_id", "kind", "branch_id", "warehouse_id");

-- CreateIndex
CREATE INDEX "category_tenant_id_idx" ON "app"."category"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "category_tenant_id_parent_id_name_key" ON "app"."category"("tenant_id", "parent_id", "name");

-- CreateIndex
CREATE INDEX "brand_tenant_id_idx" ON "app"."brand"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "brand_tenant_id_name_key" ON "app"."brand"("tenant_id", "name");

-- CreateIndex
CREATE INDEX "unit_tenant_id_idx" ON "app"."unit"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "unit_tenant_id_code_key" ON "app"."unit"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "unit_conversion_tenant_id_idx" ON "app"."unit_conversion"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "unit_conversion_tenant_id_from_unit_id_to_unit_id_key" ON "app"."unit_conversion"("tenant_id", "from_unit_id", "to_unit_id");

-- CreateIndex
CREATE INDEX "tax_class_tenant_id_idx" ON "app"."tax_class"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "tax_class_tenant_id_name_key" ON "app"."tax_class"("tenant_id", "name");

-- CreateIndex
CREATE INDEX "tax_rate_tenant_id_tax_class_id_idx" ON "app"."tax_rate"("tenant_id", "tax_class_id");

-- CreateIndex
CREATE INDEX "product_tenant_id_category_id_idx" ON "app"."product"("tenant_id", "category_id");

-- CreateIndex
CREATE INDEX "product_tenant_id_brand_id_idx" ON "app"."product"("tenant_id", "brand_id");

-- CreateIndex
CREATE UNIQUE INDEX "product_tenant_id_sku_key" ON "app"."product"("tenant_id", "sku");

-- CreateIndex
CREATE INDEX "product_variant_tenant_id_product_id_idx" ON "app"."product_variant"("tenant_id", "product_id");

-- CreateIndex
CREATE UNIQUE INDEX "product_variant_tenant_id_variant_sku_key" ON "app"."product_variant"("tenant_id", "variant_sku");

-- CreateIndex
CREATE INDEX "product_image_tenant_id_product_id_idx" ON "app"."product_image"("tenant_id", "product_id");

-- CreateIndex
CREATE INDEX "barcode_tenant_id_product_variant_id_idx" ON "app"."barcode"("tenant_id", "product_variant_id");

-- CreateIndex
CREATE UNIQUE INDEX "barcode_tenant_id_value_key" ON "app"."barcode"("tenant_id", "value");

-- CreateIndex
CREATE UNIQUE INDEX "barcode_sequence_tenant_id_prefix_key" ON "app"."barcode_sequence"("tenant_id", "prefix");

-- CreateIndex
CREATE UNIQUE INDEX "scale_barcode_profile_tenant_id_prefix_key" ON "app"."scale_barcode_profile"("tenant_id", "prefix");

-- CreateIndex
CREATE INDEX "price_list_tenant_id_idx" ON "app"."price_list"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "price_list_tenant_id_name_key" ON "app"."price_list"("tenant_id", "name");

-- CreateIndex
CREATE INDEX "price_list_item_tenant_id_product_variant_id_idx" ON "app"."price_list_item"("tenant_id", "product_variant_id");

-- CreateIndex
CREATE UNIQUE INDEX "price_list_item_tenant_id_price_list_id_product_variant_id__key" ON "app"."price_list_item"("tenant_id", "price_list_id", "product_variant_id", "min_quantity");

-- CreateIndex
CREATE UNIQUE INDEX "price_list_branch_tenant_id_price_list_id_branch_id_key" ON "app"."price_list_branch"("tenant_id", "price_list_id", "branch_id");

-- CreateIndex
CREATE INDEX "branch_price_override_tenant_id_product_variant_id_idx" ON "app"."branch_price_override"("tenant_id", "product_variant_id");

-- CreateIndex
CREATE UNIQUE INDEX "branch_price_override_tenant_id_branch_id_product_variant_i_key" ON "app"."branch_price_override"("tenant_id", "branch_id", "product_variant_id", "effective_from");

-- CreateIndex
CREATE INDEX "customer_price_assignment_tenant_id_customer_id_idx" ON "app"."customer_price_assignment"("tenant_id", "customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "customer_price_assignment_tenant_id_customer_id_product_var_key" ON "app"."customer_price_assignment"("tenant_id", "customer_id", "product_variant_id");

-- CreateIndex
CREATE INDEX "price_history_tenant_id_product_variant_id_changed_at_idx" ON "app"."price_history"("tenant_id", "product_variant_id", "changed_at");

-- CreateIndex
CREATE INDEX "promotion_tenant_id_status_effective_from_effective_to_idx" ON "app"."promotion"("tenant_id", "status", "effective_from", "effective_to");

-- CreateIndex
CREATE INDEX "promotion_scope_tenant_id_promotion_id_idx" ON "app"."promotion_scope"("tenant_id", "promotion_id");

-- CreateIndex
CREATE INDEX "promotion_scope_tenant_id_scope_type_target_id_idx" ON "app"."promotion_scope"("tenant_id", "scope_type", "target_id");

-- CreateIndex
CREATE INDEX "promotion_condition_tenant_id_promotion_id_idx" ON "app"."promotion_condition"("tenant_id", "promotion_id");

-- CreateIndex
CREATE INDEX "promotion_reward_tenant_id_promotion_id_idx" ON "app"."promotion_reward"("tenant_id", "promotion_id");

-- CreateIndex
CREATE INDEX "promotion_usage_tenant_id_promotion_id_idx" ON "app"."promotion_usage"("tenant_id", "promotion_id");

-- CreateIndex
CREATE INDEX "promotion_usage_tenant_id_customer_id_promotion_id_idx" ON "app"."promotion_usage"("tenant_id", "customer_id", "promotion_id");

-- CreateIndex
CREATE INDEX "stock_item_tenant_id_location_id_idx" ON "app"."stock_item"("tenant_id", "location_id");

-- CreateIndex
CREATE UNIQUE INDEX "stock_item_tenant_id_product_variant_id_location_id_key" ON "app"."stock_item"("tenant_id", "product_variant_id", "location_id");

-- CreateIndex
CREATE INDEX "batch_tenant_id_product_id_expiry_date_idx" ON "app"."batch"("tenant_id", "product_id", "expiry_date");

-- CreateIndex
CREATE UNIQUE INDEX "batch_tenant_id_product_id_batch_number_key" ON "app"."batch"("tenant_id", "product_id", "batch_number");

-- CreateIndex
CREATE INDEX "batch_stock_tenant_id_idx" ON "app"."batch_stock"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "batch_stock_tenant_id_stock_item_id_batch_id_key" ON "app"."batch_stock"("tenant_id", "stock_item_id", "batch_id");

-- CreateIndex
CREATE INDEX "stock_movement_tenant_id_product_variant_id_location_id_occ_idx" ON "app"."stock_movement"("tenant_id", "product_variant_id", "location_id", "occurred_at");

-- CreateIndex
CREATE INDEX "stock_movement_tenant_id_business_date_idx" ON "app"."stock_movement"("tenant_id", "business_date");

-- CreateIndex
CREATE INDEX "stock_transfer_tenant_id_status_idx" ON "app"."stock_transfer"("tenant_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "stock_transfer_tenant_id_number_key" ON "app"."stock_transfer"("tenant_id", "number");

-- CreateIndex
CREATE INDEX "stock_transfer_line_tenant_id_transfer_id_idx" ON "app"."stock_transfer_line"("tenant_id", "transfer_id");

-- CreateIndex
CREATE INDEX "stock_count_tenant_id_status_idx" ON "app"."stock_count"("tenant_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "stock_count_tenant_id_number_key" ON "app"."stock_count"("tenant_id", "number");

-- CreateIndex
CREATE INDEX "stock_count_line_tenant_id_stock_count_id_idx" ON "app"."stock_count_line"("tenant_id", "stock_count_id");

-- CreateIndex
CREATE INDEX "stock_adjustment_tenant_id_idx" ON "app"."stock_adjustment"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "stock_adjustment_tenant_id_number_key" ON "app"."stock_adjustment"("tenant_id", "number");

-- CreateIndex
CREATE INDEX "stock_adjustment_line_tenant_id_adjustment_id_idx" ON "app"."stock_adjustment_line"("tenant_id", "adjustment_id");

-- CreateIndex
CREATE INDEX "sale_tenant_id_branch_id_business_date_idx" ON "app"."sale"("tenant_id", "branch_id", "business_date");

-- CreateIndex
CREATE INDEX "sale_tenant_id_shift_id_idx" ON "app"."sale"("tenant_id", "shift_id");

-- CreateIndex
CREATE INDEX "sale_tenant_id_customer_id_idx" ON "app"."sale"("tenant_id", "customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "sale_tenant_id_number_key" ON "app"."sale"("tenant_id", "number");

-- CreateIndex
CREATE INDEX "sale_line_tenant_id_product_variant_id_business_date_idx" ON "app"."sale_line"("tenant_id", "product_variant_id", "business_date");

-- CreateIndex
CREATE INDEX "sale_line_tenant_id_sale_id_idx" ON "app"."sale_line"("tenant_id", "sale_id");

-- CreateIndex
CREATE INDEX "sale_payment_tenant_id_sale_id_idx" ON "app"."sale_payment"("tenant_id", "sale_id");

-- CreateIndex
CREATE INDEX "sale_applied_discount_tenant_id_sale_id_idx" ON "app"."sale_applied_discount"("tenant_id", "sale_id");

-- CreateIndex
CREATE INDEX "sale_tax_tenant_id_sale_id_idx" ON "app"."sale_tax"("tenant_id", "sale_id");

-- CreateIndex
CREATE INDEX "credit_note_tenant_id_original_sale_id_idx" ON "app"."credit_note"("tenant_id", "original_sale_id");

-- CreateIndex
CREATE UNIQUE INDEX "credit_note_tenant_id_number_key" ON "app"."credit_note"("tenant_id", "number");

-- CreateIndex
CREATE INDEX "credit_note_line_tenant_id_credit_note_id_idx" ON "app"."credit_note_line"("tenant_id", "credit_note_id");

-- CreateIndex
CREATE INDEX "parked_sale_tenant_id_branch_id_idx" ON "app"."parked_sale"("tenant_id", "branch_id");

-- CreateIndex
CREATE INDEX "purchase_order_tenant_id_supplier_id_idx" ON "app"."purchase_order"("tenant_id", "supplier_id");

-- CreateIndex
CREATE UNIQUE INDEX "purchase_order_tenant_id_number_key" ON "app"."purchase_order"("tenant_id", "number");

-- CreateIndex
CREATE INDEX "purchase_order_line_tenant_id_purchase_order_id_idx" ON "app"."purchase_order_line"("tenant_id", "purchase_order_id");

-- CreateIndex
CREATE INDEX "goods_receipt_tenant_id_supplier_id_idx" ON "app"."goods_receipt"("tenant_id", "supplier_id");

-- CreateIndex
CREATE UNIQUE INDEX "goods_receipt_tenant_id_number_key" ON "app"."goods_receipt"("tenant_id", "number");

-- CreateIndex
CREATE INDEX "goods_receipt_line_tenant_id_goods_receipt_id_idx" ON "app"."goods_receipt_line"("tenant_id", "goods_receipt_id");

-- CreateIndex
CREATE INDEX "supplier_invoice_tenant_id_supplier_id_idx" ON "app"."supplier_invoice"("tenant_id", "supplier_id");

-- CreateIndex
CREATE UNIQUE INDEX "supplier_invoice_tenant_id_number_key" ON "app"."supplier_invoice"("tenant_id", "number");

-- CreateIndex
CREATE INDEX "supplier_invoice_line_tenant_id_supplier_invoice_id_idx" ON "app"."supplier_invoice_line"("tenant_id", "supplier_invoice_id");

-- CreateIndex
CREATE INDEX "supplier_payment_tenant_id_supplier_id_idx" ON "app"."supplier_payment"("tenant_id", "supplier_id");

-- CreateIndex
CREATE INDEX "purchase_return_tenant_id_supplier_id_idx" ON "app"."purchase_return"("tenant_id", "supplier_id");

-- CreateIndex
CREATE UNIQUE INDEX "purchase_return_tenant_id_number_key" ON "app"."purchase_return"("tenant_id", "number");

-- CreateIndex
CREATE INDEX "purchase_return_line_tenant_id_purchase_return_id_idx" ON "app"."purchase_return_line"("tenant_id", "purchase_return_id");

-- CreateIndex
CREATE INDEX "customer_tenant_id_idx" ON "app"."customer"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "customer_tenant_id_code_key" ON "app"."customer"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "customer_ledger_entry_tenant_id_customer_id_entry_date_idx" ON "app"."customer_ledger_entry"("tenant_id", "customer_id", "entry_date");

-- CreateIndex
CREATE INDEX "customer_payment_tenant_id_customer_id_idx" ON "app"."customer_payment"("tenant_id", "customer_id");

-- CreateIndex
CREATE INDEX "supplier_tenant_id_idx" ON "app"."supplier"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "supplier_tenant_id_code_key" ON "app"."supplier"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "supplier_ledger_entry_tenant_id_supplier_id_entry_date_idx" ON "app"."supplier_ledger_entry"("tenant_id", "supplier_id", "entry_date");

-- CreateIndex
CREATE INDEX "register_tenant_id_idx" ON "app"."register"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "register_tenant_id_branch_id_code_key" ON "app"."register"("tenant_id", "branch_id", "code");

-- CreateIndex
CREATE INDEX "pos_device_tenant_id_branch_id_idx" ON "app"."pos_device"("tenant_id", "branch_id");

-- CreateIndex
CREATE UNIQUE INDEX "pos_device_tenant_id_device_uid_key" ON "app"."pos_device"("tenant_id", "device_uid");

-- CreateIndex
CREATE INDEX "device_activation_tenant_id_pos_device_id_idx" ON "app"."device_activation"("tenant_id", "pos_device_id");

-- CreateIndex
CREATE INDEX "shift_tenant_id_register_id_idx" ON "app"."shift"("tenant_id", "register_id");

-- CreateIndex
CREATE INDEX "cash_movement_tenant_id_shift_id_idx" ON "app"."cash_movement"("tenant_id", "shift_id");

-- CreateIndex
CREATE INDEX "drawer_count_tenant_id_shift_id_idx" ON "app"."drawer_count"("tenant_id", "shift_id");

-- CreateIndex
CREATE INDEX "device_audit_tenant_id_pos_device_id_at_idx" ON "audit"."device_audit"("tenant_id", "pos_device_id", "at");

-- CreateIndex
CREATE INDEX "catalog_cache_version_tenant_id_pos_device_id_idx" ON "app"."catalog_cache_version"("tenant_id", "pos_device_id");

-- CreateIndex
CREATE INDEX "offline_batch_tenant_id_pos_device_id_idx" ON "app"."offline_batch"("tenant_id", "pos_device_id");

-- CreateIndex
CREATE UNIQUE INDEX "offline_invoice_resulting_sale_id_key" ON "app"."offline_invoice"("resulting_sale_id");

-- CreateIndex
CREATE INDEX "offline_invoice_tenant_id_status_idx" ON "app"."offline_invoice"("tenant_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "offline_invoice_tenant_id_offline_reference_key" ON "app"."offline_invoice"("tenant_id", "offline_reference");

-- CreateIndex
CREATE INDEX "offline_invoice_line_tenant_id_offline_invoice_id_idx" ON "app"."offline_invoice_line"("tenant_id", "offline_invoice_id");

-- CreateIndex
CREATE INDEX "offline_payment_tenant_id_offline_invoice_id_idx" ON "app"."offline_payment"("tenant_id", "offline_invoice_id");

-- CreateIndex
CREATE INDEX "sync_queue_item_tenant_id_pos_device_id_idx" ON "app"."sync_queue_item"("tenant_id", "pos_device_id");

-- CreateIndex
CREATE UNIQUE INDEX "sync_queue_item_tenant_id_idempotency_key_key" ON "app"."sync_queue_item"("tenant_id", "idempotency_key");

-- CreateIndex
CREATE INDEX "sync_exception_tenant_id_status_idx" ON "app"."sync_exception"("tenant_id", "status");

-- CreateIndex
CREATE INDEX "sync_log_tenant_id_pos_device_id_logged_at_idx" ON "audit"."sync_log"("tenant_id", "pos_device_id", "logged_at");

-- CreateIndex
CREATE UNIQUE INDEX "idempotency_key_tenant_id_scope_key_key" ON "app"."idempotency_key"("tenant_id", "scope", "key");

-- CreateIndex
CREATE INDEX "expense_category_tenant_id_idx" ON "app"."expense_category"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "expense_category_tenant_id_name_key" ON "app"."expense_category"("tenant_id", "name");

-- CreateIndex
CREATE INDEX "expense_tenant_id_branch_id_expense_date_idx" ON "app"."expense"("tenant_id", "branch_id", "expense_date");

-- CreateIndex
CREATE INDEX "notification_rule_tenant_id_alert_type_idx" ON "app"."notification_rule"("tenant_id", "alert_type");

-- CreateIndex
CREATE INDEX "notification_tenant_id_alert_type_created_at_idx" ON "app"."notification"("tenant_id", "alert_type", "created_at");

-- CreateIndex
CREATE INDEX "notification_recipient_tenant_id_user_id_idx" ON "app"."notification_recipient"("tenant_id", "user_id");

-- CreateIndex
CREATE INDEX "notification_delivery_tenant_id_notification_id_idx" ON "app"."notification_delivery"("tenant_id", "notification_id");

-- CreateIndex
CREATE UNIQUE INDEX "notification_preference_tenant_id_user_id_alert_type_channe_key" ON "app"."notification_preference"("tenant_id", "user_id", "alert_type", "channel");

-- CreateIndex
CREATE INDEX "audit_log_tenant_id_target_type_target_id_at_idx" ON "audit"."audit_log"("tenant_id", "target_type", "target_id", "at");

-- CreateIndex
CREATE INDEX "audit_log_tenant_id_actor_id_at_idx" ON "audit"."audit_log"("tenant_id", "actor_id", "at");

-- CreateIndex
CREATE INDEX "activity_log_tenant_id_user_id_at_idx" ON "audit"."activity_log"("tenant_id", "user_id", "at");

-- CreateIndex
CREATE UNIQUE INDEX "rpt_daily_sales_tenant_id_business_date_branch_id_key" ON "reporting"."rpt_daily_sales"("tenant_id", "business_date", "branch_id");

-- CreateIndex
CREATE UNIQUE INDEX "rpt_product_sales_tenant_id_business_date_branch_id_product_key" ON "reporting"."rpt_product_sales"("tenant_id", "business_date", "branch_id", "product_variant_id");

-- CreateIndex
CREATE UNIQUE INDEX "rpt_inventory_valuation_tenant_id_snapshot_date_location_id_key" ON "reporting"."rpt_inventory_valuation"("tenant_id", "snapshot_date", "location_id", "product_variant_id");

-- CreateIndex
CREATE UNIQUE INDEX "rpt_cash_summary_tenant_id_business_date_register_id_shift__key" ON "reporting"."rpt_cash_summary"("tenant_id", "business_date", "register_id", "shift_id");

-- CreateIndex
CREATE UNIQUE INDEX "rpt_customer_balance_tenant_id_snapshot_date_customer_id_key" ON "reporting"."rpt_customer_balance"("tenant_id", "snapshot_date", "customer_id");

-- CreateIndex
CREATE UNIQUE INDEX "rpt_supplier_balance_tenant_id_snapshot_date_supplier_id_key" ON "reporting"."rpt_supplier_balance"("tenant_id", "snapshot_date", "supplier_id");

-- CreateIndex
CREATE INDEX "attachment_tenant_id_document_type_idx" ON "app"."attachment"("tenant_id", "document_type");

-- CreateIndex
CREATE INDEX "attachment_link_tenant_id_target_type_target_id_idx" ON "app"."attachment_link"("tenant_id", "target_type", "target_id");

-- CreateIndex
CREATE UNIQUE INDEX "attachment_link_tenant_id_attachment_id_target_type_target__key" ON "app"."attachment_link"("tenant_id", "attachment_id", "target_type", "target_id");

-- CreateIndex
CREATE INDEX "document_folder_tenant_id_idx" ON "app"."document_folder"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "document_folder_tenant_id_parent_id_name_key" ON "app"."document_folder"("tenant_id", "parent_id", "name");

-- CreateIndex
CREATE INDEX "locale_settings_tenant_id_idx" ON "app"."locale_settings"("tenant_id");

-- CreateIndex
CREATE INDEX "document_template_tenant_id_idx" ON "app"."document_template"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "document_template_tenant_id_template_type_name_key" ON "app"."document_template"("tenant_id", "template_type", "name");

-- CreateIndex
CREATE UNIQUE INDEX "translation_entry_tenant_id_locale_key_key" ON "app"."translation_entry"("tenant_id", "locale", "key");

-- CreateIndex
CREATE INDEX "outbox_event_tenant_id_occurred_at_idx" ON "app"."outbox_event"("tenant_id", "occurred_at");

-- CreateIndex
CREATE UNIQUE INDEX "numbering_sequence_tenant_id_scope_branch_id_key" ON "app"."numbering_sequence"("tenant_id", "scope", "branch_id");

-- CreateIndex
CREATE INDEX "account_tenant_id_idx" ON "app"."account"("tenant_id");

-- CreateIndex
CREATE UNIQUE INDEX "account_tenant_id_code_key" ON "app"."account"("tenant_id", "code");

-- CreateIndex
CREATE INDEX "journal_entry_tenant_id_entry_date_idx" ON "app"."journal_entry"("tenant_id", "entry_date");

-- CreateIndex
CREATE UNIQUE INDEX "journal_entry_tenant_id_number_key" ON "app"."journal_entry"("tenant_id", "number");

-- CreateIndex
CREATE INDEX "journal_entry_line_tenant_id_journal_entry_id_idx" ON "app"."journal_entry_line"("tenant_id", "journal_entry_id");

-- CreateIndex
CREATE INDEX "journal_entry_line_tenant_id_account_id_idx" ON "app"."journal_entry_line"("tenant_id", "account_id");

-- CreateIndex
CREATE UNIQUE INDEX "accounting_mapping_tenant_id_mapping_key_key" ON "app"."accounting_mapping"("tenant_id", "mapping_key");

-- AddForeignKey
ALTER TABLE "platform"."plan_feature" ADD CONSTRAINT "plan_feature_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "platform"."plan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform"."plan_limit" ADD CONSTRAINT "plan_limit_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "platform"."plan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform"."subscription" ADD CONSTRAINT "subscription_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "platform"."tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform"."subscription" ADD CONSTRAINT "subscription_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "platform"."plan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform"."billing_invoice" ADD CONSTRAINT "billing_invoice_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "platform"."tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform"."billing_invoice" ADD CONSTRAINT "billing_invoice_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "platform"."subscription"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform"."tenant_payment" ADD CONSTRAINT "tenant_payment_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "platform"."tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform"."tenant_payment" ADD CONSTRAINT "tenant_payment_billing_invoice_id_fkey" FOREIGN KEY ("billing_invoice_id") REFERENCES "platform"."billing_invoice"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform"."usage_metering" ADD CONSTRAINT "usage_metering_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "platform"."tenant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."role_permission" ADD CONSTRAINT "role_permission_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "app"."role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."role_permission" ADD CONSTRAINT "role_permission_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "app"."permission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."user_role" ADD CONSTRAINT "user_role_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "app"."app_user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."user_role" ADD CONSTRAINT "user_role_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "app"."role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."user_role" ADD CONSTRAINT "user_role_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "app"."branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."refresh_token" ADD CONSTRAINT "refresh_token_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "app"."app_user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."branch" ADD CONSTRAINT "branch_locale_settings_id_fkey" FOREIGN KEY ("locale_settings_id") REFERENCES "app"."locale_settings"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."warehouse" ADD CONSTRAINT "warehouse_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "app"."branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."location" ADD CONSTRAINT "location_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "app"."branch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."location" ADD CONSTRAINT "location_warehouse_id_fkey" FOREIGN KEY ("warehouse_id") REFERENCES "app"."warehouse"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."category" ADD CONSTRAINT "category_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "app"."category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."unit_conversion" ADD CONSTRAINT "unit_conversion_from_unit_id_fkey" FOREIGN KEY ("from_unit_id") REFERENCES "app"."unit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."unit_conversion" ADD CONSTRAINT "unit_conversion_to_unit_id_fkey" FOREIGN KEY ("to_unit_id") REFERENCES "app"."unit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."tax_rate" ADD CONSTRAINT "tax_rate_tax_class_id_fkey" FOREIGN KEY ("tax_class_id") REFERENCES "app"."tax_class"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."product" ADD CONSTRAINT "product_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "app"."category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."product" ADD CONSTRAINT "product_brand_id_fkey" FOREIGN KEY ("brand_id") REFERENCES "app"."brand"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."product" ADD CONSTRAINT "product_tax_class_id_fkey" FOREIGN KEY ("tax_class_id") REFERENCES "app"."tax_class"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."product" ADD CONSTRAINT "product_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "app"."unit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."product_variant" ADD CONSTRAINT "product_variant_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "app"."product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."product_image" ADD CONSTRAINT "product_image_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "app"."product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."barcode" ADD CONSTRAINT "barcode_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."price_list_item" ADD CONSTRAINT "price_list_item_price_list_id_fkey" FOREIGN KEY ("price_list_id") REFERENCES "app"."price_list"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."price_list_item" ADD CONSTRAINT "price_list_item_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."price_list_branch" ADD CONSTRAINT "price_list_branch_price_list_id_fkey" FOREIGN KEY ("price_list_id") REFERENCES "app"."price_list"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."price_list_branch" ADD CONSTRAINT "price_list_branch_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "app"."branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."branch_price_override" ADD CONSTRAINT "branch_price_override_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "app"."branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."branch_price_override" ADD CONSTRAINT "branch_price_override_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."customer_price_assignment" ADD CONSTRAINT "customer_price_assignment_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "app"."customer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."customer_price_assignment" ADD CONSTRAINT "customer_price_assignment_price_list_id_fkey" FOREIGN KEY ("price_list_id") REFERENCES "app"."price_list"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."customer_price_assignment" ADD CONSTRAINT "customer_price_assignment_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."price_history" ADD CONSTRAINT "price_history_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."price_history" ADD CONSTRAINT "price_history_price_list_id_fkey" FOREIGN KEY ("price_list_id") REFERENCES "app"."price_list"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."promotion_scope" ADD CONSTRAINT "promotion_scope_promotion_id_fkey" FOREIGN KEY ("promotion_id") REFERENCES "app"."promotion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."promotion_condition" ADD CONSTRAINT "promotion_condition_promotion_id_fkey" FOREIGN KEY ("promotion_id") REFERENCES "app"."promotion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."promotion_reward" ADD CONSTRAINT "promotion_reward_promotion_id_fkey" FOREIGN KEY ("promotion_id") REFERENCES "app"."promotion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."promotion_usage" ADD CONSTRAINT "promotion_usage_promotion_id_fkey" FOREIGN KEY ("promotion_id") REFERENCES "app"."promotion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."promotion_usage" ADD CONSTRAINT "promotion_usage_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "app"."sale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."promotion_usage" ADD CONSTRAINT "promotion_usage_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "app"."customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_item" ADD CONSTRAINT "stock_item_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_item" ADD CONSTRAINT "stock_item_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "app"."location"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."batch" ADD CONSTRAINT "batch_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "app"."product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."batch_stock" ADD CONSTRAINT "batch_stock_stock_item_id_fkey" FOREIGN KEY ("stock_item_id") REFERENCES "app"."stock_item"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."batch_stock" ADD CONSTRAINT "batch_stock_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "app"."batch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."batch_stock" ADD CONSTRAINT "batch_stock_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_movement" ADD CONSTRAINT "stock_movement_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_movement" ADD CONSTRAINT "stock_movement_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "app"."location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_movement" ADD CONSTRAINT "stock_movement_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "app"."batch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_transfer" ADD CONSTRAINT "stock_transfer_from_location_id_fkey" FOREIGN KEY ("from_location_id") REFERENCES "app"."location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_transfer" ADD CONSTRAINT "stock_transfer_to_location_id_fkey" FOREIGN KEY ("to_location_id") REFERENCES "app"."location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_transfer_line" ADD CONSTRAINT "stock_transfer_line_transfer_id_fkey" FOREIGN KEY ("transfer_id") REFERENCES "app"."stock_transfer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_transfer_line" ADD CONSTRAINT "stock_transfer_line_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_transfer_line" ADD CONSTRAINT "stock_transfer_line_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "app"."batch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_count" ADD CONSTRAINT "stock_count_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "app"."location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_count_line" ADD CONSTRAINT "stock_count_line_stock_count_id_fkey" FOREIGN KEY ("stock_count_id") REFERENCES "app"."stock_count"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_count_line" ADD CONSTRAINT "stock_count_line_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_adjustment" ADD CONSTRAINT "stock_adjustment_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "app"."location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_adjustment_line" ADD CONSTRAINT "stock_adjustment_line_adjustment_id_fkey" FOREIGN KEY ("adjustment_id") REFERENCES "app"."stock_adjustment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_adjustment_line" ADD CONSTRAINT "stock_adjustment_line_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."stock_adjustment_line" ADD CONSTRAINT "stock_adjustment_line_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "app"."batch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale" ADD CONSTRAINT "sale_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "app"."branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale" ADD CONSTRAINT "sale_shift_id_fkey" FOREIGN KEY ("shift_id") REFERENCES "app"."shift"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale" ADD CONSTRAINT "sale_register_id_fkey" FOREIGN KEY ("register_id") REFERENCES "app"."register"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale" ADD CONSTRAINT "sale_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "app"."customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale" ADD CONSTRAINT "sale_pos_device_id_fkey" FOREIGN KEY ("pos_device_id") REFERENCES "app"."pos_device"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale_line" ADD CONSTRAINT "sale_line_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "app"."sale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale_line" ADD CONSTRAINT "sale_line_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale_line" ADD CONSTRAINT "sale_line_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "app"."unit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale_line" ADD CONSTRAINT "sale_line_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "app"."batch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale_line" ADD CONSTRAINT "sale_line_tax_class_id_fkey" FOREIGN KEY ("tax_class_id") REFERENCES "app"."tax_class"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale_line" ADD CONSTRAINT "sale_line_promotion_id_fkey" FOREIGN KEY ("promotion_id") REFERENCES "app"."promotion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale_payment" ADD CONSTRAINT "sale_payment_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "app"."sale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale_applied_discount" ADD CONSTRAINT "sale_applied_discount_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "app"."sale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale_applied_discount" ADD CONSTRAINT "sale_applied_discount_sale_line_id_fkey" FOREIGN KEY ("sale_line_id") REFERENCES "app"."sale_line"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale_applied_discount" ADD CONSTRAINT "sale_applied_discount_promotion_id_fkey" FOREIGN KEY ("promotion_id") REFERENCES "app"."promotion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale_tax" ADD CONSTRAINT "sale_tax_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "app"."sale"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sale_tax" ADD CONSTRAINT "sale_tax_tax_class_id_fkey" FOREIGN KEY ("tax_class_id") REFERENCES "app"."tax_class"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."credit_note" ADD CONSTRAINT "credit_note_original_sale_id_fkey" FOREIGN KEY ("original_sale_id") REFERENCES "app"."sale"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."credit_note" ADD CONSTRAINT "credit_note_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "app"."branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."credit_note" ADD CONSTRAINT "credit_note_shift_id_fkey" FOREIGN KEY ("shift_id") REFERENCES "app"."shift"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."credit_note_line" ADD CONSTRAINT "credit_note_line_credit_note_id_fkey" FOREIGN KEY ("credit_note_id") REFERENCES "app"."credit_note"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."credit_note_line" ADD CONSTRAINT "credit_note_line_sale_line_id_fkey" FOREIGN KEY ("sale_line_id") REFERENCES "app"."sale_line"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."credit_note_line" ADD CONSTRAINT "credit_note_line_restock_location_id_fkey" FOREIGN KEY ("restock_location_id") REFERENCES "app"."location"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."parked_sale" ADD CONSTRAINT "parked_sale_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "app"."branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."parked_sale" ADD CONSTRAINT "parked_sale_register_id_fkey" FOREIGN KEY ("register_id") REFERENCES "app"."register"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."purchase_order" ADD CONSTRAINT "purchase_order_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "app"."supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."purchase_order" ADD CONSTRAINT "purchase_order_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "app"."location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."purchase_order_line" ADD CONSTRAINT "purchase_order_line_purchase_order_id_fkey" FOREIGN KEY ("purchase_order_id") REFERENCES "app"."purchase_order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."purchase_order_line" ADD CONSTRAINT "purchase_order_line_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."purchase_order_line" ADD CONSTRAINT "purchase_order_line_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "app"."unit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."goods_receipt" ADD CONSTRAINT "goods_receipt_purchase_order_id_fkey" FOREIGN KEY ("purchase_order_id") REFERENCES "app"."purchase_order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."goods_receipt" ADD CONSTRAINT "goods_receipt_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "app"."location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."goods_receipt" ADD CONSTRAINT "goods_receipt_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "app"."supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."goods_receipt_line" ADD CONSTRAINT "goods_receipt_line_goods_receipt_id_fkey" FOREIGN KEY ("goods_receipt_id") REFERENCES "app"."goods_receipt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."goods_receipt_line" ADD CONSTRAINT "goods_receipt_line_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."supplier_invoice" ADD CONSTRAINT "supplier_invoice_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "app"."supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."supplier_invoice" ADD CONSTRAINT "supplier_invoice_purchase_order_id_fkey" FOREIGN KEY ("purchase_order_id") REFERENCES "app"."purchase_order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."supplier_invoice_line" ADD CONSTRAINT "supplier_invoice_line_supplier_invoice_id_fkey" FOREIGN KEY ("supplier_invoice_id") REFERENCES "app"."supplier_invoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."supplier_invoice_line" ADD CONSTRAINT "supplier_invoice_line_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."supplier_payment" ADD CONSTRAINT "supplier_payment_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "app"."supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."supplier_payment" ADD CONSTRAINT "supplier_payment_supplier_invoice_id_fkey" FOREIGN KEY ("supplier_invoice_id") REFERENCES "app"."supplier_invoice"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."purchase_return" ADD CONSTRAINT "purchase_return_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "app"."supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."purchase_return" ADD CONSTRAINT "purchase_return_goods_receipt_id_fkey" FOREIGN KEY ("goods_receipt_id") REFERENCES "app"."goods_receipt"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."purchase_return_line" ADD CONSTRAINT "purchase_return_line_purchase_return_id_fkey" FOREIGN KEY ("purchase_return_id") REFERENCES "app"."purchase_return"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."purchase_return_line" ADD CONSTRAINT "purchase_return_line_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."purchase_return_line" ADD CONSTRAINT "purchase_return_line_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "app"."batch"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."customer" ADD CONSTRAINT "customer_price_list_id_fkey" FOREIGN KEY ("price_list_id") REFERENCES "app"."price_list"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."customer_ledger_entry" ADD CONSTRAINT "customer_ledger_entry_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "app"."customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."customer_payment" ADD CONSTRAINT "customer_payment_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "app"."customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."customer_payment" ADD CONSTRAINT "customer_payment_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "app"."sale"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."supplier_ledger_entry" ADD CONSTRAINT "supplier_ledger_entry_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "app"."supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."register" ADD CONSTRAINT "register_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "app"."branch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."pos_device" ADD CONSTRAINT "pos_device_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "app"."branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."pos_device" ADD CONSTRAINT "pos_device_register_id_fkey" FOREIGN KEY ("register_id") REFERENCES "app"."register"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."device_activation" ADD CONSTRAINT "device_activation_pos_device_id_fkey" FOREIGN KEY ("pos_device_id") REFERENCES "app"."pos_device"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."shift" ADD CONSTRAINT "shift_register_id_fkey" FOREIGN KEY ("register_id") REFERENCES "app"."register"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."shift" ADD CONSTRAINT "shift_pos_device_id_fkey" FOREIGN KEY ("pos_device_id") REFERENCES "app"."pos_device"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."cash_movement" ADD CONSTRAINT "cash_movement_shift_id_fkey" FOREIGN KEY ("shift_id") REFERENCES "app"."shift"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."cash_movement" ADD CONSTRAINT "cash_movement_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "app"."sale"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."drawer_count" ADD CONSTRAINT "drawer_count_shift_id_fkey" FOREIGN KEY ("shift_id") REFERENCES "app"."shift"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."catalog_cache_version" ADD CONSTRAINT "catalog_cache_version_pos_device_id_fkey" FOREIGN KEY ("pos_device_id") REFERENCES "app"."pos_device"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."offline_batch" ADD CONSTRAINT "offline_batch_pos_device_id_fkey" FOREIGN KEY ("pos_device_id") REFERENCES "app"."pos_device"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."offline_batch" ADD CONSTRAINT "offline_batch_shift_id_fkey" FOREIGN KEY ("shift_id") REFERENCES "app"."shift"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."offline_invoice" ADD CONSTRAINT "offline_invoice_pos_device_id_fkey" FOREIGN KEY ("pos_device_id") REFERENCES "app"."pos_device"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."offline_invoice" ADD CONSTRAINT "offline_invoice_offline_batch_id_fkey" FOREIGN KEY ("offline_batch_id") REFERENCES "app"."offline_batch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."offline_invoice" ADD CONSTRAINT "offline_invoice_resulting_sale_id_fkey" FOREIGN KEY ("resulting_sale_id") REFERENCES "app"."sale"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."offline_invoice_line" ADD CONSTRAINT "offline_invoice_line_offline_invoice_id_fkey" FOREIGN KEY ("offline_invoice_id") REFERENCES "app"."offline_invoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."offline_invoice_line" ADD CONSTRAINT "offline_invoice_line_product_variant_id_fkey" FOREIGN KEY ("product_variant_id") REFERENCES "app"."product_variant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."offline_payment" ADD CONSTRAINT "offline_payment_offline_invoice_id_fkey" FOREIGN KEY ("offline_invoice_id") REFERENCES "app"."offline_invoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sync_queue_item" ADD CONSTRAINT "sync_queue_item_pos_device_id_fkey" FOREIGN KEY ("pos_device_id") REFERENCES "app"."pos_device"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sync_queue_item" ADD CONSTRAINT "sync_queue_item_offline_batch_id_fkey" FOREIGN KEY ("offline_batch_id") REFERENCES "app"."offline_batch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."sync_exception" ADD CONSTRAINT "sync_exception_offline_invoice_id_fkey" FOREIGN KEY ("offline_invoice_id") REFERENCES "app"."offline_invoice"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."expense" ADD CONSTRAINT "expense_expense_category_id_fkey" FOREIGN KEY ("expense_category_id") REFERENCES "app"."expense_category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."expense" ADD CONSTRAINT "expense_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "app"."branch"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."notification" ADD CONSTRAINT "notification_rule_id_fkey" FOREIGN KEY ("rule_id") REFERENCES "app"."notification_rule"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."notification_recipient" ADD CONSTRAINT "notification_recipient_notification_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "app"."notification"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."notification_delivery" ADD CONSTRAINT "notification_delivery_notification_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "app"."notification"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."attachment" ADD CONSTRAINT "attachment_folder_id_fkey" FOREIGN KEY ("folder_id") REFERENCES "app"."document_folder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."attachment_link" ADD CONSTRAINT "attachment_link_attachment_id_fkey" FOREIGN KEY ("attachment_id") REFERENCES "app"."attachment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."document_folder" ADD CONSTRAINT "document_folder_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "app"."document_folder"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."account" ADD CONSTRAINT "account_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "app"."account"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."journal_entry_line" ADD CONSTRAINT "journal_entry_line_journal_entry_id_fkey" FOREIGN KEY ("journal_entry_id") REFERENCES "app"."journal_entry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."journal_entry_line" ADD CONSTRAINT "journal_entry_line_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "app"."account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "app"."accounting_mapping" ADD CONSTRAINT "accounting_mapping_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "app"."account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
