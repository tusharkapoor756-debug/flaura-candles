import { NextResponse } from 'next/server';
import { getSiteConfig, saveSiteConfig } from '@/lib/data';
import { supabaseAdmin } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const noCacheHeaders = {
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    Pragma: 'no-cache',
    Expires: '0',
  };

  try {
    const { data: rows, error } = await supabaseAdmin
      .from('site_config')
      .select('*')
      .in('id', ['current', 'coupons', 'fragrances']);

    if (!error && rows && rows.length > 0) {
      const data = rows.find((r) => r.id === 'current');
      const couponsRow = rows.find((r) => r.id === 'coupons');
      const fragrancesRow = rows.find((r) => r.id === 'fragrances');

      if (data) {
        const coupons = Array.isArray(data.coupons)
          ? data.coupons
          : Array.isArray(couponsRow?.announcements)
            ? couponsRow.announcements
            : [];
        const fragrances = Array.isArray(data.fragrances)
          ? data.fragrances
          : Array.isArray(fragrancesRow?.announcements)
            ? fragrancesRow.announcements
            : [];

        return NextResponse.json(
          {
            announcement: data.announcement,
            announcements: data.announcements || [],
            announcementMode: data.announcement_mode,
            heroTagline: data.hero_tagline,
            heroSubtitle: data.hero_subtitle,
            heroImage: data.hero_image,
            storyImage: data.story_image,
            giftingImage: data.gifting_image,
            colFloralImage: data.col_floral_image,
            colJarImage: data.col_jar_image,
            colSculptImage: data.col_sculpt_image,
            colHamperImage: data.col_hamper_image,
            phone: data.phone,
            email: data.email,
            instagram: data.instagram,
            instagramUrl: data.instagram_url,
            pinterestUrl: data.pinterest_url,
            youtubeUrl: data.youtube_url,
            whatsapp: data.whatsapp,
            fragrances,
            coupons,
          },
          { headers: noCacheHeaders }
        );
      }
    }
  } catch (dbErr) {
    console.warn('Supabase config fetch error, falling back to local file:', dbErr);
  }

  const config = getSiteConfig();
  return NextResponse.json(config, { headers: noCacheHeaders });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const current = getSiteConfig();
    const updated = { ...current, ...body };
    saveSiteConfig(updated);

    // Sync to Supabase (explicitly check { error } since Supabase JS does not throw on schema/SQL errors)
    const now = new Date().toISOString();
    const { error: mainErr } = await supabaseAdmin.from('site_config').upsert({
      id: 'current',
      announcement: updated.announcement,
      announcements: updated.announcements || [],
      announcement_mode: updated.announcementMode || 'marquee',
      hero_tagline: updated.heroTagline,
      hero_subtitle: updated.heroSubtitle,
      hero_image: updated.heroImage,
      story_image: updated.storyImage,
      gifting_image: updated.giftingImage,
      col_floral_image: updated.colFloralImage,
      col_jar_image: updated.colJarImage,
      col_sculpt_image: updated.colSculptImage,
      col_hamper_image: updated.colHamperImage,
      phone: updated.phone,
      email: updated.email,
      instagram: updated.instagram,
      instagram_url: updated.instagramUrl,
      pinterest_url: updated.pinterestUrl,
      youtube_url: updated.youtubeUrl,
      whatsapp: updated.whatsapp,
      updated_at: now
    }, { onConflict: 'id' });

    if (mainErr) {
      console.error('Supabase config sync error (current):', mainErr);
      return NextResponse.json({ success: false, error: mainErr.message }, { status: 500 });
    }

    // Persist coupons and fragrances in dedicated site_config JSONB rows so it works
    // even when site_config lacks dedicated coupons/fragrances columns.
    const { error: couponsErr } = await supabaseAdmin.from('site_config').upsert({
      id: 'coupons',
      announcements: updated.coupons || [],
      updated_at: now
    }, { onConflict: 'id' });

    if (couponsErr) {
      console.error('Supabase config sync error (coupons):', couponsErr);
      return NextResponse.json({ success: false, error: couponsErr.message }, { status: 500 });
    }

    const { error: fragrancesErr } = await supabaseAdmin.from('site_config').upsert({
      id: 'fragrances',
      announcements: updated.fragrances || [],
      updated_at: now
    }, { onConflict: 'id' });

    if (fragrancesErr) {
      console.error('Supabase config sync error (fragrances):', fragrancesErr);
      return NextResponse.json({ success: false, error: fragrancesErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, config: updated });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
