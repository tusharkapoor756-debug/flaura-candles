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
    const { data, error } = await supabaseAdmin
      .from('site_config')
      .select('*')
      .eq('id', 'current')
      .single();

    if (!error && data) {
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
          fragrances: data.fragrances || [],
          coupons: data.coupons || [],
        },
        { headers: noCacheHeaders }
      );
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

    // Sync to Supabase
    try {
      await supabaseAdmin.from('site_config').upsert({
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
        fragrances: updated.fragrances || [],
        coupons: updated.coupons || [],
        updated_at: new Date().toISOString()
      }, { onConflict: 'id' });
    } catch (dbErr) {
      console.error('Supabase config sync error:', dbErr);
    }

    return NextResponse.json({ success: true, config: updated });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
