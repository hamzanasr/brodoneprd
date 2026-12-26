<div dir="rtl">

# 9. هيكل قاعدة البيانات والربط التقني (Database Schema & Integrations)

## 9.1 المعمارية المقترحة

**القرار: Modular Monolith** في MVP، بوحدات منفصلة الحدود: `identity`, `merchants`, `catalog`, `zones`, `orders`, `payments`, `subscriptions`, `notifications`, `support`. وتُضاف في 1.2: `growth`, `integrations`, `assistant`. السبب أن فريقًا صغيرًا وحجمًا متوقعًا بآلاف الطلبات يوميًا لا يبرران تكلفة الخدمات المصغرة. كل وحدة تملك جداولها ولا تقرأ غيرها إلا عبر واجهتها، ليسهل الفصل لاحقًا.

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
| `restaurant_suggestions`, `campaigns` | النمو | تابعة للعميل أو الإدارة | الاقتراح يُحسب مرة لكل عميل |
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
    ('CR','MUNICIPAL_LICENSE','VAT_CERT','IBAN_LETTER','SIGNATORY_ID',
     'OWN_TRANSPORT_LICENSE','HOME_DELIVERY_PERMIT')),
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
  health_cert_expires DATE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  UNIQUE (merchant_id, phone),
  CHECK (employment <> 'CARRIER' OR (carrier_name IS NOT NULL AND carrier_license IS NOT NULL)),
  CHECK (employment = 'CARRIER' OR vehicle_type = 'CAR')  -- no clear legal route for own motorcycles (D3)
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
  delivery_otp_encrypted BYTEA,           -- shown to the customer, so not hashed; also the pickup code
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
  token_hash TEXT,                        -- LINK only; more than one order needs TRIP_ORDERS_MAX > 1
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
  order_fee_halalas INT NOT NULL DEFAULT 100 CHECK (order_fee_halalas >= 0), -- excl. VAT, on every plan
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
  order_fee_halalas INT NOT NULL DEFAULT 100, -- locked at signup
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
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  order_count INT,
  -- one monthly invoice holds all three lines, excl. VAT
  order_fees_halalas INT NOT NULL DEFAULT 0,
  subscription_halalas INT NOT NULL DEFAULT 0,
  messages_halalas INT NOT NULL DEFAULT 0,
  net_halalas INT GENERATED ALWAYS AS
    (order_fees_halalas + subscription_halalas + messages_halalas) STORED,
  vat_halalas INT NOT NULL,
  total_halalas INT GENERATED ALWAYS AS
    (order_fees_halalas + subscription_halalas + messages_halalas + vat_halalas) STORED,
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
  completed_at TIMESTAMPTZ NOT NULL,      -- decides which monthly invoice it joins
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

**إقفال الشهر:** يعمل في آخر يوم من الشهر الساعة 23:55. يجمع رسوم الطلبات غير المفوترة للاشتراك `$1` حتى لحظة الإقفال `$2`، فلا يضيع طلب اكتمل بعد الإقفال السابق. ثم يُضاف الاشتراك والرسائل، وتُحسب الضريبة على المجموع:

