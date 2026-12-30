import fs from 'fs';
import path from 'path';
import { cachedFetch, invalidateCache } from './cache';
import { getServerSiteConfig } from './configServer';
import { getProducts, OrderItem, Product } from './data';
import { supabaseAdmin } from './supabase';

export const PRODUCTS_CACHE_KEY = 'server_products_catalog';
export const HAMPER_CONFIG_CACHE_KEY = 'server_hamper_config';

export function invalidateCatalogCaches() {
  invalidateCache(PRODUCTS_CACHE_KEY);
}

export function invalidateHamperConfigCache() {
  invalidateCache(HAMPER_CONFIG_CACHE_KEY);
}

export interface HamperBoxOption {
  id: string;
  title: string;
  subtitle?: string;
  price: number;
  image?: string;
  inStock?: boolean;
}

const DEFAULT_NAVY_BOX: HamperBoxOption = {
  id: 'box-pine-wooden',
  title: 'Signature Navy Keepsake Box',
  subtitle: 'Signature 8×8×3″ navy-blue keepsake box with shredded paper bed & botanical seal',
  price: 299,
  image: '/assets/reference_crops/story_candle_hd.jpg',
  inStock: true,
};

const DEFAULT_HAMPER_BAG: HamperBoxOption = {
  id: 'bag-hamper',
  title: 'Signature Flaura Hamper Bag',
  subtitle: 'Luxury structured gift bag with satin ribbon handles & shredded tissue bed',
  price: 99,
  image: '/assets/reference_crops/ref_col_hamper_hd.jpg',
  inStock: true,
};

export function normalizeHamperBoxes(boxes: unknown): HamperBoxOption[] {
  const list = Array.isArray(boxes) ? boxes : [];
  const normalized: HamperBoxOption[] = list.map((raw) => {
    const box = (raw && typeof raw === 'object' ? raw : {}) as Partial<HamperBoxOption>;
    const title = typeof box.title === 'string' ? box.title : '';
    const subtitle = typeof box.subtitle === 'string' ? box.subtitle : undefined;
    const isLegacyPine =
      /pine\s*(?:wood|wooden)?\s*(?:crate|box)|artisanal\s+wooden/i.test(title) ||
      box.id === 'box-pine-wooden';

    return {
      id: String(box.id || ''),
      title:
        isLegacyPine && /pine\s*(?:wood|wooden)?\s*(?:crate|box)|artisanal\s+wooden/i.test(title)
          ? 'Signature Navy Keepsake Box'
          : title || 'Signature Navy Keepsake Box',
      subtitle:
        isLegacyPine && subtitle && /pine\s*(?:wood|wooden)?\s*(?:crate|box)|wooden\s*pine/i.test(subtitle)
          ? 'Signature 8×8×3″ navy-blue keepsake box with shredded paper bed & botanical seal'
          : subtitle,
      price: Number(box.price) || 0,
      image: typeof box.image === 'string' ? box.image : undefined,
      inStock: box.inStock !== false,
    };
  });

  if (normalized.length === 0) {
    return [DEFAULT_NAVY_BOX, DEFAULT_HAMPER_BAG];
  }

  const hasBag = normalized.some(
    (b) =>
      b.id === 'bag-hamper' ||
      b.id === 'box-hamper-bag' ||
      /hamper\s*bag/i.test(b.title)
  );

  if (!hasBag) {
    return [normalized[0], DEFAULT_HAMPER_BAG, ...normalized.slice(1)];
  }

  return normalized;
}

export interface ServerHamperConfig {
  maxItems: number;
  discountPercent: number;
  discountMinItems: number;
  boxes: HamperBoxOption[];
  seals: string[];
}

export async function getServerProducts(): Promise<Product[]> {
  return cachedFetch<Product[]>(PRODUCTS_CACHE_KEY, 30_000, async () => {
    try {
      const { data, error } = await supabaseAdmin
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return data.map((row: Record<string, unknown>) => ({
          id: String(row.id),
          sku: row.sku ? String(row.sku) : undefined,
          name: String(row.name || ''),
          slug: String(row.slug || ''),
          category: String(row.category || ''),
          collection: String(row.collection || ''),
          discount_tag: String(row.discount_tag || ''),
          price: Number(row.price) || 0,
          original_price: Number(row.original_price) || 0,
          description: String(row.description || ''),
          weight_grams: row.weight_grams ? String(row.weight_grams) : undefined,
          dimensions: row.dimensions ? String(row.dimensions) : undefined,
          fragrance_notes: row.fragrance_notes ? String(row.fragrance_notes) : undefined,
          personalization: row.personalization ? String(row.personalization) : undefined,
          primary_rel: String(row.primary_rel || ''),
          has_primary: row.has_primary !== false,
          gallery_rels: Array.isArray(row.gallery_rels) ? row.gallery_rels.map(String) : [],
          in_stock: row.in_stock !== false,
        }));
      }
    } catch (err) {
      console.warn('getServerProducts fallback to local JSON:', err);
    }
    return getProducts();
  });
}

