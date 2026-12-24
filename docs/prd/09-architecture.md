<div dir="rtl">

# 9. هيكل قاعدة البيانات والربط التقني (Database Schema & Integrations)

## 9.1 المعمارية المقترحة

**القرار: Modular Monolith** في MVP، بوحدات منفصلة الحدود: `identity`, `merchants`, `catalog`, `zones`, `orders`, `payments`, `subscriptions`, `notifications`, `support`. السبب أن فريقًا صغيرًا وحجمًا متوقعًا بآلاف الطلبات يوميًا لا يبرران تكلفة الخدمات المصغرة. كل وحدة تملك جداولها ولا تقرأ غيرها إلا عبر واجهتها، ليسهل الفصل لاحقًا.

| الطبقة | الاختيار | السبب |
|---|---|---|
| تطبيق العميل | Flutter | قاعدة واحدة لـ iOS و Android ودعم RTL ناضج |
| تطبيق التاجر | Flutter، ‏Android (تابلت وجوال) و iOS | مشاركة المكونات، ووصول إلى الطابعة، ووضع Kiosk على التابلت |
| تطبيق المندوب | Flutter، ‏Android و iOS، مع خدمة موقع أصلية لكل نظام | مشاركة المكونات وتتبع موثوق في الخلفية |
| لوحة التاجر ولوحة الإدارة | Next.js و TypeScript، تطبيقان منفصلان ونطاقان منفصلان | عزل صلاحيات الإدارة |
| موقع المنيو ورابط المندوب | صفحات خفيفة بعرض من الخادم، ومخزنة مؤقتًا 60 ثانية كحد أقصى | سرعة الفتح على هاتف متوسط والفهرسة |
| الخادم | NestJS و TypeScript، ‏REST و WebSocket | لغة مشتركة مع الويب |
| قاعدة البيانات | PostgreSQL 16 مع PostGIS | معاملات مالية وحسابات جغرافية |
| الذاكرة والطوابير | Redis مع BullMQ | مؤقتات المهل والبث اللحظي |
| البحث | فهرسة PostgreSQL بنص مطبع و`pg_trgm` | تكفي MVP، و OpenSearch في P2 |
| الملفات | تخزين كائنات متوافق مع S3 و CDN | صور ومستندات بصلاحيات منفصلة |
| الاستضافة | منطقة سحابية داخل المملكة | حماية البيانات والكمون |

المؤقتات الحرجة (كل المهل في جدول القيم الافتراضية) تُخزن بموعد انتهاء في قاعدة البيانات، وتُنفذ بالطابور، ومعها مهمة مسح كل 10 ثوانٍ تلتقط ما فات الطابور. لا يُعتمد على مؤقت الجهاز.

## 9.2 مخطط العلاقات

```mermaid
erDiagram
    USERS ||--o{ ADDRESSES : has
    USERS ||--o{ ORDERS : places
    MERCHANTS ||--o{ BRANCHES : owns
    MERCHANTS ||--o{ MENU_ITEMS : offers
    MERCHANTS ||--o{ SUBSCRIPTIONS : subscribes
    MERCHANTS ||--o{ RIDERS : employs
    BRANCHES ||--o{ DELIVERY_ZONES : covers
    DELIVERY_ZONES ||--|{ ZONE_FEE_TIERS : prices
    BRANCHES ||--o{ ORDERS : receives
    MENU_ITEMS ||--o{ MODIFIER_GROUPS : has
    MODIFIER_GROUPS ||--|{ MODIFIERS : contains
    ORDERS ||--|{ ORDER_ITEMS : contains
    ORDER_ITEMS ||--o{ ORDER_ITEM_MODIFIERS : has
    ORDERS ||--o{ ORDER_STATUS_HISTORY : logs
    ORDERS ||--o{ DELIVERY_ASSIGNMENTS : assigned
    RIDERS ||--o{ DELIVERY_ASSIGNMENTS : performs
    ORDERS ||--o{ TRANSACTIONS : paid_by
    ORDERS ||--o| RATINGS : rated
    ORDERS ||--o{ COMPLAINTS : disputed
    PLANS ||--o{ SUBSCRIPTIONS : defines
    SUBSCRIPTIONS ||--o{ INVOICES : bills
    ORDERS ||--o| ORDER_FEE_CHARGES : incurs
    INVOICES ||--o{ ORDER_FEE_CHARGES : groups
    INVOICES ||--o{ TRANSACTIONS : settled_by
```

## 9.3 مسؤولية كل جدول والعلاقات

