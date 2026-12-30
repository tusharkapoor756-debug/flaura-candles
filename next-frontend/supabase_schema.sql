-- =========================================================================
-- FLAURA LUXURY CANDLES & ATELIER — PRODUCTION SUPABASE POSTGRESQL SCHEMA
-- =========================================================================

-- 1. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    sku TEXT,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    category TEXT NOT NULL,
    collection TEXT,
    discount_tag TEXT,
    price NUMERIC NOT NULL DEFAULT 0,
    original_price NUMERIC DEFAULT 0,
    description TEXT,
    weight_grams TEXT,
    dimensions TEXT,
    fragrance_notes TEXT,
    personalization TEXT,
    primary_rel TEXT,
    has_primary BOOLEAN DEFAULT true,
    gallery_rels JSONB DEFAULT '[]'::jsonb,
    in_stock BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CUSTOMER ORDERS & WHATSAPP LEADS TABLE
CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    order_number TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    city TEXT,
    pincode TEXT,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal NUMERIC NOT NULL DEFAULT 0,
    shipping NUMERIC NOT NULL DEFAULT 0,
    total NUMERIC NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Pending',
    payment_method TEXT DEFAULT 'WhatsApp Concierge & UPI',
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    payment_status TEXT DEFAULT 'Pending',
    shiprocket_order_id TEXT,
    shiprocket_shipment_id TEXT,
    awb_code TEXT,
    courier_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. SITE CONFIG & BRAND MARQUEE SETTINGS
CREATE TABLE IF NOT EXISTS site_config (
    id TEXT PRIMARY KEY DEFAULT 'current',
    announcement TEXT,
    announcements JSONB DEFAULT '[]'::jsonb,
    announcement_mode TEXT DEFAULT 'marquee',
    hero_tagline TEXT,
    hero_subtitle TEXT,
    hero_image TEXT,
    story_image TEXT,
    gifting_image TEXT,
    col_floral_image TEXT,
    col_jar_image TEXT,
    col_sculpt_image TEXT,
    col_hamper_image TEXT,
    phone TEXT,
    email TEXT,
    instagram TEXT,
    instagram_url TEXT,
    pinterest_url TEXT,
    youtube_url TEXT,
    whatsapp TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. STUDIO REELS & VIDEOS TABLE
CREATE TABLE IF NOT EXISTS reels (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT,
    instagram_url TEXT,
    video_url TEXT,
    thumbnail_url TEXT,
    views TEXT,
    caption TEXT,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. BESPOKE HAMPER STUDIO CONFIG
CREATE TABLE IF NOT EXISTS hamper_config (
    id TEXT PRIMARY KEY DEFAULT 'current',
    max_items INTEGER DEFAULT 6,
    discount_percent INTEGER DEFAULT 10,
    discount_min_items INTEGER DEFAULT 4,
    boxes JSONB DEFAULT '[]'::jsonb,
    seals JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS) with Public Read Access
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE reels ENABLE ROW LEVEL SECURITY;
ALTER TABLE hamper_config ENABLE ROW LEVEL SECURITY;

-- Allow public read for non-sensitive catalog/config tables ONLY
DROP POLICY IF EXISTS "Public Read Products" ON products;
DROP POLICY IF EXISTS "Public Read SiteConfig" ON site_config;
DROP POLICY IF EXISTS "Public Read Reels" ON reels;
DROP POLICY IF EXISTS "Public Read HamperConfig" ON hamper_config;
DROP POLICY IF EXISTS "Public Insert Orders" ON orders;
DROP POLICY IF EXISTS "Public Read Orders" ON orders;

CREATE POLICY "Public Read Products" ON products FOR SELECT USING (true);
CREATE POLICY "Public Read SiteConfig" ON site_config FOR SELECT USING (id IN ('current', 'fragrances'));
CREATE POLICY "Public Read Reels" ON reels FOR SELECT USING (true);
CREATE POLICY "Public Read HamperConfig" ON hamper_config FOR SELECT USING (true);

-- Allow full access to service_role (Admin Panel)
CREATE POLICY "Admin All Products" ON products FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "Admin All Orders" ON orders FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "Admin All SiteConfig" ON site_config FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "Admin All Reels" ON reels FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY "Admin All HamperConfig" ON hamper_config FOR ALL TO service_role USING (true) WITH CHECK (true);

-- 6. PRIVATE CONFIG TABLE (Admin Auth, Razorpay Secret, Shiprocket Password — NEVER public)
CREATE TABLE IF NOT EXISTS private_config (
    id TEXT PRIMARY KEY,
    value JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE private_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin Only PrivateConfig" ON private_config FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Safe idempotent column additions for existing orders table
ALTER TABLE orders ADD COLUMN IF NOT EXISTS razorpay_order_id TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS razorpay_payment_id TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'Pending';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shiprocket_order_id TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shiprocket_shipment_id TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS awb_code TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS courier_name TEXT;

-- Prevent Razorpay payment replay at the database level
CREATE UNIQUE INDEX IF NOT EXISTS orders_razorpay_payment_id_uidx
ON orders (razorpay_payment_id)
WHERE razorpay_payment_id IS NOT NULL;
