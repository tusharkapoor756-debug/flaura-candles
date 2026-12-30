import { NextResponse } from 'next/server';
import { getSiteConfig, saveSiteConfig } from '@/lib/data';
import { supabaseAdmin } from '@/lib/supabase';
import { isAdminAuthenticated } from '@/lib/adminAuth';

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
      .in('id', ['current', 'coupons', 'fragrances', 'settings_extra']);

    if (!error && rows && rows.length > 0) {
      const data = rows.find((r) => r.id === 'current');
      const couponsRow = rows.find((r) => r.id === 'coupons');
      const fragrancesRow = rows.find((r) => r.id === 'fragrances');
      const extraRow = rows.find((r) => r.id === 'settings_extra');
      const extra =
        extraRow?.announcements && typeof extraRow.announcements === 'object' && !Array.isArray(extraRow.announcements)
          ? extraRow.announcements
          : Array.isArray(extraRow?.announcements) && extraRow.announcements[0] && typeof extraRow.announcements[0] === 'object'
            ? extraRow.announcements[0]
            : {};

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

        const localFallback = getSiteConfig();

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
            singleGiftPackagingFee: Number(extra.singleGiftPackagingFee ?? localFallback.singleGiftPackagingFee ?? 49),
            comboBoxExtraFee: Number(extra.comboBoxExtraFee ?? localFallback.comboBoxExtraFee ?? 149),
            razorpayEnabled: Boolean(extra.razorpayEnabled ?? localFallback.razorpayEnabled ?? false),
            razorpayKeyId: String(extra.razorpayKeyId ?? localFallback.razorpayKeyId ?? ''),
            shiprocketEmail: String(extra.shiprocketEmail ?? localFallback.shiprocketEmail ?? ''),
            shiprocketPickupLocation: String(extra.shiprocketPickupLocation ?? localFallback.shiprocketPickupLocation ?? 'Primary'),
            shiprocketAutoPush: Boolean(extra.shiprocketAutoPush ?? localFallback.shiprocketAutoPush ?? false),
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
  return NextResponse.json(
    {
      singleGiftPackagingFee: 49,
      comboBoxExtraFee: 149,
      razorpayEnabled: false,
      razorpayKeyId: '',
      shiprocketEmail: '',
      shiprocketPickupLocation: 'Primary',
      shiprocketAutoPush: false,
      ...config,
    },
    { headers: noCacheHeaders }
  );
}

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    // Strip any accidental secret fields so they never land in public site_config
    const {
      razorpayKeySecret: _ignoreSecret1,
      shiprocketPassword: _ignoreSecret2,
      ...safeBody
    } = body || {};
    void _ignoreSecret1;
    void _ignoreSecret2;

    const current = getSiteConfig();
    const rawSingleFee = Number(safeBody.singleGiftPackagingFee ?? current.singleGiftPackagingFee ?? 49);
    const rawComboFee = Number(safeBody.comboBoxExtraFee ?? current.comboBoxExtraFee ?? 149);
    const updated = {
      ...current,
      ...safeBody,
      singleGiftPackagingFee: Number.isFinite(rawSingleFee) ? Math.max(0, rawSingleFee) : 49,
      comboBoxExtraFee: Number.isFinite(rawComboFee) ? Math.max(0, rawComboFee) : 149,
      razorpayEnabled: Boolean(safeBody.razorpayEnabled ?? current.razorpayEnabled ?? false),
      razorpayKeyId: String(safeBody.razorpayKeyId ?? current.razorpayKeyId ?? '').trim(),
      shiprocketEmail: String(safeBody.shiprocketEmail ?? current.shiprocketEmail ?? '').trim(),
      shiprocketPickupLocation: String(safeBody.shiprocketPickupLocation ?? current.shiprocketPickupLocation ?? 'Primary').trim() || 'Primary',
      shiprocketAutoPush: Boolean(safeBody.shiprocketAutoPush ?? current.shiprocketAutoPush ?? false),
    };
    saveSiteConfig(updated);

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

    const { error: extraErr } = await supabaseAdmin.from('site_config').upsert({
      id: 'settings_extra',
      announcements: [
        {
          singleGiftPackagingFee: updated.singleGiftPackagingFee,
          comboBoxExtraFee: updated.comboBoxExtraFee,
          razorpayEnabled: updated.razorpayEnabled,
          razorpayKeyId: updated.razorpayKeyId,
          shiprocketEmail: updated.shiprocketEmail,
          shiprocketPickupLocation: updated.shiprocketPickupLocation,
          shiprocketAutoPush: updated.shiprocketAutoPush,
        },
      ],
      updated_at: now
    }, { onConflict: 'id' });

    if (extraErr) {
      console.error('Supabase config sync error (settings_extra):', extraErr);
      return NextResponse.json({ success: false, error: extraErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, config: updated });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