| الجدول | الغرض | العلاقة الأساسية | قاعدة مهمة |
|---|---|---|---|
| `users` | العملاء وموظفو المطاعم والإدارة | 1 إلى كثير مع `orders` | الجوال فريد بصيغة E.164 |
| `addresses` | عناوين العميل | تابع لـ `users` | نقطة جغرافية إلزامية |
| `merchants` | الكيان القانوني | 1 إلى كثير مع `branches` | رقم السجل فريد |
| `merchant_members` | أدوار الموظفين | يربط `users` بـ `merchants` وفرع | المالك بلا فرع محدد |
| `merchant_documents` | مستندات التوثيق | تابع لـ `merchants` | مشفرة وبتاريخ انتهاء |
| `branches` | وحدة التشغيل | تابع لـ `merchants` | الظهور يتطلب نشرًا واشتراكًا |
| `branch_hours` | الساعات الأسبوعية | تابع لـ `branches` | الإغلاق قد يتجاوز منتصف الليل |
| `delivery_zones` | النطاق الجغرافي | تابع لـ `branches` | الدائرة تُخزن بنصف قطر، والمضلع بشكل |
| `zone_fee_tiers` | شرائح الرسوم | تابع لـ `delivery_zones` | دون تداخل أو فجوات |
| `menu_categories`, `menu_items` | المنيو | تابعان لـ `merchants` | أرشفة بدل الحذف |
| `menu_item_revisions` | تعديلات بانتظار الموافقة | تابع للصنف | تعديل معلق واحد لكل صنف |
| `customer_menu_items` | عرض للمنتجات الموافق عليها | من `menu_items` | المصدر الوحيد لما يراه العميل |
| `scheduled_prices` | سعر مجدول بتاريخ | تابع للصنف | يُطبق مرة واحدة |
| `branch_item_overrides` | سعر وتوفر الفرع | يربط الفرع بالصنف | يتقدم على قيمة الصنف |
| `modifier_groups`, `modifiers` | الخيارات | تابعان للصنف | مستوى تداخل واحد |
| `riders` | سجل المناديب | تابع لـ `merchants` | لا إسناد بمستند منتهٍ |
| `orders` | رأس الطلب | يتبع العميل والفرع | المبالغ والعنوان لقطة ثابتة |
| `order_items`, `order_item_modifiers` | تفاصيل الطلب | تابعان للطلب | نسخ الاسم والسعر وقت الطلب |
| `order_status_history` | سجل الانتقالات | تابع للطلب | إضافة فقط |
| `rider_devices` | جهاز المندوب وتوفره | يرتبط برقم الجوال لأن المندوب قد يعمل مع أكثر من مطعم | جهاز نشط واحد |
| `delivery_assignments`, `rider_locations` | الإسناد والتتبع | تابعان للطلب والمندوب | إسناد نشط واحد للطلب |
| `plans`, `subscriptions`, `invoices` | الاشتراك | تابعان للمطعم | اشتراك غير ملغى واحد للمطعم |
| `order_fee_charges` | رسم الريال لكل طلب مكتمل | يربط الطلب بالاشتراك والفاتورة | رسم واحد للطلب، ويُعكس عند الاسترداد الكامل |
| `transactions` | كل حركة مالية | لطلب **أو** لفاتورة | لا تجمع الاثنين |
| `ledger_entries` | القيود المزدوجة | تابعة للعملية | المدين يساوي الدائن |
| `ratings`, `complaints` | الجودة | تابعان للطلب | تقييم واحد للطلب |
| `merchant_price_overrides` | سعر خاص لمطعم | تابع لـ `merchants` | يتقدم على الباقة، ودون فترات متداخلة |
| `merchant_slug_redirects` | الروابط السابقة | تابع لـ `merchants` | تحويل دائم |
| `qr_scans` | قياس الباركود | تابع للتاجر، والفرع اختياري | معرف جهاز مُعمّى |
| `item_offers`, `item_suggestions` | العروض والإضافات المقترحة | تابعان للصنف | عرض يموله المطعم |
| `restaurant_suggestions`, `campaigns`, `user_vehicles` | النمو والاستلام من السيارة | تابعة للعميل أو الإدارة | الاقتراح يُحسب مرة لكل عميل |
| `webhook_events` | منع التكرار | مستقل | معرف المزود فريد |
| `audit_log`, `settings` | التدقيق والإعدادات | مستقلان | السجل إضافة فقط |

## 9.4 تعريف الجداول (DDL)

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TYPE order_status AS ENUM (
  'PENDING_PAYMENT','PAYMENT_FAILED','PENDING_ACCEPTANCE','SCHEDULED_CONFIRMED',
  'PREPARING','MODIFICATION_PENDING','READY','OUT_FOR_DELIVERY','ARRIVED',
  'DELIVERED','PICKED_UP','REJECTED','EXPIRED','CANCELLED','DELIVERY_FAILED','NO_SHOW');
CREATE TYPE payment_status AS ENUM (
  'PENDING','AUTHORIZED','CAPTURED','VOIDED','PARTIALLY_REFUNDED','REFUNDED',
  'FAILED','COD_DUE','COD_COLLECTED','COD_CANCELLED');
CREATE TYPE merchant_status AS ENUM (
  'DRAFT','SUBMITTED','IN_REVIEW','CHANGES_REQUESTED','APPROVED','REJECTED',
  'LIVE','SUSPENDED','CLOSED');
CREATE TYPE subscription_status AS ENUM (
  'LAUNCH','ACTIVE','PAST_DUE','SUSPENDED','CANCELLED');

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone TEXT UNIQUE CHECK (phone ~ '^\+9665[0-9]{8}$'), -- NULL only after deletion
  first_name TEXT CHECK (char_length(first_name) BETWEEN 2 AND 40),
  email TEXT,
  locale TEXT NOT NULL DEFAULT 'ar' CHECK (locale IN ('ar','en')),
  platform_role TEXT CHECK (platform_role IN ('SUPER_ADMIN','OPS','FINANCE','SUPPORT')),
  cod_blocked_until TIMESTAMPTZ,
  signup_campaign_id UUID,
  marketing_consent_at TIMESTAMPTZ,
  terms_version TEXT,
  terms_accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ,
  CHECK (phone IS NOT NULL OR deleted_at IS NOT NULL)
);

CREATE TABLE addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  label TEXT NOT NULL,
  location GEOGRAPHY(POINT,4326) NOT NULL,
  building TEXT, floor TEXT, unit TEXT,
  notes TEXT CHECK (char_length(notes) <= 120),
  short_national_address TEXT CHECK (short_national_address ~ '^[A-Z]{4}[0-9]{4}$'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE merchants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  legal_name TEXT NOT NULL,
  slug TEXT UNIQUE CHECK (slug ~ '^[a-z0-9-]{3,60}$'),  -- /m/{slug}, set on approval
  name_ar TEXT NOT NULL,
  name_en TEXT,
  cr_number TEXT NOT NULL UNIQUE,
  vat_number TEXT CHECK (vat_number ~ '^3[0-9]{13}3$'),
  vat_verified_at TIMESTAMPTZ,
  iban_encrypted BYTEA,
  iban_last4 CHAR(4),
  psp_provider TEXT,
  psp_sub_merchant_id TEXT,
  psp_status TEXT NOT NULL DEFAULT 'NOT_STARTED'
    CHECK (psp_status IN ('NOT_STARTED','PENDING','ACTIVE','REJECTED')),
  fee_mode_override TEXT CHECK (fee_mode_override IN ('MERCHANT_ABSORBS','CUSTOMER_SERVICE_FEE')),
  price_guarantee_signed_at TIMESTAMPTZ,
  price_guarantee_revoked_until TIMESTAMPTZ,
  status merchant_status NOT NULL DEFAULT 'DRAFT',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE merchant_slug_redirects (
  old_slug TEXT PRIMARY KEY,
  merchant_id UUID NOT NULL REFERENCES merchants(id)
);

CREATE TABLE merchant_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  type TEXT NOT NULL CHECK (type IN
    ('CR','MUNICIPAL_LICENSE','VAT_CERT','IBAN_LETTER','SIGNATORY_ID','DELIVERY_LICENSE')),
  file_key TEXT NOT NULL,
  expires_on DATE,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
  rejection_reason TEXT,
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ
);