```sql
SELECT count(*) AS order_count,
       coalesce(sum(amount_halalas), 0) AS order_fees_halalas
FROM order_fee_charges
WHERE subscription_id = $1 AND invoice_id IS NULL AND reversed_at IS NULL
  AND completed_at < $2;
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
| `POST /merchant/orders/{id}/accept` | مطعم | القبول وزمن التجهيز. من تطبيق التاجر فقط، وجلسة الويب تُرفض بالرمز 403، وكذلك الرفض وتغيير الحالة |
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
| شركات التوصيل (1.1) | تُختار بعد عروض مكتوبة (20.2) | شركة ثانية لكل مطعم | `ORD-15`، ثم الاستلام من الفرع |
| مكالمة تنبيه المطعم | مزود محلي للرسائل والمكالمات | SMS | SMS وحدها |
| رمز التحقق SMS | فورجوالي (4jawaly) | مزود رسائل ثانٍ جاهز | تحويل تلقائي بعد فشل 3 رسائل متتالية |
| رمز التحقق واتساب | فورجوالي (4jawaly) | SMS | القناة الأخرى |
| الإشعارات | OneSignal، ويرسل عبر FCM و APNs | SMS للأحداث الحرجة | SMS للأحداث الحرجة |
| الروابط ومصدر التثبيت | Adjust | إعادة المسح | رسالة «امسح الرمز مجددًا»، والمصدر «غير معروف» |
| الفوترة الإلكترونية | مزود معتمد متوافق مع فاتورة | ربط مباشر في P2 | طابور إعادة محاولة |
| تحليل الاستخدام | PostHog | السجل الداخلي `analytics_events` | طابور 24 ساعة، ولا أثر على الطلب |
| محرك الولاء (1.2) | OpenLoyalty، بعد اختبار 14.2 | قواعد لدينا | يكتمل الطلب، ويُضاف الختم لاحقًا |
| تقارير المساعد الخارجي (1.2) | خادم MCP نبنيه (14.10) | لوحة الإدارة | لوحة الإدارة تعمل كالمعتاد |
| بطاقات المحفظة (1.2) | Apple Wallet وGoogle Wallet بحساب Brodone | بطاقة ويب | الأختام صحيحة لدينا، ويُعاد التحديث حتى 24 ساعة |
| النموذج اللغوي (1.2) | يُختار باختبار 15.11 | مزود ثانٍ خلف الواجهة نفسها | «المساعد غير متاح»، والتقارير تعمل |
| الأعطال والمراقبة | Sentry و Prometheus و Grafana | خدمة سحابية مكافئة | لا أثر على الطلب |

**قيد زمني مبكر:** تسجيل اسم مرسل SMS وقوالب الرسائل لدى هيئة الاتصالات عبر المزود قد يستغرق نحو أسبوعين، فيبدأ في الأسبوع الأول من المشروع. ويجب أن يكون نطاق الروابط ثابتًا داخل القوالب المسجلة.

## 9.8 جداول النمو والربط والذكاء

الجداول التالية تكمل 9.4. **تُنشأ في 1.0:** `consents`, `tracking_links`, `attribution_touches`, `analytics_events`, `platform_integrations`, `integration_deliveries` وأعمدة المصدر في `orders`. والبقية مع إصدار ميزتها.

| الجدول | الغرض | قاعدة مهمة |
|---|---|---|
| `consents` | سجل كل موافقة وسحب | إضافة فقط، وآخر سجل هو الساري |
| `tracking_links` | الروابط القصيرة والمؤثرون | الرمز فريد داخل التاجر |
| `attribution_touches` | لمسات المصدر | صالحة 7 أيام |
| `analytics_events` | قاموس الأحداث `TRK-01` | مقسم شهريًا، و`analytics_event_keys` يمنع تكرار الحدث حتى لو اختلف وقته |
| `coupons`, `coupon_redemptions` | كوبونات `MER-11` ودعوة صديق | استخدام واحد للطلب |
| `merchant_customers` | ملف العميل لدى التاجر وشريحته | الجوال يُقرأ من `users` ولا يُنسخ، فيختفي بحذف الحساب |
| `loyalty_programs`, `loyalty_cards`, `loyalty_ledger` | الأختام والنقاط | الرصيد مجموع القيود، ولا يُعدّل مباشرة |
| `marketing_campaigns`, `campaign_recipients` | الحملات ونتائجها | العميل مرة واحدة في الحملة |
| `platform_integrations`, `integration_deliveries` | أدوات Brodone الخارجية وإرسال الأحداث | للمالك وحده، والمفاتيح مشفرة |
| `ad_spend_daily` | الإنفاق اليومي | سجل واحد لكل قناة ويوم |
| `ai_interactions` | الأسئلة والتكلفة والتقييم | دون بيانات شخصية |
| `merchant_tools` | حالة كل أداة وإعدادها لدى التاجر | سجل واحد لكل أداة |
| `visit_stamps` | أختام الزيارة | ليست طلبًا، ولا تدخل في الرسوم |
| `stamp_boosts` | ساعات الأختام المضاعفة | الفترة المنتهية تبقى للمراجعة |
| `wallet_passes`, `wallet_devices` | بطاقات المحفظة وأجهزتها | الرمز عشوائي، وليس الجوال |
| `branch_screens` | شاشات الفرع | رمز الربط لمرة واحدة، ويُحفظ مشفرًا |
| `designs` | تصاميم المنشورات | رابط تتبع واحد لكل تصميم |

```sql
ALTER TABLE menu_items ADD COLUMN cost_halalas INT CHECK (cost_halalas >= 0); -- ex-VAT, owner only
ALTER TABLE branches ADD COLUMN max_orders_per_slot INT CHECK (max_orders_per_slot > 0); -- NULL = unlimited

