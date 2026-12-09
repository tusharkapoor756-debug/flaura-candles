import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { supabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const configPath = path.join(process.cwd(), 'public', 'hamper_config.json');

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
          boxes: data.boxes ?? [],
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
      const data = fs.readFileSync(configPath, 'utf8');
      return NextResponse.json(JSON.parse(data), { headers: noCacheHeaders });
    }
  } catch (err) {
    console.error('Error reading hamper config:', err);
  }
  return NextResponse.json(
    {
      maxItems: 6,
      discountPercent: 10,
      discountMinItems: 4,
      boxes: [],
      seals: [],
    },
    { headers: noCacheHeaders }
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Sync to Supabase
    const { error: dbError } = await supabaseAdmin.from('hamper_config').upsert(
      {
        id: 'current',
        max_items: body.maxItems ?? 6,
        discount_percent: body.discountPercent ?? 10,
        discount_min_items: body.discountMinItems ?? 4,
        boxes: body.boxes ?? [],
        seals: body.seals ?? [],
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    if (dbError) {
      console.error('Supabase hamper config sync error:', dbError);
    }

    try {
      fs.writeFileSync(configPath, JSON.stringify(body, null, 2), 'utf8');
    } catch (fsErr) {
      console.warn('Local file write skipped:', fsErr);
    }

    if (dbError && process.env.VERCEL) {
      return NextResponse.json(
        { success: false, error: dbError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, config: body });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