CREATE TABLE branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]{3,60}$'),
  name_ar TEXT NOT NULL,
  location GEOGRAPHY(POINT,4326) NOT NULL,
  city TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT false,
  delivery_enabled BOOLEAN NOT NULL DEFAULT false,
  pickup_enabled BOOLEAN NOT NULL DEFAULT true,
  cod_enabled BOOLEAN NOT NULL DEFAULT true,
  cod_max_halalas INT NOT NULL DEFAULT 30000 CHECK (cod_max_halalas >= 0),
  default_prep_min INT NOT NULL DEFAULT 20 CHECK (default_prep_min BETWEEN 5 AND 180),
  on_timeout TEXT NOT NULL DEFAULT 'EXPIRE' CHECK (on_timeout IN ('EXPIRE','AUTO_ACCEPT')),
  instant_auto_accept BOOLEAN NOT NULL DEFAULT false,
  delivery_confirmation TEXT NOT NULL DEFAULT 'OTP_REQUIRED'
    CHECK (delivery_confirmation IN ('OTP_REQUIRED','TAP_ONLY')),
  paused_until TIMESTAMPTZ,
  last_heartbeat_at TIMESTAMPTZ
);
CREATE INDEX branches_location_gix ON branches USING GIST (location);

CREATE TABLE merchant_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  user_id UUID NOT NULL REFERENCES users(id),
  branch_id UUID REFERENCES branches(id),
  role TEXT NOT NULL CHECK (role IN ('OWNER','MANAGER','CASHIER')),
  pin_hash TEXT,
  permissions_granted TEXT[] NOT NULL DEFAULT '{}',  -- on top of the role preset
  permissions_revoked TEXT[] NOT NULL DEFAULT '{}',
  UNIQUE NULLS NOT DISTINCT (merchant_id, user_id, branch_id),
  CHECK (role = 'OWNER' OR branch_id IS NOT NULL)
);

CREATE TABLE branch_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES branches(id),
  service TEXT NOT NULL DEFAULT 'ALL' CHECK (service IN ('ALL','PICKUP','DELIVERY')),
  weekday SMALLINT NOT NULL CHECK (weekday BETWEEN 0 AND 6), -- 0 = Sunday
  opens TIME NOT NULL,
  closes TIME NOT NULL,          -- closes <= opens means next day
  valid_from DATE,
  valid_to DATE
);

CREATE TABLE delivery_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES branches(id),
  name TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'AUTO_RINGS' CHECK (mode IN ('AUTO_RINGS','CUSTOM')),
  shape TEXT NOT NULL CHECK (shape IN ('CIRCLE','POLYGON')),
  radius_m INT CHECK (radius_m BETWEEN 500 AND 30000),
  polygon GEOGRAPHY(POLYGON,4326),
  min_order_halalas INT NOT NULL DEFAULT 0 CHECK (min_order_halalas >= 0),
  free_delivery_over_halalas INT,
  priority INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  CHECK (mode = 'CUSTOM' OR (shape = 'CIRCLE' AND radius_m % 1000 = 0)), -- 1 km rings in zone_fee_tiers
  CHECK ((shape = 'CIRCLE'  AND radius_m IS NOT NULL AND polygon IS NULL)
      OR (shape = 'POLYGON' AND polygon IS NOT NULL AND radius_m IS NULL))
);
CREATE INDEX delivery_zones_polygon_gix ON delivery_zones USING GIST (polygon);

CREATE TABLE zone_fee_tiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  zone_id UUID NOT NULL REFERENCES delivery_zones(id) ON DELETE CASCADE,
  from_m INT NOT NULL CHECK (from_m >= 0),  -- exclusive, except 0
  to_m INT NOT NULL,                        -- inclusive
  fee_halalas INT NOT NULL CHECK (fee_halalas >= 0),
  CHECK (to_m > from_m),
  UNIQUE (zone_id, from_m)
);

CREATE TABLE peak_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES branches(id),
  weekdays SMALLINT[] NOT NULL,
  starts TIME NOT NULL,
  ends TIME NOT NULL,
  extra_fee_halalas INT NOT NULL DEFAULT 0,
  min_order_halalas INT,
  extra_prep_min INT NOT NULL DEFAULT 0,
  max_distance_m INT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE menu_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  name_ar TEXT NOT NULL,
  name_en TEXT,
  sort INT NOT NULL DEFAULT 0,
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  available_from TIME,
  available_to TIME
);