CREATE TABLE consents (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  anonymous_id TEXT,
  merchant_id UUID REFERENCES merchants(id),
  purpose TEXT NOT NULL CHECK (purpose IN
    ('ANALYTICS','ADS_MEASUREMENT','PLATFORM_MARKETING','MERCHANT_MARKETING')),
  granted BOOLEAN NOT NULL,
  text_version TEXT NOT NULL,
  surface TEXT NOT NULL,                  -- where it was asked
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (user_id IS NOT NULL OR anonymous_id IS NOT NULL),
  CHECK ((purpose LIKE 'MERCHANT%') = (merchant_id IS NOT NULL))
);
CREATE INDEX consents_latest_ix ON consents (user_id, merchant_id, purpose, id DESC);

CREATE TABLE tracking_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  code TEXT NOT NULL CHECK (code ~ '^[a-z0-9]{6}$'),
  placement TEXT NOT NULL,
  campaign_name TEXT,
  target JSONB NOT NULL DEFAULT '{}',     -- branch, item or offer
  cost_halalas INT NOT NULL DEFAULT 0 CHECK (cost_halalas >= 0),
  archived_at TIMESTAMPTZ,                -- archived links keep working
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (merchant_id, code)
);

CREATE TABLE coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  code TEXT NOT NULL CHECK (code ~ '^[A-Z0-9]{3,20}$'),
  percent INT CHECK (percent BETWEEN 1 AND 100),
  amount_halalas INT CHECK (amount_halalas > 0),
  max_discount_halalas INT CHECK (max_discount_halalas > 0),
  min_order_halalas INT NOT NULL DEFAULT 0 CHECK (min_order_halalas >= 0),
  audience TEXT NOT NULL DEFAULT 'ALL' CHECK (audience IN ('ALL','NEW','LAPSED_30D','SEGMENT','REFERRAL')),
  max_uses INT CHECK (max_uses > 0),
  max_uses_per_user INT NOT NULL DEFAULT 1 CHECK (max_uses_per_user > 0),
  tracking_link_id UUID REFERENCES tracking_links(id),  -- influencer code
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  stopped_at TIMESTAMPTZ,
  UNIQUE (merchant_id, code),
  CHECK (num_nonnulls(percent, amount_halalas) = 1),
  CHECK (ends_at > starts_at)
);

CREATE TABLE marketing_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'ONE_OFF' CHECK (kind IN ('ONE_OFF','AUTOMATION')),
  trigger_key TEXT,                       -- WELCOME, ABANDONED_CART, WIN_BACK...
  channel TEXT NOT NULL CHECK (channel IN ('PUSH','SMS','WHATSAPP','EMAIL')),
  segment JSONB NOT NULL,
  coupon_id UUID REFERENCES coupons(id),
  content JSONB NOT NULL,
  holdout_percent INT NOT NULL DEFAULT 10 CHECK (holdout_percent BETWEEN 0 AND 50),
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN
    ('DRAFT','IN_REVIEW','REJECTED','SCHEDULED','SENDING','SENT','CANCELLED','STOPPED','ACTIVE','PAUSED')),
  unit_price_halalas NUMERIC(10,2) NOT NULL DEFAULT 0,  -- ex-VAT, frozen on approval
  scheduled_at TIMESTAMPTZ,
  suggested_by_ai BOOLEAN NOT NULL DEFAULT false,
  created_by UUID NOT NULL REFERENCES users(id),
  approved_by UUID REFERENCES users(id),  -- a person, always
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK ((kind = 'AUTOMATION') = (trigger_key IS NOT NULL)),
  CHECK (status NOT IN ('SCHEDULED','SENDING','SENT','ACTIVE') OR approved_by IS NOT NULL)
);

