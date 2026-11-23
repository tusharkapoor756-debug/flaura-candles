import { NextResponse } from 'next/server';
import { getReels, saveReels, ReelItem } from '@/lib/data';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('reels')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      const mapped: ReelItem[] = data.map((r: any) => ({
        id: r.id,
        title: r.title,
        category: r.category,
        instagramUrl: r.instagram_url,
        videoUrl: r.video_url,
        thumbnailUrl: r.thumbnail_url,
        views: r.views,
        caption: r.caption,
        active: r.active
      }));
      return NextResponse.json(mapped);
    }
  } catch (dbErr) {
    console.warn('Supabase reels fetch error, falling back to local file:', dbErr);
  }

  const reels = getReels();
  return NextResponse.json(reels);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const reels = getReels();

    if (body.id) {
      const idx = reels.findIndex(r => r.id === body.id);
      if (idx !== -1) {
        reels[idx] = { ...reels[idx], ...body };
        saveReels(reels);

        // Sync update to Supabase
        try {
          await supabaseAdmin.from('reels').upsert({
            id: reels[idx].id,
            title: reels[idx].title,
            category: reels[idx].category,
            instagram_url: reels[idx].instagramUrl || '',
            video_url: reels[idx].videoUrl || '',
            thumbnail_url: reels[idx].thumbnailUrl || '',
            views: reels[idx].views || '12.4K',
            caption: reels[idx].caption || '',
            active: reels[idx].active !== false
          }, { onConflict: 'id' });
        } catch (dbErr) {
          console.error('Supabase reel sync error:', dbErr);
        }

        return NextResponse.json({ success: true, reel: reels[idx] });
      }
    }

    const newReel: ReelItem = {
      id: body.id || `reel-${Date.now()}`,
      title: body.title || 'Studio Moment',
      category: body.category || 'Behind The Flame',
      instagramUrl: body.instagramUrl || '',
      videoUrl: body.videoUrl || '',
      thumbnailUrl: body.thumbnailUrl || '/assets/reference_crops/story_candle_hd.webp',
      views: body.views || '1.2K',
      caption: body.caption || '',
      active: body.active !== undefined ? body.active : true
    };

    reels.unshift(newReel);
    saveReels(reels);

    // Sync insert to Supabase
    try {
      await supabaseAdmin.from('reels').insert({
        id: newReel.id,
        title: newReel.title,
        category: newReel.category,
        instagram_url: newReel.instagramUrl || '',
        video_url: newReel.videoUrl || '',
        thumbnail_url: newReel.thumbnailUrl || '',
        views: newReel.views || '12.4K',
        caption: newReel.caption || '',
        active: newReel.active !== false
      });
    } catch (dbErr) {
      console.error('Supabase reel insert error:', dbErr);
    }

    return NextResponse.json({ success: true, reel: newReel });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Reel ID required' }, { status: 400 });
    }

    let reels = getReels();
    reels = reels.filter(r => r.id !== id);
    saveReels(reels);

    // Delete in Supabase
    try {
      await supabaseAdmin.from('reels').delete().eq('id', id);
    } catch (dbErr) {
      console.error('Supabase reel delete error:', dbErr);
    }

    return NextResponse.json({ success: true, message: 'Reel deleted successfully' });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