export async function getServerHamperConfig(): Promise<ServerHamperConfig> {
  return cachedFetch<ServerHamperConfig>(HAMPER_CONFIG_CACHE_KEY, 30_000, async () => {
    try {
      const { data, error } = await supabaseAdmin
        .from('hamper_config')
        .select('*')
        .eq('id', 'current')
        .single();

      if (!error && data) {
        return {
          maxItems: Number(data.max_items ?? 6),
          discountPercent: Number(data.discount_percent ?? 10),
          discountMinItems: Number(data.discount_min_items ?? 4),
          boxes: normalizeHamperBoxes(data.boxes),
          seals: Array.isArray(data.seals) ? data.seals : [],
        };
      }
    } catch (err) {
      console.warn('getServerHamperConfig Supabase fallback:', err);
    }

    try {
      const configPath = path.join(process.cwd(), 'public', 'hamper_config.json');
      if (fs.existsSync(configPath)) {
        const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        return {
          maxItems: Number(parsed.maxItems ?? 6),
          discountPercent: Number(parsed.discountPercent ?? 10),
          discountMinItems: Number(parsed.discountMinItems ?? 4),
          boxes: normalizeHamperBoxes(parsed.boxes),
          seals: Array.isArray(parsed.seals) ? parsed.seals : [],
        };
      }
    } catch (err) {
      console.warn('getServerHamperConfig local file fallback error:', err);
    }

    return {
      maxItems: 6,
      discountPercent: 10,
      discountMinItems: 4,
      boxes: normalizeHamperBoxes([]),
      seals: [],
    };
  });
}

function findProductForOrderItem(item: OrderItem, catalog: Product[]): Product | undefined {
  if (item.productId) {
    const byPid = catalog.find((p) => p.id === item.productId);
    if (byPid) return byPid;
  }
  const byExactId = catalog.find((p) => p.id === item.id);
  if (byExactId) return byExactId;

  if (item.slug) {
    const bySlug = catalog.find((p) => p.slug === item.slug);
    if (bySlug) return bySlug;
  }

  // Handle composite IDs like `${product.id}-${fragrance}-${packagingChoice}`
  if (typeof item.id === 'string') {
    const byPrefix = catalog.find((p) => item.id.startsWith(`${p.id}-`));
    if (byPrefix) return byPrefix;
  }

  return undefined;
}

export interface PricedOrderResult {
  items: OrderItem[];
  subtotal: number;
  couponDiscount: number;
  appliedCouponCode?: string;
  shipping: number;
  total: number;
}