CREATE TABLE menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  category_id UUID NOT NULL REFERENCES menu_categories(id),
  name_ar TEXT NOT NULL CHECK (char_length(name_ar) BETWEEN 2 AND 60),
  name_en TEXT,
  name_search TEXT NOT NULL,     -- normalized Arabic
  description_ar TEXT CHECK (char_length(description_ar) <= 250),
  description_en TEXT CHECK (char_length(description_en) <= 250),
  price_halalas INT NOT NULL CHECK (price_halalas BETWEEN 50 AND 500000),
  image_key TEXT,
  calories INT NOT NULL CHECK (calories BETWEEN 0 AND 10000),
  sodium_mg INT NOT NULL CHECK (sodium_mg >= 0),
  caffeine_mg INT CHECK (caffeine_mg >= 0),
  allergens TEXT[] NOT NULL DEFAULT '{}',
  allergens_confirmed BOOLEAN NOT NULL DEFAULT false,
  prep_min INT CHECK (prep_min BETWEEN 1 AND 180),  -- NULL = branch default
  sort INT NOT NULL DEFAULT 0,
  is_hidden BOOLEAN NOT NULL DEFAULT false,
  available_from TIME,
  available_to TIME,
  review_status TEXT NOT NULL DEFAULT 'DRAFT'
    CHECK (review_status IN ('DRAFT','PENDING','APPROVED','REJECTED')),
  submitted_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  review_reason TEXT,
  content_version INT NOT NULL DEFAULT 1,  -- reviewer must approve the latest one
  archived_at TIMESTAMPTZ,
  CHECK (review_status <> 'PENDING' OR submitted_at IS NOT NULL),
  CHECK (review_status NOT IN ('APPROVED','REJECTED')
         OR (reviewed_by IS NOT NULL AND reviewed_at IS NOT NULL)),
  CHECK (review_status <> 'REJECTED' OR review_reason IS NOT NULL)
);
CREATE INDEX menu_items_review_queue ON menu_items (submitted_at) WHERE review_status = 'PENDING';

-- Name, description or image edits of an approved item; the live row keeps the old values.
CREATE TABLE menu_item_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID NOT NULL REFERENCES menu_items(id),
  changes JSONB NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING','APPROVED','REJECTED','WITHDRAWN')),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  reason TEXT,
  CHECK (status <> 'REJECTED' OR reason IS NOT NULL)
);
CREATE UNIQUE INDEX one_pending_revision ON menu_item_revisions (item_id) WHERE status = 'PENDING';

-- The only source for customer menus, search, offers, suggestions and order creation.
CREATE VIEW customer_menu_items AS
SELECT * FROM menu_items
WHERE review_status = 'APPROVED' AND NOT is_hidden AND archived_at IS NULL;
CREATE INDEX menu_items_search_gin ON menu_items USING GIN (name_search gin_trgm_ops);

CREATE TABLE scheduled_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID NOT NULL REFERENCES menu_items(id),
  branch_id UUID REFERENCES branches(id),   -- NULL = all branches
  price_halalas INT NOT NULL CHECK (price_halalas BETWEEN 50 AND 500000),
  effective_at TIMESTAMPTZ NOT NULL,
  applied_at TIMESTAMPTZ
);

CREATE TABLE branch_item_overrides (
  branch_id UUID NOT NULL REFERENCES branches(id),
  item_id UUID NOT NULL REFERENCES menu_items(id),
  price_halalas INT CHECK (price_halalas BETWEEN 50 AND 500000),
  out_of_stock BOOLEAN NOT NULL DEFAULT false,
  out_of_stock_until TIMESTAMPTZ,   -- NULL with true = until re-enabled
  PRIMARY KEY (branch_id, item_id)
);

CREATE TABLE modifier_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID NOT NULL REFERENCES menu_items(id),
  parent_modifier_id UUID,          -- one nesting level, enforced in service
  type TEXT NOT NULL CHECK (type IN ('SIZE','CHOICE','ADDON','EXCLUSION')),
  name_ar TEXT NOT NULL,
  name_en TEXT,
  min_select INT NOT NULL DEFAULT 0 CHECK (min_select >= 0),
  max_select INT NOT NULL DEFAULT 1,
  sort INT NOT NULL DEFAULT 0,
  CHECK (max_select >= min_select AND max_select >= 1),
  CHECK (type <> 'SIZE' OR (min_select = 1 AND max_select = 1))
);

CREATE TABLE modifiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES modifier_groups(id),
  name_ar TEXT NOT NULL,
  name_en TEXT,
  price_delta_halalas INT NOT NULL DEFAULT 0 CHECK (price_delta_halalas >= 0),
  price_by_size JSONB,              -- {"<size_modifier_id>": 500}
  calories_delta INT NOT NULL DEFAULT 0,
  max_qty INT NOT NULL DEFAULT 1 CHECK (max_qty BETWEEN 1 AND 10),
  sort INT NOT NULL DEFAULT 0
);
ALTER TABLE modifier_groups ADD CONSTRAINT modifier_groups_parent_fk
  FOREIGN KEY (parent_modifier_id) REFERENCES modifiers(id);

CREATE TABLE branch_modifier_overrides (
  branch_id UUID NOT NULL REFERENCES branches(id),
  modifier_id UUID NOT NULL REFERENCES modifiers(id),
  out_of_stock BOOLEAN NOT NULL DEFAULT false,
  out_of_stock_until TIMESTAMPTZ,
  PRIMARY KEY (branch_id, modifier_id)
);

CREATE TABLE riders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  name TEXT NOT NULL,
  phone TEXT NOT NULL CHECK (phone ~ '^\+9665[0-9]{8}$'),
  national_id_encrypted BYTEA NOT NULL,
  employment TEXT NOT NULL CHECK (employment IN ('MERCHANT_STAFF','CARRIER')),
  carrier_name TEXT,
  carrier_license TEXT,
  vehicle_type TEXT NOT NULL CHECK (vehicle_type IN ('MOTORCYCLE','CAR')),
  plate TEXT NOT NULL,
  driver_card_no TEXT,
  driver_card_expires DATE,
  operating_card_no TEXT,
  operating_card_expires DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  UNIQUE (merchant_id, phone),
  CHECK (employment <> 'CARRIER' OR (carrier_name IS NOT NULL AND carrier_license IS NOT NULL))
);

