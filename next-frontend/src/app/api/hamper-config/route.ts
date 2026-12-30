import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { supabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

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

export async function GET() {
  const noCacheHeaders = {
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    Pragma: 'no-cache',
    Expires: '0',
  };

  try {
    const { data, error } = await supabaseAdmin
      .from('hamper_config')
      .select('*')
      .eq('id', 'current')
      .single();

    if (!error && data) {
      return NextResponse.json(
        {
          maxItems: data.max_items ?? 6,
          discountPercent: data.discount_percent ?? 10,
          discountMinItems: data.discount_min_items ?? 4,
          boxes: normalizeBoxes(data.boxes),
          seals: data.seals ?? [],
        },
        { headers: noCacheHeaders }
      );
    }
  } catch (dbErr) {
    console.warn('Supabase hamper config fetch error:', dbErr);
  }

  try {
    if (fs.existsSync(configPath)) {
      const data = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      return NextResponse.json(
        { ...data, boxes: normalizeBoxes(data.boxes) },
        { headers: noCacheHeaders }
      );
    }
  } catch (err) {
    console.error('Error reading hamper config:', err);
  }
  return NextResponse.json(
    {
      maxItems: 6,
      discountPercent: 10,
      discountMinItems: 4,
      boxes: [DEFAULT_NAVY_BOX, DEFAULT_HAMPER_BAG],
      seals: [],
    },
    { headers: noCacheHeaders }
  );
}

export async function POST(request: Request) {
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

    const normalizedConfig = {
      maxItems,
      discountPercent,
      discountMinItems,
      boxes: Array.isArray(body.boxes) ? body.boxes : [],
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
    }

    try {
      fs.writeFileSync(configPath, JSON.stringify(normalizedConfig, null, 2), 'utf8');
    } catch (fsErr) {
      console.warn('Local file write skipped:', fsErr);
    }

    if (dbError && process.env.VERCEL) {
      return NextResponse.json(
        { success: false, error: dbError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, config: normalizedConfig });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
