import { NextResponse } from 'next/server';
import { getSiteConfig, saveSiteConfig } from '@/lib/data';
import { getServerSiteConfig, invalidateServerSiteConfigCache } from '@/lib/configServer';
import { supabaseAdmin } from '@/lib/supabase';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { isSameOriginRequest } from '@/lib/rateLimit';

const PUBLIC_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
};

export async function GET() {
  const cfg = await getServerSiteConfig();

  // Strip internal/admin Shiprocket settings from public unauthenticated config
  const {
    shiprocketEmail: _srEmail,
    shiprocketPickupLocation: _srPickup,
    shiprocketAutoPush: _srAuto,
    ...publicConfig
  } = cfg;
  void _srEmail;
  void _srPickup;
  void _srAuto;

  return NextResponse.json(
    {
      ...publicConfig,
      singleGiftPackagingFee: publicConfig.singleGiftPackagingFee ?? 49,
      comboBoxExtraFee: publicConfig.comboBoxExtraFee ?? 149,
      razorpayEnabled: Boolean(publicConfig.razorpayEnabled),
      razorpayKeyId: publicConfig.razorpayKeyId || '',
      fragrances: publicConfig.fragrances || [],
      coupons: publicConfig.coupons || [],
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
      shiprocketPickupLocation:
        String(safeBody.shiprocketPickupLocation ?? current.shiprocketPickupLocation ?? 'Primary').trim() ||
        'Primary',
      shiprocketAutoPush: Boolean(safeBody.shiprocketAutoPush ?? current.shiprocketAutoPush ?? false),
    };
    saveSiteConfig(updated);

    const now = new Date().toISOString();
    const { error: mainErr } = await supabaseAdmin.from('site_config').upsert(
      {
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
        updated_at: now,
      },
      { onConflict: 'id' }
    );

    if (mainErr) {
      console.error('Supabase config sync error (current):', mainErr);
      return NextResponse.json({ success: false, error: mainErr.message }, { status: 500 });
    }

    const { error: couponsErr } = await supabaseAdmin.from('site_config').upsert(
      {
        id: 'coupons',
        announcements: updated.coupons || [],
        updated_at: now,
      },
      { onConflict: 'id' }
    );

    if (couponsErr) {
      console.error('Supabase config sync error (coupons):', couponsErr);
      return NextResponse.json({ success: false, error: couponsErr.message }, { status: 500 });
    }

    const { error: fragrancesErr } = await supabaseAdmin.from('site_config').upsert(
      {
        id: 'fragrances',
        announcements: updated.fragrances || [],
        updated_at: now,
      },
      { onConflict: 'id' }
    );

    if (fragrancesErr) {
      console.error('Supabase config sync error (fragrances):', fragrancesErr);
      return NextResponse.json({ success: false, error: fragrancesErr.message }, { status: 500 });
    }

    const { error: extraErr } = await supabaseAdmin.from('site_config').upsert(
      {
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
        updated_at: now,
      },
      { onConflict: 'id' }
    );

    if (extraErr) {
      console.error('Supabase config sync error (settings_extra):', extraErr);
      return NextResponse.json({ success: false, error: extraErr.message }, { status: 500 });
    }

    invalidateServerSiteConfigCache();
    return NextResponse.json({ success: true, config: updated });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