CREATE TABLE rider_devices (
  phone TEXT PRIMARY KEY CHECK (phone ~ '^\+9665[0-9]{8}$'), -- one active device per rider
  device_id TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('ANDROID','IOS')),
  push_token TEXT,
  is_available BOOLEAN NOT NULL DEFAULT false,
  last_seen_at TIMESTAMPTZ
);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  short_code TEXT NOT NULL,               -- A47, unique per branch per business day
  user_id UUID NOT NULL REFERENCES users(id),
  branch_id UUID NOT NULL REFERENCES branches(id),
  fulfillment TEXT NOT NULL CHECK (fulfillment IN ('DELIVERY','PICKUP')),
  status order_status NOT NULL,
  vehicle JSONB,                          -- curbside snapshot
  customer_arrived_at TIMESTAMPTZ,
  leave_at_door BOOLEAN NOT NULL DEFAULT false,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('MADA','CARD','APPLE_PAY','STC_PAY','COD')),
  payment_status payment_status NOT NULL,
  scheduled_start TIMESTAMPTZ,
  scheduled_end TIMESTAMPTZ,
  promised_from TIMESTAMPTZ,
  promised_to TIMESTAMPTZ,
  accept_deadline TIMESTAMPTZ,
  delivery_location GEOGRAPHY(POINT,4326),
  delivery_address JSONB,
  distance_m INT,
  items_halalas INT NOT NULL CHECK (items_halalas >= 0),
  delivery_fee_halalas INT NOT NULL DEFAULT 0 CHECK (delivery_fee_halalas >= 0),
  service_fee_halalas INT NOT NULL DEFAULT 0 CHECK (service_fee_halalas >= 0),
  total_halalas INT GENERATED ALWAYS AS
    (items_halalas + delivery_fee_halalas + service_fee_halalas) STORED,
  fee_mode TEXT NOT NULL CHECK (fee_mode IN ('MERCHANT_ABSORBS','CUSTOMER_SERVICE_FEE')),
  shortage_preference TEXT NOT NULL DEFAULT 'ASK'
    CHECK (shortage_preference IN ('ASK','REMOVE_ITEM','CANCEL_ORDER')),
  source TEXT NOT NULL DEFAULT 'discovery'
    CHECK (source IN ('qr','link','discovery','reorder')),
  customer_note TEXT,
  delivery_otp_encrypted BYTEA,           -- shown to the customer, so not hashed
  delivery_otp_attempts SMALLINT NOT NULL DEFAULT 0,
  delivered_without_otp BOOLEAN NOT NULL DEFAULT false,
  cancelled_by TEXT CHECK (cancelled_by IN ('CUSTOMER','MERCHANT','ADMIN','SYSTEM')),
  cancel_reason TEXT,
  is_test BOOLEAN NOT NULL DEFAULT false,
  idempotency_key TEXT NOT NULL,
  version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, idempotency_key),
  CHECK (fulfillment = 'PICKUP' OR delivery_location IS NOT NULL),
  CHECK (fulfillment = 'DELIVERY' OR delivery_fee_halalas = 0)
);
CREATE INDEX orders_branch_status_ix ON orders (branch_id, status, created_at DESC);
CREATE INDEX orders_user_ix ON orders (user_id, created_at DESC);
CREATE INDEX orders_deadline_ix ON orders (accept_deadline)
  WHERE status = 'PENDING_ACCEPTANCE';

CREATE TABLE item_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  branch_id UUID REFERENCES branches(id),       -- NULL = all branches
  item_id UUID REFERENCES menu_items(id),
  category_id UUID REFERENCES menu_categories(id),
  percent INT CHECK (percent BETWEEN 5 AND 70),
  amount_halalas INT CHECK (amount_halalas > 0),
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  daily_from TIME,
  daily_to TIME,
  stock INT CHECK (stock >= 0),
  CHECK (num_nonnulls(item_id, category_id) = 1),
  CHECK (num_nonnulls(percent, amount_halalas) = 1),
  CHECK (ends_at > starts_at)
);

CREATE TABLE item_suggestions (
  item_id UUID NOT NULL REFERENCES menu_items(id),
  suggested_item_id UUID NOT NULL REFERENCES menu_items(id),
  sort INT NOT NULL DEFAULT 0,
  PRIMARY KEY (item_id, suggested_item_id),
  CHECK (item_id <> suggested_item_id)
);

CREATE TABLE restaurant_suggestions (
  user_id UUID NOT NULL REFERENCES users(id),
  name_normalized TEXT NOT NULL,
  name TEXT NOT NULL,
  district TEXT,
  city TEXT NOT NULL,
  notify BOOLEAN NOT NULL DEFAULT false,
  merchant_id UUID REFERENCES merchants(id),    -- set once onboarded
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, city, name_normalized)  -- repeats count once
);

CREATE TABLE campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  channel TEXT NOT NULL,
  cost_halalas INT NOT NULL DEFAULT 0,
  target_branch_id UUID REFERENCES branches(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_vehicles (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  model TEXT NOT NULL,
  color TEXT NOT NULL,
  plate_last4 TEXT
);

CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id),
  item_id UUID NOT NULL REFERENCES menu_items(id),
  name_ar TEXT NOT NULL,
  unit_price_halalas INT NOT NULL CHECK (unit_price_halalas >= 0), -- incl. modifiers, after offer
  list_price_halalas INT,                 -- before offer, NULL = no offer
  quantity INT NOT NULL CHECK (quantity BETWEEN 1 AND 50),
  line_total_halalas INT GENERATED ALWAYS AS (unit_price_halalas * quantity) STORED,
  note TEXT CHECK (char_length(note) <= 140),
  removed_at TIMESTAMPTZ,
  replaced_by UUID REFERENCES order_items(id)
);

CREATE TABLE order_item_modifiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_item_id UUID NOT NULL REFERENCES order_items(id),
  modifier_id UUID NOT NULL REFERENCES modifiers(id),
  type TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  price_halalas INT NOT NULL DEFAULT 0,
  quantity INT NOT NULL DEFAULT 1 CHECK (quantity >= 1)
);