CREATE TABLE attribution_touches (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  anonymous_id TEXT NOT NULL,
  user_id UUID REFERENCES users(id),
  channel TEXT NOT NULL,
  tracking_link_id UUID REFERENCES tracking_links(id),
  campaign_id UUID REFERENCES marketing_campaigns(id),
  utm JSONB NOT NULL DEFAULT '{}',
  click_ids JSONB,                        -- stored only with ADS_MEASUREMENT consent
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX touches_lookup_ix ON attribution_touches (merchant_id, user_id, occurred_at DESC);

ALTER TABLE orders
  ADD COLUMN gross_items_halalas INT CHECK (gross_items_halalas >= 0),  -- before any discount
  ADD COLUMN offer_discount_halalas INT NOT NULL DEFAULT 0 CHECK (offer_discount_halalas >= 0),
  ADD COLUMN coupon_discount_halalas INT NOT NULL DEFAULT 0 CHECK (coupon_discount_halalas >= 0),
  ADD COLUMN reward_discount_halalas INT NOT NULL DEFAULT 0 CHECK (reward_discount_halalas >= 0),
  ADD COLUMN coupon_id UUID REFERENCES coupons(id),
  ADD COLUMN touch_id BIGINT REFERENCES attribution_touches(id),
  ADD COLUMN attribution_channel TEXT NOT NULL DEFAULT 'unknown',       -- frozen at creation
  ADD CONSTRAINT one_benefit_per_order
    CHECK (coupon_discount_halalas = 0 OR reward_discount_halalas = 0),
  ADD CONSTRAINT items_are_net_of_discounts
    CHECK (gross_items_halalas IS NULL OR items_halalas = gross_items_halalas
      - offer_discount_halalas - coupon_discount_halalas - reward_discount_halalas);

CREATE TABLE coupon_redemptions (
  order_id UUID PRIMARY KEY REFERENCES orders(id),
  coupon_id UUID NOT NULL REFERENCES coupons(id),
  user_id UUID NOT NULL REFERENCES users(id),
  device_hash TEXT,
  card_fingerprint TEXT,
  released_at TIMESTAMPTZ,                -- set on full cancellation
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE analytics_events (
  event_id TEXT NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  name TEXT NOT NULL,
  merchant_id UUID,
  branch_id UUID,
  order_id UUID,
  user_id UUID,
  anonymous_id TEXT NOT NULL,
  touch_id BIGINT,
  value_halalas INT,
  properties JSONB NOT NULL DEFAULT '{}',
  consent JSONB NOT NULL,
  PRIMARY KEY (event_id, occurred_at)
) PARTITION BY RANGE (occurred_at);
-- A partitioned key cannot make event_id unique on its own. Insert here first, in the
-- same transaction; a conflict means the event was already counted. Purged after 30 days.
CREATE TABLE analytics_event_keys (
  event_id TEXT PRIMARY KEY,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX events_merchant_ix ON analytics_events (merchant_id, name, occurred_at);

CREATE TABLE merchant_customers (
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  user_id UUID NOT NULL REFERENCES users(id),
  first_order_at TIMESTAMPTZ,             -- NULL until the first app order
  last_order_at TIMESTAMPTZ,
  orders_count INT NOT NULL DEFAULT 0 CHECK (orders_count >= 0),
  visits_count INT NOT NULL DEFAULT 0 CHECK (visits_count >= 0),
  last_visit_at TIMESTAMPTZ,
  orders_90d INT NOT NULL DEFAULT 0,
  spent_halalas BIGINT NOT NULL DEFAULT 0,
  segment TEXT NOT NULL CHECK (segment IN ('NEW','LOYAL','ACTIVE','AT_RISK','LOST','BRANCH_ONLY')),
  note TEXT CHECK (char_length(note) <= 200),
  computed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (merchant_id, user_id),
  CHECK (orders_count + visits_count > 0),
  CHECK ((orders_count > 0) = (first_order_at IS NOT NULL)),
  CHECK ((segment = 'BRANCH_ONLY') = (orders_count = 0))
);

CREATE TABLE loyalty_programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  type TEXT NOT NULL CHECK (type IN ('STAMPS','POINTS')),
  min_order_halalas INT NOT NULL DEFAULT 0 CHECK (min_order_halalas >= 0),
  stamps_required INT CHECK (stamps_required BETWEEN 3 AND 20),
  rewards JSONB NOT NULL,
  expiry_days INT NOT NULL DEFAULT 180 CHECK (expiry_days BETWEEN 90 AND 365),
  starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  closing_at TIMESTAMPTZ,                 -- 30-day wind-down
  CHECK ((type = 'STAMPS') = (stamps_required IS NOT NULL))
);
CREATE UNIQUE INDEX one_open_program ON loyalty_programs (merchant_id) WHERE closing_at IS NULL;

CREATE TABLE loyalty_cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES loyalty_programs(id),
  user_id UUID NOT NULL REFERENCES users(id),
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (program_id, user_id)
);

CREATE TABLE loyalty_ledger (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  card_id UUID NOT NULL REFERENCES loyalty_cards(id),
  order_id UUID REFERENCES orders(id),
  kind TEXT NOT NULL CHECK (kind IN ('EARN','REDEEM','REVERSE','BONUS','EXPIRE')),
  delta INT NOT NULL CHECK (delta <> 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (order_id, kind)                 -- an order earns, redeems or reverses once
);

CREATE TABLE campaign_recipients (
  campaign_id UUID NOT NULL REFERENCES marketing_campaigns(id),
  user_id UUID NOT NULL REFERENCES users(id),
  run_key TEXT NOT NULL DEFAULT 'once',   -- automations may reach a customer again later
  status TEXT NOT NULL CHECK (status IN
    ('HOLDOUT','SKIPPED_CAP','SKIPPED_CONSENT','QUEUED','SENT','DELIVERED','OPENED','FAILED')),
  provider_message_id TEXT,
  billed_halalas NUMERIC(10,2) NOT NULL DEFAULT 0,
  sent_at TIMESTAMPTZ,
  PRIMARY KEY (campaign_id, user_id, run_key)
);
CREATE INDEX recipients_cap_ix ON campaign_recipients (user_id, sent_at DESC);

CREATE TABLE platform_integrations (       -- owned by Brodone, never by a merchant
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL UNIQUE CHECK (provider IN
    ('4JAWALY','ONESIGNAL','ADJUST','POSTHOG','OPENLOYALTY')),
  status TEXT NOT NULL DEFAULT 'PENDING_TEST' CHECK (status IN
    ('PENDING_TEST','ACTIVE','ERROR','PAUSED')),   -- no row = NOT_CONNECTED
  public_config JSONB NOT NULL,           -- app or project id
  secret_encrypted BYTEA,
  secret_last4 TEXT CHECK (char_length(secret_last4) <= 4),
  last_event_at TIMESTAMPTZ,
  last_error TEXT,
  connected_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE integration_deliveries (
  integration_id UUID NOT NULL REFERENCES platform_integrations(id) ON DELETE CASCADE,
  event_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING','SENT','FAILED','DROPPED')),
  attempts SMALLINT NOT NULL DEFAULT 0,
  response TEXT,
  next_attempt_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (integration_id, event_id)  -- never sent twice
);

CREATE TABLE ad_spend_daily (
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  channel TEXT NOT NULL,
  day DATE NOT NULL,
  spend_halalas INT NOT NULL CHECK (spend_halalas >= 0),
  origin TEXT NOT NULL CHECK (origin IN ('MANUAL','CSV')),
  PRIMARY KEY (merchant_id, channel, day)
);

CREATE TABLE ai_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID REFERENCES merchants(id),  -- NULL for platform tools
  user_id UUID NOT NULL REFERENCES users(id),
  tool TEXT NOT NULL,
  question TEXT,
  metrics_used JSONB NOT NULL DEFAULT '[]',   -- approved metric names, period, branches
  answer TEXT,
  feedback TEXT CHECK (feedback IN ('USEFUL','WRONG')),
  cost_microhalalas BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Section 19: merchant tools
CREATE TABLE merchant_tools (
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  tool TEXT NOT NULL CHECK (tool IN
    ('VISIT_STAMP','WALLET_PASS','STAMP_BOOST','BRANCH_SCREEN','POSTER')),
  status TEXT NOT NULL DEFAULT 'OFF' CHECK (status IN ('OFF','NEEDS_SETUP','ON','CLOSING','BLOCKED')),
  config JSONB NOT NULL DEFAULT '{}',
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (merchant_id, tool)
);

CREATE TABLE visit_stamps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id UUID NOT NULL REFERENCES loyalty_cards(id),
  branch_id UUID NOT NULL REFERENCES branches(id),
  cashier_id UUID NOT NULL REFERENCES users(id),
  amount_halalas INT NOT NULL CHECK (amount_halalas > 0),  -- typed by the cashier, not revenue
  source TEXT NOT NULL CHECK (source IN ('APP_CODE','WALLET_CODE')),
  scan_key TEXT NOT NULL UNIQUE,          -- one-time code or offline scan id, so a retry adds nothing
  scanned_at TIMESTAMPTZ NOT NULL,        -- the time on the tablet, also when sent later
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reversed_at TIMESTAMPTZ,
  reversed_by UUID REFERENCES users(id),
  reverse_reason TEXT,
  CHECK (received_at <= scanned_at + interval '24 hours'),
  CHECK ((reversed_at IS NULL) = (reversed_by IS NULL))
);
CREATE INDEX visits_card_ix ON visit_stamps (card_id, scanned_at DESC);
CREATE INDEX visits_cashier_ix ON visit_stamps (cashier_id, scanned_at DESC);

ALTER TABLE loyalty_ledger
  ADD COLUMN visit_id UUID REFERENCES visit_stamps(id),
  ADD CONSTRAINT one_source_per_entry CHECK (num_nonnulls(order_id, visit_id) <= 1),
  ADD CONSTRAINT visit_counts_once UNIQUE (visit_id, kind);

CREATE TABLE stamp_boosts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID NOT NULL REFERENCES loyalty_programs(id),
  weekday SMALLINT NOT NULL CHECK (weekday BETWEEN 0 AND 6),        -- 0 = Sunday
  start_minute SMALLINT NOT NULL CHECK (start_minute BETWEEN 0 AND 1439),
  duration_min SMALLINT NOT NULL CHECK (duration_min BETWEEN 60 AND 720),  -- may pass midnight
  applies_to TEXT NOT NULL DEFAULT 'BOTH' CHECK (applies_to IN ('ORDERS','VISITS','BOTH')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX open_boost_start ON stamp_boosts (program_id, weekday, start_minute) WHERE ended_at IS NULL;

CREATE TABLE wallet_passes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id UUID NOT NULL REFERENCES loyalty_cards(id),
  platform TEXT NOT NULL CHECK (platform IN ('APPLE','GOOGLE','WEB')),
  serial TEXT NOT NULL UNIQUE,
  barcode_token TEXT NOT NULL UNIQUE,     -- random, never the phone number
  auth_token_hash BYTEA,                  -- Apple update requests
  balance_shown INT NOT NULL DEFAULT 0,   -- push only when the real balance differs
  last_pushed_at TIMESTAMPTZ,
  last_error TEXT,
  voided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (card_id, platform)
);

CREATE TABLE wallet_devices (
  pass_id UUID NOT NULL REFERENCES wallet_passes(id) ON DELETE CASCADE,
  device_id TEXT NOT NULL,
  push_token TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (pass_id, device_id)
);

CREATE TABLE branch_screens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID REFERENCES branches(id),   -- NULL until the merchant types the code
  pair_code_hash BYTEA,
  pair_expires_at TIMESTAMPTZ,
  token_hash BYTEA,
  mode TEXT NOT NULL DEFAULT 'BOTH' CHECK (mode IN ('MENU','ORDERS','BOTH')),
  portrait BOOLEAN NOT NULL DEFAULT false,
  last_seen_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK ((branch_id IS NULL) = (token_hash IS NULL))
);
CREATE INDEX screens_branch_ix ON branch_screens (branch_id) WHERE revoked_at IS NULL;

CREATE TABLE designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  menu_item_id UUID NOT NULL REFERENCES menu_items(id),
  tracking_link_id UUID NOT NULL UNIQUE REFERENCES tracking_links(id),
  template TEXT NOT NULL,
  size TEXT NOT NULL CHECK (size IN ('POST','STORY','A5')),
  headline TEXT NOT NULL DEFAULT '' CHECK (char_length(headline) <= 40),
  price_halalas INT NOT NULL CHECK (price_halalas > 0),  -- as printed, to find old prices
  discount_permit_no TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

**مسارات API المضافة** (تحت `/v1`):

| الطريقة والمسار | المستخدم | الوظيفة |
|---|---|---|
| `POST /events` | التطبيقات والموقع | دفعة أحداث حتى 50، ويُهمل المكرر |
| `PUT /consents` | عميل وزائر | موافقة أو سحب |
| `GET /me/loyalty` و`GET /me/offers` | عميل | بطاقاتي وعروضي |
| `GET /merchant/customers` و`GET /merchant/customers/{id}` | تاجر | الاسم والجوال والأرقام، لعملاء متجره فقط |
| `GET /merchant/customers/export` | المالك في المتجر | ملف Excel، ويُسجل من صدّره |
| `PUT /merchant/loyalty` | تاجر | إنشاء البرنامج وتعديله |
| `POST /merchant/campaigns/estimate` | تاجر | العدد والتكلفة قبل الإرسال |
| `POST /merchant/campaigns` و`POST /merchant/campaigns/{id}/stop` | تاجر | إنشاء وإيقاف |
| `GET /admin/integrations` و`PUT /admin/integrations/{provider}` | مالك Brodone | الربط والإيقاف |
| `POST /admin/integrations/{provider}/test` | مالك Brodone | حدث تجريبي |
| `POST /merchant/links` | تاجر | رابط قصير وباركود |
| `GET /merchant/reports/marketing` | تاجر | تقرير 14.7 |
| `POST /merchant/assistant/ask` | تاجر | سؤال، والرد متدفق |
| `POST /admin/campaign-reviews/decision` | إدارة | قرار المراجعة |
| `GET /merchant/tools` و`PUT /merchant/tools/{tool}` | المالك | حالة الأدوات وتشغيلها وضبطها |
| `POST /merchant/visits` و`POST /merchant/visits/{id}/reverse` | كاشير | ختم زيارة والتراجع عنه |
| `POST /merchant/visits/redeem` | كاشير | صرف مكافأة في الفرع برمز متغير أو رمز جوال |
| `GET /me/loyalty/{cardId}/code` | عميل | رمز متغير صالح 60 ثانية |
| `POST /me/loyalty/{cardId}/passes` | عميل | إنشاء بطاقة المحفظة |
| `POST /public/loyalty/join` | زائر | الانضمام من باركود الفرع برمز تحقق |
| `/wallet/apple/v1/*` | أجهزة Apple | تسجيل الجهاز وطلب النسخة الأخيرة |
| `POST /merchant/screens/pair` و`GET /screens/feed` | تاجر، وشاشة | ربط الشاشة وبياناتها |
| `POST /merchant/designs` | تاجر | تصميم ورابطه، والملف خلال 10 ثوانٍ |

كل مسارات التاجر تأخذ هوية المتجر من الجلسة، وليس من الطلب المرسل.

## 9.9 جداول شركات التوصيل والديون

أعمدة `pos_code` و`pos_entered_at` و`merchant_debts` مع 1.0، والبقية مع 1.1.

| الجدول | الغرض | قاعدة مهمة |
|---|---|---|
| `courier_accounts` | عقد المطعم مع شركة توصيل (`RID-10`) | لا يعمل دون موافقة الإدارة وترخيص ساري، والمفتاح مشفر |
| `branch_couriers` | ترتيب الشركات لكل فرع | شركتان كحد أقصى |
| `courier_jobs` | كل طلب كابتن وأوقاته | طلب نشط واحد لكل طلب عميل |
| `merchant_debts` | ما دفعته Brodone عن المطعم في نزاع بطاقة (`PAY-08`) | مستقل عن الفواتير، ولا يُخصم من التسويات |

```sql
ALTER TABLE menu_items ADD COLUMN pos_code TEXT CHECK (char_length(pos_code) <= 60);
ALTER TABLE modifiers ADD COLUMN pos_code TEXT CHECK (char_length(pos_code) <= 60);
ALTER TABLE orders ADD COLUMN pos_entered_at TIMESTAMPTZ;
ALTER TABLE merchant_documents ADD COLUMN branch_id UUID REFERENCES branches(id); -- NULL = whole merchant
ALTER TABLE merchant_documents ADD CHECK (type <> 'HOME_DELIVERY_PERMIT' OR branch_id IS NOT NULL);
ALTER TABLE branches ADD COLUMN delivery_method TEXT NOT NULL DEFAULT 'NONE'
  CHECK (delivery_method IN ('NONE','OWN','PARTNER','BOTH'));
ALTER TABLE branches ADD CHECK (NOT delivery_enabled OR delivery_method <> 'NONE');
-- What the customer pays for a partner delivery: NULL = the courier price as quoted.
ALTER TABLE branches ADD COLUMN partner_customer_fee_halalas INT CHECK (partner_customer_fee_halalas >= 0);

CREATE TABLE courier_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  provider TEXT NOT NULL,
  license_no TEXT NOT NULL,
  license_expires DATE NOT NULL,
  credentials_encrypted BYTEA NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','ACTIVE','REJECTED','STOPPED')),
  approved_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (merchant_id, provider),
  CHECK (status <> 'ACTIVE' OR approved_by IS NOT NULL)
);

CREATE TABLE branch_couriers (
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES courier_accounts(id) ON DELETE CASCADE,
  priority SMALLINT NOT NULL CHECK (priority IN (1,2)),
  PRIMARY KEY (branch_id, account_id),
  UNIQUE (branch_id, priority)
);

CREATE TABLE courier_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id),
  account_id UUID NOT NULL REFERENCES courier_accounts(id),
  external_ref TEXT,
  status TEXT NOT NULL DEFAULT 'SEARCHING' CHECK (status IN
    ('SEARCHING','ASSIGNED','PICKED_UP','ARRIVED','DELIVERED','CANCELLED','FAILED')),
  quote_halalas INT CHECK (quote_halalas >= 0),  -- incl. VAT, paid by the merchant to the carrier
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  assigned_at TIMESTAMPTZ,
  picked_up_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  ended_reason TEXT,
  UNIQUE (account_id, external_ref),
  CHECK (status NOT IN ('CANCELLED','FAILED') OR ended_reason IS NOT NULL)
);
CREATE UNIQUE INDEX one_live_courier_job ON courier_jobs (order_id)
  WHERE status NOT IN ('DELIVERED','CANCELLED','FAILED');

CREATE TABLE merchant_debts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  merchant_id UUID NOT NULL REFERENCES merchants(id),
  order_id UUID NOT NULL REFERENCES orders(id),
  dispute_ref TEXT NOT NULL UNIQUE,
  amount_halalas INT NOT NULL CHECK (amount_halalas > 0),
  provider_fee_halalas INT NOT NULL DEFAULT 0 CHECK (provider_fee_halalas >= 0),
  settled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

| الطريقة والمسار | المستخدم | الوظيفة |
|---|---|---|
| `PUT /merchant/branches/{id}/delivery-method` | المالك | الطريقة، وترتيب الشركات، ومن يدفع الرسم |
| `POST /merchant/couriers` | المالك | إضافة شركة وعقدها |
| `POST /admin/couriers/{id}/decision` | إدارة | قبول الترخيص أو رفضه |
| `POST /webhooks/couriers/{provider}` | شركة التوصيل | تحديث المرحلة، بتوقيع ومنع تكرار |
| `POST /orders/{id}/no-courier-response` | عميل | استلام، أو موعد آخر، أو إلغاء (`ORD-15`) |
| `PUT /merchant/orders/{id}/pos-entered` | كاشير | «أُدخل في النظام» |

</div>
