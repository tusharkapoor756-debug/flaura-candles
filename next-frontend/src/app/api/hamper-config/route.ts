import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import fs from 'fs';
import path from 'path';
import { supabaseAdmin } from '@/lib/supabase';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { getServerHamperConfig, invalidateHamperConfigCache } from '@/lib/orderPricing';
import { isSameOriginRequest } from '@/lib/rateLimit';

const configPath = path.join(process.cwd(), 'public', 'hamper_config.json');

interface BoxConfigItem {
  id?: string;
  title?: string;
  subtitle?: string;
  price?: number;
  image?: string;
  inStock?: boolean;
  [key: string]: unknown;
}

const DEFAULT_NAVY_BOX: BoxConfigItem = {
  id: 'box-pine-wooden',
  title: 'Signature Navy Keepsake Box',
  subtitle: 'Signature 8×8×3″ navy-blue keepsake box with shredded paper bed & botanical seal',
  price: 299,
  image: '/assets/reference_crops/story_candle_hd.jpg',
  inStock: true,
};

const DEFAULT_HAMPER_BAG: BoxConfigItem = {
  id: 'bag-hamper',
  title: 'Signature Flaura Hamper Bag',
  subtitle: 'Luxury structured gift bag with satin ribbon handles & shredded tissue bed',
  price: 99,
  image: '/assets/reference_crops/ref_col_hamper_hd.jpg',
  inStock: true,
};

function normalizeBoxes(boxes: unknown): BoxConfigItem[] {
  const list = Array.isArray(boxes) ? boxes : [];
  const normalized = list.map((raw) => {
    const box = (raw && typeof raw === 'object' ? raw : {}) as BoxConfigItem;
    const isLegacyPine =
      (typeof box.title === 'string' && /pine\s*(?:wood|wooden)?\s*(?:crate|box)|artisanal\s+wooden/i.test(box.title)) ||
      box.id === 'box-pine-wooden';
    if (!isLegacyPine) return box;
    return {
      ...box,
      title:
        typeof box.title === 'string' && /pine\s*(?:wood|wooden)?\s*(?:crate|box)|artisanal\s+wooden/i.test(box.title)
          ? 'Signature Navy Keepsake Box'
          : box.title || 'Signature Navy Keepsake Box',
      subtitle:
        typeof box.subtitle === 'string' && /pine\s*(?:wood|wooden)?\s*(?:crate|box)|wooden\s*pine/i.test(box.subtitle)
          ? 'Signature 8×8×3″ navy-blue keepsake box with shredded paper bed & botanical seal'
          : box.subtitle,
    };
  });

  if (normalized.length === 0) {
    return [DEFAULT_NAVY_BOX, DEFAULT_HAMPER_BAG];
  }

  const hasBag = normalized.some(
    (b) =>
      b.id === 'bag-hamper' ||
      b.id === 'box-hamper-bag' ||
      (typeof b.title === 'string' && /hamper\s*bag/i.test(b.title))
  );

  if (!hasBag) {
    return [normalized[0], DEFAULT_HAMPER_BAG, ...normalized.slice(1)];
  }

  return normalized;
}

const PUBLIC_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
};

export async function GET() {
  const config = await getServerHamperConfig();
  return NextResponse.json(
    {
      maxItems: config.maxItems ?? 6,
      discountPercent: config.discountPercent ?? 10,
      discountMinItems: config.discountMinItems ?? 4,
      boxes: normalizeBoxes(config.boxes),
      seals: config.seals ?? [],
    },
    { headers: PUBLIC_CACHE_HEADERS }
  );
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }

  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();

    const rawMaxItems = Number(body.maxItems ?? 6);
    const maxItems = Number.isFinite(rawMaxItems) ? Math.max(1, Math.floor(rawMaxItems)) : 6;
    const rawDiscountPercent = Number(body.discountPercent ?? 10);
    const discountPercent = Number.isFinite(rawDiscountPercent)
      ? Math.min(100, Math.max(0, rawDiscountPercent))
      : 10;
    const rawDiscountMinItems = Number(body.discountMinItems ?? 4);
    const discountMinItems = Number.isFinite(rawDiscountMinItems)
      ? Math.max(1, Math.floor(rawDiscountMinItems))
      : 4;

    const rawBoxes = Array.isArray(body.boxes) ? body.boxes : [];
    const normalizedBoxes: BoxConfigItem[] = [];
    for (const rawBox of rawBoxes) {
      if (!rawBox || typeof rawBox !== 'object' || Array.isArray(rawBox)) {
        return NextResponse.json(
          { success: false, error: 'Each hamper box must be a valid object.' },
          { status: 400 }
        );
      }
      const box = rawBox as BoxConfigItem;
      const price = Number(box.price ?? 0);
      if (!Number.isFinite(price) || price < 0) {
        return NextResponse.json(
          { success: false, error: 'Box price must be a non-negative number (>= 0).' },
          { status: 400 }
        );
      }
      normalizedBoxes.push({ ...box, price });
    }

    const normalizedConfig = {
      maxItems,
      discountPercent,
      discountMinItems,
      boxes: normalizedBoxes,
      seals: Array.isArray(body.seals) ? body.seals : [],
    };

    // Sync to Supabase
    const { error: dbError } = await supabaseAdmin.from('hamper_config').upsert(
      {
        id: 'current',
        max_items: normalizedConfig.maxItems,
        discount_percent: normalizedConfig.discountPercent,
        discount_min_items: normalizedConfig.discountMinItems,
        boxes: normalizedConfig.boxes,
        seals: normalizedConfig.seals,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    if (dbError) {
      console.error('Supabase hamper config sync error:', dbError);
      return NextResponse.json(
        { success: false, error: dbError.message },
        { status: 500 }
      );
    }

    try {
      fs.writeFileSync(configPath, JSON.stringify(normalizedConfig, null, 2), 'utf8');
    } catch (fsErr) {
      console.warn('Local file write skipped:', fsErr);
    }

    invalidateHamperConfigCache();
    revalidatePath('/');
    revalidatePath('/custom-hamper');
    return NextResponse.json({ success: true, config: normalizedConfig });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