CREATE TABLE order_status_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders(id),
  from_status order_status,
  to_status order_status NOT NULL,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('CUSTOMER','MERCHANT','RIDER','ADMIN','SYSTEM')),
  actor_id UUID,
  reason TEXT,
  client_event_id UUID UNIQUE,            -- offline replay dedupe
  occurred_at TIMESTAMPTZ NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE delivery_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id),
  rider_id UUID NOT NULL REFERENCES riders(id),
  channel TEXT NOT NULL DEFAULT 'APP' CHECK (channel IN ('APP','LINK','MANUAL')),
  token_hash TEXT,                        -- LINK only; one link may cover up to 4 orders
  opened_at TIMESTAMPTZ,
  device_id TEXT,
  expires_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  proof_photo_key TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (channel <> 'LINK' OR (token_hash IS NOT NULL AND expires_at IS NOT NULL))
);
CREATE INDEX delivery_assignments_token_ix ON delivery_assignments (token_hash);
CREATE UNIQUE INDEX one_active_assignment ON delivery_assignments (order_id)
  WHERE revoked_at IS NULL AND completed_at IS NULL;

CREATE TABLE rider_locations (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  assignment_id UUID NOT NULL REFERENCES delivery_assignments(id),
  location GEOGRAPHY(POINT,4326) NOT NULL,
  accuracy_m REAL CHECK (accuracy_m <= 100),
  recorded_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX rider_locations_ix ON rider_locations (assignment_id, recorded_at DESC);

CREATE TABLE plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  price_halalas INT NOT NULL CHECK (price_halalas >= 0),  -- excl. VAT
  extra_branch_halalas INT NOT NULL DEFAULT 0,
  interval_months INT NOT NULL CHECK (interval_months IN (1,12)),
  order_fee_halalas INT NOT NULL DEFAULT 0 CHECK (order_fee_halalas >= 0), -- excl. VAT
  order_fee_cap_halalas INT,              -- per month, NULL = no cap
  duration_months INT,                    -- 6 for LAUNCH_6M, NULL = renews
  order_threshold INT,                    -- optional, unused at launch
  is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE merchant_price_overrides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  price_halalas INT CHECK (price_halalas >= 0),          -- excl. VAT, NULL = plan default
  order_fee_halalas INT CHECK (order_fee_halalas >= 0),  -- excl. VAT, NULL = plan default
  valid DATERANGE NOT NULL,
  reason TEXT NOT NULL,
  created_by UUID NOT NULL REFERENCES users(id),
  CHECK (num_nonnulls(price_halalas, order_fee_halalas) >= 1),
  EXCLUDE USING GIST (merchant_id WITH =, valid WITH &&)
);

CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  plan_id UUID NOT NULL REFERENCES plans(id),
  status subscription_status NOT NULL,
  price_halalas INT NOT NULL,             -- locked at signup
  order_fee_halalas INT NOT NULL DEFAULT 0, -- locked at signup
  launch_ends_at TIMESTAMPTZ,
  next_plan_id UUID REFERENCES plans(id),
  next_plan_accepted_at TIMESTAMPTZ,      -- explicit consent, no auto-convert
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  past_due_since TIMESTAMPTZ,
  payment_token TEXT,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX one_live_subscription ON subscriptions (merchant_id)
  WHERE status <> 'CANCELLED';

CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES subscriptions(id),
  type TEXT NOT NULL CHECK (type IN ('TAX_INVOICE','CREDIT_NOTE')),
  original_invoice_id UUID REFERENCES invoices(id),
  number TEXT NOT NULL UNIQUE,
  icv BIGINT NOT NULL UNIQUE,             -- ZATCA invoice counter
  kind TEXT NOT NULL CHECK (kind IN ('ORDER_FEES','SUBSCRIPTION')),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  order_count INT,
  net_halalas INT NOT NULL,
  vat_halalas INT NOT NULL,
  total_halalas INT GENERATED ALWAYS AS (net_halalas + vat_halalas) STORED,
  zatca_uuid UUID NOT NULL UNIQUE,
  zatca_status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (zatca_status IN ('PENDING','CLEARED','REJECTED')),
  previous_hash TEXT NOT NULL,
  invoice_hash TEXT NOT NULL,
  xml_key TEXT,
  pdf_key TEXT,
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','PAID','CREDITED')),
  due_at TIMESTAMPTZ NOT NULL,
  paid_at TIMESTAMPTZ,
  CHECK (type = 'TAX_INVOICE' OR original_invoice_id IS NOT NULL)
);

CREATE TABLE order_fee_charges (
  order_id UUID PRIMARY KEY REFERENCES orders(id),  -- one fee per order
  subscription_id UUID NOT NULL REFERENCES subscriptions(id),
  amount_halalas INT NOT NULL CHECK (amount_halalas >= 0),
  completed_at TIMESTAMPTZ NOT NULL,      -- decides the billing month, Asia/Riyadh
  reversed_at TIMESTAMPTZ,
  invoice_id UUID REFERENCES invoices(id),
  credit_note_id UUID REFERENCES invoices(id)
);
CREATE INDEX order_fee_unbilled_ix ON order_fee_charges (subscription_id, completed_at)
  WHERE invoice_id IS NULL AND reversed_at IS NULL;

CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES orders(id),
  invoice_id UUID REFERENCES invoices(id),
  parent_id UUID REFERENCES transactions(id),
  type TEXT NOT NULL CHECK (type IN ('AUTHORIZE','CAPTURE','CHARGE','VOID','REFUND','CHARGEBACK','COD')),
  status TEXT NOT NULL CHECK (status IN ('PENDING','SUCCEEDED','FAILED')),
  provider TEXT NOT NULL,
  provider_ref TEXT,
  amount_halalas INT NOT NULL CHECK (amount_halalas > 0),
  gateway_fee_halalas INT,
  gateway_fee_vat_halalas INT,
  platform_commission_halalas INT NOT NULL DEFAULT 0
    CHECK (order_id IS NULL OR platform_commission_halalas = 0),
  settlement_ref TEXT,
  settled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (num_nonnulls(order_id, invoice_id) = 1),
  UNIQUE (provider, provider_ref, type)
);

