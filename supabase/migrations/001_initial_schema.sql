-- ============================================================================
-- FLAURA PRODUCTION POSTGRESQL SCHEMA — MIGRATION 001
-- Multi-entity E-Commerce Engine, Inventory Ledger, UGC & WhatsApp Order Flow
-- ============================================================================

-- 0. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  tagline TEXT,
  description TEXT,
  cover_image_path TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. COLLECTIONS TABLE
CREATE TABLE IF NOT EXISTS collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  kicker TEXT,
  headline TEXT,
  description TEXT,
  badge_text TEXT,
  starting_price_inr NUMERIC(10, 2),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  cover_image_path TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY, -- Preserves authentic product IDs e.g. FLAURA-LIVE-028
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  category_name TEXT NOT NULL,
  collection_id UUID REFERENCES collections(id) ON DELETE SET NULL,
  description TEXT,
  price_inr NUMERIC(10, 2) NOT NULL CHECK (price_inr >= 0),
  original_price_inr NUMERIC(10, 2) CHECK (original_price_inr >= 0),
  discount_tag TEXT,
  weight_grams NUMERIC(8, 2),
  dimensions TEXT,
  fragrance_notes TEXT,
  wax_type TEXT NOT NULL DEFAULT '100% Non-Toxic Botanical Soy Wax',
  wick_system TEXT NOT NULL DEFAULT 'Lead-Free Organic Cotton Wick',
  personalization_allowed BOOLEAN NOT NULL DEFAULT FALSE,
  publication_status TEXT NOT NULL DEFAULT 'LIVE_ACTIVE' CHECK (publication_status IN ('DRAFT', 'LIVE_ACTIVE', 'ARCHIVED')),
  primary_image_path TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(publication_status);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price_inr);

-- 4. PRODUCT MEDIA TABLE (Supporting multiple images and videos)
CREATE TABLE IF NOT EXISTS product_media (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  media_type TEXT NOT NULL CHECK (media_type IN ('IMAGE', 'VIDEO', 'THUMBNAIL')),
  storage_bucket TEXT NOT NULL DEFAULT 'product-media',
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  alt_text TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_product_media_pid ON product_media(product_id);

-- 5. PRODUCT VARIANTS TABLE
CREATE TABLE IF NOT EXISTS product_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku TEXT NOT NULL UNIQUE,
  variant_name TEXT NOT NULL,
  scent_profile TEXT,
  vessel_color TEXT,
  size_label TEXT,
  price_inr NUMERIC(10, 2) NOT NULL CHECK (price_inr >= 0),
  original_price_inr NUMERIC(10, 2),
  inventory_quantity INT NOT NULL DEFAULT 10 CHECK (inventory_quantity >= 0),
  reserved_quantity INT NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_variants_product ON product_variants(product_id);

-- 6. CUSTOMERS TABLE
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL UNIQUE,
  email TEXT,
  city TEXT,
  state TEXT,
  pincode TEXT,
  shipping_address TEXT,
  notes TEXT,
  total_orders_count INT NOT NULL DEFAULT 0,
  total_spend_inr NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customers_wa ON customers(whatsapp_number);

-- 7. ORDERS TABLE (WhatsApp-First Assisted Checkout Funnel)
CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT NOT NULL UNIQUE,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_whatsapp TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ENQUIRY_PENDING' CHECK (status IN (
    'ENQUIRY_PENDING',
    'ORDER_CONFIRMED',
    'PAYMENT_PENDING',
    'PAYMENT_VERIFIED',
    'IN_PRODUCTION',
    'DISPATCHED',
    'DELIVERED',
    'CANCELLED'
  )),
  payment_method TEXT NOT NULL DEFAULT 'WHATSAPP_ASSISTED_UPI',
  payment_reference TEXT, -- UPI UTR Reference or slip record
  items_subtotal_inr NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  shipping_fee_inr NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  discount_amount_inr NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  total_amount_inr NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  currency TEXT NOT NULL DEFAULT 'INR',
  delivery_address TEXT,
  tracking_number TEXT,
  courier_partner TEXT,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);

-- 8. ORDER ITEMS TABLE (Immutable Price Snapshot)
CREATE TABLE IF NOT EXISTS order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id),
  variant_id UUID REFERENCES product_variants(id),
  product_name TEXT NOT NULL,
  sku TEXT NOT NULL,
  unit_price_inr NUMERIC(10, 2) NOT NULL, -- Immutable historical price
  quantity INT NOT NULL CHECK (quantity > 0),
  line_total_inr NUMERIC(10, 2) NOT NULL,
  scent_choice TEXT,
  personalization_note TEXT
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

-- 9. INVENTORY MOVEMENTS LEDGER (Append-Only Audit Trail)
CREATE TABLE IF NOT EXISTS inventory_movements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  variant_id UUID NOT NULL REFERENCES product_variants(id),
  product_id TEXT NOT NULL REFERENCES products(id),
  movement_type TEXT NOT NULL CHECK (movement_type IN (
    'OPENING_BALANCE',
    'PURCHASE_RECEIPT',
    'ORDER_RESERVED',
    'ORDER_DISPATCHED',
    'ORDER_CANCELLED_RETURN',
    'DAMAGED_WRITEOFF',
    'MANUAL_ADJUSTMENT'
  )),
  quantity_change INT NOT NULL, -- Negative for reservations/dispatch, positive for receipts/returns
  new_balance_quantity INT NOT NULL,
  reference_order_id UUID REFERENCES orders(id),
  reason TEXT NOT NULL,
  created_by_user TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inv_variant ON inventory_movements(variant_id);

-- 10. UGC & CREATOR CONTENT TABLE
CREATE TABLE IF NOT EXISTS ugc_content (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  creator_handle TEXT NOT NULL,
  media_type TEXT NOT NULL CHECK (media_type IN ('IMAGE', 'VIDEO')),
  media_url TEXT NOT NULL,
  caption TEXT,
  tagged_product_ids TEXT[] DEFAULT '{}',
  has_commercial_consent BOOLEAN NOT NULL DEFAULT FALSE,
  consent_recorded_at TIMESTAMPTZ,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. GOOGLE REVIEWS CACHE TABLE (Authorized OAuth API Storage)
CREATE TABLE IF NOT EXISTS google_reviews_cache (
  id TEXT PRIMARY KEY, -- Google Review Unique ID
  author_name TEXT NOT NULL,
  author_photo_url TEXT,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT NOT NULL,
  relative_time_description TEXT,
  is_verified_google BOOLEAN NOT NULL DEFAULT TRUE,
  display_on_storefront BOOLEAN NOT NULL DEFAULT TRUE,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE ugc_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE google_reviews_cache ENABLE ROW LEVEL SECURITY;

-- Public can view active catalogue items
CREATE POLICY "Public Read Active Products" ON products FOR SELECT USING (publication_status = 'LIVE_ACTIVE');
CREATE POLICY "Public Read Categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public Read Collections" ON collections FOR SELECT USING (true);
CREATE POLICY "Public Read Product Media" ON product_media FOR SELECT USING (true);
CREATE POLICY "Public Read Variants" ON product_variants FOR SELECT USING (is_active = true);
CREATE POLICY "Public Read Approved UGC" ON ugc_content FOR SELECT USING (is_approved = true AND has_commercial_consent = true);
CREATE POLICY "Public Read Google Reviews" ON google_reviews_cache FOR SELECT USING (display_on_storefront = true);