export async function calculateOrderPricing(
  rawItems: unknown,
  couponCode?: unknown
): Promise<{ ok: true; data: PricedOrderResult } | { ok: false; error: string }> {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { ok: false, error: 'Order must contain at least one item.' };
  }
  if (rawItems.length > 50) {
    return { ok: false, error: 'Too many line items in a single order.' };
  }

  const [catalog, siteConfig, hamperConfig] = await Promise.all([
    getServerProducts(),
    getServerSiteConfig(),
    getServerHamperConfig(),
  ]);

  const singleGiftFee = Math.max(0, Number(siteConfig.singleGiftPackagingFee ?? 49) || 0);
  const comboBoxFee = Math.max(0, Number(siteConfig.comboBoxExtraFee ?? 149) || 0);

  const pricedItems: OrderItem[] = [];
  let subtotal = 0;

  for (const raw of rawItems) {
    if (!raw || typeof raw !== 'object') {
      return { ok: false, error: 'Invalid item entry in order.' };
    }
    const item = raw as OrderItem;
    const qty = Math.floor(Number(item.quantity));
    if (!Number.isFinite(qty) || qty < 1 || qty > 100) {
      return { ok: false, error: 'Invalid item quantity.' };
    }

    const isCustomHamper =
      item.slug === 'custom-hamper' ||
      (typeof item.id === 'string' && item.id.startsWith('hamper-')) ||
      (Array.isArray(item.hamperItemIds) && item.hamperItemIds.length > 0);

    if (isCustomHamper) {
      const hamperIds = Array.isArray(item.hamperItemIds) ? item.hamperItemIds : [];
      if (hamperIds.length < 2) {
        return { ok: false, error: 'Custom hamper must include at least 2 items.' };
      }
      const maxItems = Math.max(2, Number(hamperConfig.maxItems ?? 6));
      if (hamperIds.length > maxItems) {
        return { ok: false, error: `Custom hamper cannot exceed ${maxItems} items.` };
      }

      const box = hamperConfig.boxes.find((b) => b.id === item.hamperBoxId);
      if (!box || box.inStock === false) {
        return { ok: false, error: 'Selected hamper presentation box is invalid or unavailable.' };
      }

      let hamperItemsSum = 0;
      for (const hid of hamperIds) {
        const prod = catalog.find((p) => p.id === hid);
        if (!prod || prod.in_stock === false) {
          return { ok: false, error: `Hamper item "${hid}" is unavailable.` };
        }
        hamperItemsSum += Math.max(0, Number(prod.price) || 0);
      }

      const rawPct = Number(hamperConfig.discountPercent ?? 10);
      const discountPct = Number.isFinite(rawPct) ? Math.min(100, Math.max(0, rawPct)) : 10;
      const rawMin = Number(hamperConfig.discountMinItems ?? 4);
      const discountMin = Number.isFinite(rawMin) ? Math.max(1, Math.floor(rawMin)) : 4;
      const hamperDiscount =
        discountPct > 0 && hamperIds.length >= discountMin
          ? Math.round((hamperItemsSum * discountPct) / 100)
          : 0;

      const boxPrice = Math.max(0, Number(box.price) || 0);
      const unitPrice = Math.max(0, hamperItemsSum + boxPrice - hamperDiscount);
      subtotal += unitPrice * qty;

      // Reconstruct name & packagingType server-side from hamper config
      const safeSealMatch =
        typeof item.name === 'string'
          ? item.name.match(/\[Seal:\s*([^\]<>"]{1,40})\]/)
          : null;
      const sealSuffix = safeSealMatch?.[1]
        ? ` [Seal: ${safeSealMatch[1].replace(/[<>"']/g, '').trim()}]`
        : '';

      pricedItems.push({
        id: String(item.id || `hamper-${Date.now()}`).slice(0, 120),
        sku: 'FL-HAMP-CUSTOM',
        name: `Bespoke Hamper: ${box.title} (${hamperIds.length} Items)${sealSuffix}`.slice(0, 200),
        slug: 'custom-hamper',
        price: unitPrice,
        quantity: qty,
        packagingType: box.title,
        hamperBoxId: box.id,
        hamperItemIds: hamperIds.map(String),
      });
      continue;
    }

    const product = findProductForOrderItem(item, catalog);
    if (!product) {
      return { ok: false, error: `Product "${item.name || item.id}" not found in catalog.` };
    }
    if (product.in_stock === false) {
      return { ok: false, error: `Product "${product.name}" is currently out of stock.` };
    }

    const isUpgraded =
      item.packagingChoice === 'upgraded' ||
      (typeof item.id === 'string' && item.id.endsWith('-upgraded')) ||
      /keepsake\s*box|gift\s*(?:packaging|wrap)/i.test(String(item.packagingType || ''));

    const isHamperCombo = product.category.toLowerCase().trim() === 'gift hampers';
    const packagingFee = isUpgraded ? (isHamperCombo ? comboBoxFee : singleGiftFee) : 0;
    const basePrice = Math.max(0, Number(product.price) || 0);
    const unitPrice = basePrice + packagingFee;

    subtotal += unitPrice * qty;

    // Reconstruct name and packagingType server-side, preserving safe fragrance/personalization note
    const noteMatch =
      typeof item.name === 'string' ? item.name.match(/\(([^()<>"]{1,60})\)\s*$/) : null;
    const safeVariantNote = noteMatch?.[1]
      ? noteMatch[1].replace(/[<>"']/g, '').trim()
      : '';
    const reconstructedName = safeVariantNote
      ? `${product.name} (${safeVariantNote})`
      : product.name;
    const reconstructedPackagingType = isUpgraded
      ? isHamperCombo
        ? 'Signature Navy Keepsake Box'
        : 'Luxury Gift Packaging'
      : isHamperCombo
        ? 'Signature Flaura Hamper Bag'
        : 'Standard Packaging';

    pricedItems.push({
      id: String(item.id || product.id).slice(0, 120),
      productId: product.id,
      sku: product.sku || 'FL-CAN-001',
      name: reconstructedName.slice(0, 200),
      slug: product.slug,
      price: unitPrice,
      quantity: qty,
      packagingType: reconstructedPackagingType,
      packagingChoice: isUpgraded ? 'upgraded' : 'standard',
      packagingFee,
    });
  }

  let couponDiscount = 0;
  let appliedCouponCode: string | undefined;
  const code = typeof couponCode === 'string' ? couponCode.trim().toUpperCase() : '';
  if (code && Array.isArray(siteConfig.coupons)) {
    const coupon = siteConfig.coupons.find(
      (c) => c && c.active && String(c.code || '').toUpperCase() === code
    );
    if (coupon && subtotal >= (Number(coupon.minOrder) || 0)) {
      appliedCouponCode = coupon.code;
      couponDiscount =
        coupon.type === 'percent'
          ? Math.round((subtotal * Math.min(100, Math.max(0, Number(coupon.value) || 0))) / 100)
          : Math.min(subtotal, Math.max(0, Number(coupon.value) || 0));
    }
  }

  const shipping = subtotal >= 999 ? 0 : 99;
  const total = Math.max(0, subtotal - couponDiscount) + shipping;

  return {
    ok: true,
    data: {
      items: pricedItems,
      subtotal,
      couponDiscount,
      appliedCouponCode,
      shipping,
      total,
    },
  };
}