CREATE TABLE ledger_entries (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  transaction_id UUID NOT NULL REFERENCES transactions(id),
  account TEXT NOT NULL,
  debit_halalas INT NOT NULL DEFAULT 0 CHECK (debit_halalas >= 0),
  credit_halalas INT NOT NULL DEFAULT 0 CHECK (credit_halalas >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK ((debit_halalas = 0) <> (credit_halalas = 0))
);

CREATE TABLE ratings (
  order_id UUID PRIMARY KEY REFERENCES orders(id),
  food SMALLINT NOT NULL CHECK (food BETWEEN 1 AND 5),
  delivery SMALLINT CHECK (delivery BETWEEN 1 AND 5),
  pickup SMALLINT CHECK (pickup BETWEEN 1 AND 5),
  tags TEXT[] NOT NULL DEFAULT '{}',
  comment TEXT CHECK (char_length(comment) <= 500),
  merchant_reply TEXT,
  hidden_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (num_nonnulls(delivery, pickup) <= 1)
);

CREATE TABLE complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id),
  reason TEXT NOT NULL CHECK (reason IN
    ('MISSING_ITEM','WRONG_ITEM','QUALITY','LATE','NOT_RECEIVED','RIDER_CONDUCT',
     'PRICE_MISMATCH','PAYMENT','FOOD_SAFETY')),
  priority TEXT NOT NULL CHECK (priority IN ('URGENT','HIGH','NORMAL')),
  status TEXT NOT NULL DEFAULT 'WITH_MERCHANT'
    CHECK (status IN ('WITH_MERCHANT','ESCALATED','RESOLVED','REJECTED','APPEALED')),
  description TEXT,
  photo_keys TEXT[] NOT NULL DEFAULT '{}',
  refund_halalas INT,
  due_at TIMESTAMPTZ NOT NULL,
  resolved_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE favorites (
  user_id UUID NOT NULL REFERENCES users(id),
  branch_id UUID NOT NULL REFERENCES branches(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, branch_id)
);

