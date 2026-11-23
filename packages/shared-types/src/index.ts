// ============================================================================
// FLAURA E-COMMERCE PLATFORM — CORE DOMAIN TYPE DEFINITIONS
// ============================================================================

export type Currency = 'INR';

export type PublicationStatus = 'DRAFT' | 'LIVE_ACTIVE' | 'ARCHIVED';

export type OrderStatus = 
  | 'ENQUIRY_PENDING'
  | 'ORDER_CONFIRMED'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_VERIFIED'
  | 'IN_PRODUCTION'
  | 'DISPATCHED'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentMethod = 'WHATSAPP_ASSISTED_UPI' | 'MANUAL_BANK_TRANSFER';

export type StockMovementType = 
  | 'OPENING_BALANCE'
  | 'PURCHASE_RECEIPT'
  | 'ORDER_RESERVED'
  | 'ORDER_DISPATCHED'
  | 'ORDER_CANCELLED_RETURN'
  | 'DAMAGED_WRITEOFF'
  | 'MANUAL_ADJUSTMENT';

export type MediaAssetType = 'IMAGE' | 'VIDEO' | 'THUMBNAIL';

export interface Category {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description?: string;
  cover_image_path?: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  kicker: string;
  headline: string;
  description: string;
  badge_text?: string;
  starting_price_inr?: number;
  is_featured: boolean;
  cover_image_path?: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  variant_name: string;
  scent_profile?: string;
  vessel_color?: string;
  size_label?: string;
  price_inr: number;
  original_price_inr?: number;
  inventory_quantity: number;
  reserved_quantity: number;
  available_quantity: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductMedia {
  id: string;
  product_id: string;
  media_type: MediaAssetType;
  storage_bucket: string;
  storage_path: string;
  public_url: string;
  alt_text?: string;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category_id: string;
  category_name: string;
  collection_id?: string;
  description: string;
  price_inr: number;
  original_price_inr?: number;
  discount_tag?: string;
  weight_grams?: number;
  dimensions?: string;
  fragrance_notes?: string;
  wax_type: string;
  wick_system: string;
  personalization_allowed: boolean;
  publication_status: PublicationStatus;
  primary_image_url: string;
  gallery_image_urls: string[];
  variants?: ProductVariant[];
  media?: ProductMedia[];
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  full_name: string;
  whatsapp_number: string;
  email?: string;
  city?: string;
  state?: string;
  pincode?: string;
  notes?: string;
  total_orders_count: number;
  total_spend_inr: number;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  variant_id?: string;
  product_name: string;
  sku: string;
  unit_price_inr: number; // Immutable snapshot
  quantity: number;
  line_total_inr: number;
  scent_choice?: string;
  personalization_note?: string;
}

export interface Order {
  id: string;
  order_number: string; // e.g. FLAURA-2026-1001
  customer_id: string;
  customer_name: string;
  customer_whatsapp: string;
  status: OrderStatus;
  payment_method: PaymentMethod;
  payment_reference?: string; // UPI UTR or screenshot link
  items_subtotal_inr: number;
  shipping_fee_inr: number;
  discount_amount_inr: number;
  total_amount_inr: number;
  currency: Currency;
  delivery_address?: string;
  tracking_number?: string;
  courier_partner?: string;
  admin_notes?: string;
  items: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface InventoryMovement {
  id: string;
  variant_id: string;
  product_id: string;
  movement_type: StockMovementType;
  quantity_change: number; // positive or negative
  new_balance_quantity: number;
  reference_order_id?: string;
  reference_batch_id?: string;
  reason: string;
  created_by_user?: string;
  created_at: string;
}

export interface UGCContent {
  id: string;
  creator_handle: string;
  media_type: MediaAssetType;
  media_url: string;
  caption?: string;
  tagged_product_ids: string[];
  has_commercial_consent: boolean;
  consent_recorded_at?: string;
  is_approved: boolean;
  sort_order: number;
  created_at: string;
}

export interface GoogleReviewSync {
  id: string;
  author_name: string;
  author_photo_url?: string;
  rating: number; // 1 to 5
  review_text: string;
  relative_time_description?: string;
  is_verified_google: boolean;
  display_on_storefront: boolean;
  synced_at: string;
}