CREATE TABLE qr_scans (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  branch_id UUID REFERENCES branches(id),
  opened_in TEXT NOT NULL CHECK (opened_in IN ('APP','WEB')),
  src TEXT NOT NULL CHECK (src IN ('bag','receipt','table','instagram','whatsapp','other')),
  device_hash TEXT,
  user_id UUID REFERENCES users(id),
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE webhook_events (
  provider TEXT NOT NULL,
  event_id TEXT NOT NULL,
  payload JSONB NOT NULL,
  processed_at TIMESTAMPTZ,
  PRIMARY KEY (provider, event_id)
);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_log (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  before JSONB,
  after JSONB,
  ip INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

السلال المؤقتة ورموز OTP والجلسات تُخزن في Redis بمدد انتهاء، ولا تدخل قاعدة البيانات الأساسية.

**إقفال الشهر:** استعلام رسوم الشهر السابق للاشتراك `$1`، حيث `$2` أول يوم من الشهر:

```sql
SELECT count(*) AS order_count,
       coalesce(sum(amount_halalas), 0) AS net_halalas,
       round(coalesce(sum(amount_halalas), 0) * 0.15)::int AS vat_halalas
FROM order_fee_charges
WHERE subscription_id = $1 AND invoice_id IS NULL AND reversed_at IS NULL
  AND completed_at >= ($2::date::timestamp AT TIME ZONE 'Asia/Riyadh')
  AND completed_at <  (($2::date + interval '1 month') AT TIME ZONE 'Asia/Riyadh');
```

## 9.5 استعلام النطاق والرسوم

الزونات التلقائية تُخزن دائرة واحدة وشريحة لكل كيلومتر، فيعمل الاستعلام نفسه للطريقتين.

المدخلات: `$1` الفرع، `$2` خط الطول، `$3` خط العرض. عدم وجود نتيجة يعني «استلام فقط».

```sql
WITH d AS (
  SELECT b.id,
         ST_SetSRID(ST_MakePoint($2, $3), 4326)::geography AS pt,
         ST_Distance(b.location, ST_SetSRID(ST_MakePoint($2, $3), 4326)::geography) AS m
  FROM branches b WHERE b.id = $1 AND b.delivery_enabled
)
SELECT z.id AS zone_id, round(d.m)::int AS distance_m,
       z.min_order_halalas, t.fee_halalas
FROM d
JOIN delivery_zones z ON z.branch_id = d.id AND z.is_active
 AND ( (z.shape = 'CIRCLE'  AND d.m <= z.radius_m)
    OR (z.shape = 'POLYGON' AND ST_Covers(z.polygon, d.pt)) )
JOIN zone_fee_tiers t ON t.zone_id = z.id
 AND d.m <= t.to_m AND (d.m > t.from_m OR t.from_m = 0)
ORDER BY z.priority DESC, t.fee_halalas ASC
LIMIT 1;
```

## 9.6 واجهات API الأساسية

كل المسارات تحت `/v1`، بصيغة JSON، وأخطاء موحدة: `{"code","message_ar","message_en","details"}`. عمليات الإنشاء والدفع تتطلب ترويسة `Idempotency-Key`.

| الطريقة والمسار | المستخدم | الوظيفة |
|---|---|---|
| `POST /auth/otp/request` و`POST /auth/otp/verify` | الجميع | الدخول |
| `GET /branches?lat&lng&mode&filters` | عميل | الاكتشاف |
| `GET /search?q&lat&lng&type` | عميل | مطاعم ووجبات |
| `GET /m/{merchant}?lat&lng` | عميل، التطبيق والموقع | التاجر وفروعه والفرع الأقرب |
| `PUT /admin/pricing/defaults` | المالك | السعر الافتراضي ونطاق سريانه |
| `PUT /admin/merchants/{id}/price-override` | المالك | سعر خاص لمطعم |
| `GET /branches/{slug}/menu` | عميل | المنيو والتوفر |
| `POST /quotes` | عميل | التحقق من السلة وحساب المبالغ والموعد |
| `POST /orders` | عميل | إنشاء من `quote_id` صالح 5 دقائق |
| `GET /orders/{id}` | عميل | التفاصيل والتتبع |
| `POST /orders/{id}/cancel` | عميل | إلغاء أو طلب إلغاء |
| `POST /orders/{id}/modification-response` | عميل | الرد على نفاد صنف |
| `POST /orders/{id}/rating` و`POST /orders/{id}/complaints` | عميل | التقييم والشكوى |
| `POST /merchant/orders/{id}/accept` | مطعم | القبول وزمن التجهيز |
| `POST /merchant/orders/{id}/reject` | مطعم | الرفض بسبب |
| `POST /merchant/orders/{id}/transitions` | مطعم | تغيير الحالة، ويقبل دفعات دون اتصال |
| `POST /merchant/orders/{id}/shortage` | مطعم | بلاغ نفاد وبدائل |
| `POST /merchant/orders/{id}/assign` | مطعم | إسناد مندوب وإصدار رابط |
| `PUT /merchant/branches/{id}/items/{itemId}/availability` | مطعم | نافد ومتاح |
| `PUT /merchant/branches/{id}/zones` | مطعم | النطاقات والشرائح |
| `POST /merchant/branches/{id}/pause` و`POST /merchant/heartbeat` | مطعم | الإيقاف والنبض |
| `GET /merchant/reports/sales` و`GET /merchant/settlements` | مطعم | التقارير |
| `GET /rider/tasks` و`PUT /rider/availability` | مندوب، التطبيق | مهامي وتوفري |
| `GET /rider/tasks/{token}` | مندوب، التطبيق بمعرف المهمة والرابط بالرمز | المهمة |
| `POST /rider/tasks/{token}/events` | مندوب | استلام، وصول، تسليم بالرمز، مشكلة |
| `POST /rider/tasks/{token}/locations` | مندوب | دفعة نقاط |
| `POST /rider/tasks/{token}/call` | مندوب | رقم الاتصال مع التسجيل |
| `POST /webhooks/payments/{provider}` | مزود الدفع | أحداث الدفع |
| `POST /merchant/items/{id}/submit` | تاجر | إرسال المنتج للموافقة |
| `GET /admin/item-reviews` | إدارة | قائمة المنتجات المعلقة |
| `POST /admin/item-reviews/decision` | إدارة | موافقة أو رفض، فردي أو جماعي، مع `content_version` |
| `POST /admin/merchants/{id}/decision` | إدارة | الاعتماد |
| `GET /merchant/billing/current` | مطعم | الرسم المتراكم والمدة المتبقية |
| `POST /merchant/billing/accept-plan` | مطعم | الموافقة على الاشتراك بعد 6 أشهر |
| `POST /admin/subscriptions/{id}/extend` | إدارة | التمديد |

قنوات WebSocket: `branch:{id}:orders`، `order:{id}`، `branch:{id}:menu`. عند إعادة الاتصال يجلب العميل الحالة كاملة عبر REST، ولا يعتمد على الأحداث الفائتة.

**مثال `POST /quotes`:**

```json
{
  "branch_slug": "shawarma-alaseel",
  "fulfillment": "DELIVERY",
  "location": {"lat": 24.7743, "lng": 46.7386},
  "items": [
    {"item_id": "itm_arabi", "quantity": 2,
     "modifiers": [{"id": "mod_large", "qty": 1}, {"id": "mod_cheese", "qty": 1},
                   {"id": "mod_no_onion", "qty": 1}]},
    {"item_id": "itm_hummus", "quantity": 1, "modifiers": []},
    {"item_id": "itm_cola", "quantity": 2, "modifiers": []},
    {"item_id": "itm_garlic_family", "quantity": 1, "modifiers": []}
  ]
}
```

**الرد:**

```json
{
  "quote_id": "q_01", "expires_in_sec": 300,
  "distance_m": 3200,
  "items_halalas": 10000, "delivery_fee_halalas": 800, "service_fee_halalas": 0,
  "total_halalas": 10800, "min_order_halalas": 3000,
  "eta_min": 35, "eta_max": 45,
  "payment_methods": ["APPLE_PAY", "MADA", "CARD", "STC_PAY", "COD"],
  "changes": []
}
```

المعرفات المختصرة في المثال للتوضيح، والمعرفات الفعلية UUID.

## 9.7 الخدمات الخارجية

| الخدمة | الاختيار الأول | البديل | عند التعطل |
|---|---|---|---|
| خرائط وعناوين | Google Maps SDK و Places | Mapbox | الدبوس يعمل يدويًا، والمسافة تُحسب داخليًا في PostGIS |
| ملاحة المندوب | رابط Google Maps | Apple Maps | عرض الإحداثيات والوصف |
| الدفع والتقسيم | Moyasar، بعد اختبار 7.3 | Tap أو HyperPay | إخفاء الوسيلة وإتاحة COD |
| SMS و OTP | مزود محلي مثل Unifonic | مزود ثانٍ جاهز | تحويل تلقائي بعد فشل 3 رسائل متتالية |
| واتساب | WhatsApp Business API لرموز OTP | SMS | القناة الأخرى |
| Push | FCM و APNs | لا بديل | SMS للأحداث الحرجة |
| Deferred Deep Link | AppsFlyer أو Branch | إعادة المسح | رسالة «امسح الرمز مجددًا» |
| الفوترة الإلكترونية | مزود معتمد متوافق مع فاتورة | ربط مباشر في P2 | طابور إعادة محاولة |
| الأعطال والمراقبة | Sentry و Prometheus و Grafana | خدمة سحابية مكافئة | لا أثر على الطلب |

**قيد زمني مبكر:** تسجيل اسم مرسل SMS وقوالب الرسائل لدى هيئة الاتصالات عبر المزود قد يستغرق نحو أسبوعين، فيبدأ في الأسبوع الأول من المشروع. ويجب أن يكون نطاق الروابط ثابتًا داخل القوالب المسجلة.

</div>
