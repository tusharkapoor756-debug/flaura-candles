import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getReels, saveReels, ReelItem } from '@/lib/data';
import { supabaseAdmin } from '@/lib/supabase';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { cachedFetch, invalidateCache } from '@/lib/cache';
import { isSameOriginRequest } from '@/lib/rateLimit';

const REELS_CACHE_KEY = 'server_reels_list';

async function getServerReels(): Promise<ReelItem[]> {
  return cachedFetch<ReelItem[]>(REELS_CACHE_KEY, 30_000, async () => {
    try {
      const { data, error } = await supabaseAdmin
        .from('reels')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return data.map((r: Record<string, unknown>) => ({
          id: String(r.id),
          title: String(r.title || ''),
          category: String(r.category || ''),
          instagramUrl: r.instagram_url ? String(r.instagram_url) : '',
          videoUrl: r.video_url ? String(r.video_url) : '',
          thumbnailUrl: String(r.thumbnail_url || ''),
          views: r.views ? String(r.views) : '',
          caption: r.caption ? String(r.caption) : '',
          active: r.active !== false,
        }));
      }
    } catch (dbErr) {
      console.warn('Supabase reels fetch error, falling back to local file:', dbErr);
    }

    return getReels();
  });
}

const PUBLIC_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
};

function isValidEmbedSourceUrl(raw: string): boolean {
  if (!raw) return true;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'instagram.com' ||
      host.endsWith('.instagram.com') ||
      host === 'youtube.com' ||
      host.endsWith('.youtube.com') ||
      host === 'youtu.be'
    );
  } catch {
    return false;
  }
}

function isValidMediaUrl(raw: string): boolean {
  if (!raw) return true;
  if (raw.startsWith('/') && !raw.startsWith('//')) return true;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function GET() {
  const reels = await getServerReels();
  return NextResponse.json(reels, { headers: PUBLIC_CACHE_HEADERS });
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
    const instagramUrl = typeof body?.instagramUrl === 'string' ? body.instagramUrl.trim() : '';
    const videoUrl = typeof body?.videoUrl === 'string' ? body.videoUrl.trim() : '';
    const thumbnailUrl = typeof body?.thumbnailUrl === 'string' ? body.thumbnailUrl.trim() : '';

    if (instagramUrl && !isValidEmbedSourceUrl(instagramUrl)) {
      return NextResponse.json(
        { success: false, error: 'Invalid Instagram or YouTube URL. Only https://instagram.com or youtube.com links are allowed.' },
        { status: 400 }
      );
    }
    if (videoUrl && !isValidMediaUrl(videoUrl)) {
      return NextResponse.json({ success: false, error: 'Invalid video URL.' }, { status: 400 });
    }
    if (thumbnailUrl && !isValidMediaUrl(thumbnailUrl)) {
      return NextResponse.json({ success: false, error: 'Invalid thumbnail URL.' }, { status: 400 });
    }

    invalidateCache(REELS_CACHE_KEY);
    const reels = [...(await getServerReels())];

    if (typeof body.id === 'string' && body.id.trim()) {
      const idx = reels.findIndex((r) => r.id === body.id.trim());
      if (idx !== -1) {
        const updatedReel: ReelItem = {
          ...reels[idx],
          title:
            body.title !== undefined
              ? String(body.title).slice(0, 140)
              : reels[idx].title,
          category:
            body.category !== undefined
              ? String(body.category).slice(0, 80)
              : reels[idx].category,
          instagramUrl,
          videoUrl,
          thumbnailUrl: thumbnailUrl || reels[idx].thumbnailUrl,
          views:
            body.views !== undefined
              ? String(body.views).slice(0, 30)
              : reels[idx].views,
          caption:
            body.caption !== undefined
              ? String(body.caption).slice(0, 500)
              : reels[idx].caption,
          active: body.active !== undefined ? Boolean(body.active) : reels[idx].active,
        };

        const { error: upsertErr } = await supabaseAdmin.from('reels').upsert(
          {
            id: updatedReel.id,
            title: updatedReel.title,
            category: updatedReel.category,
            instagram_url: updatedReel.instagramUrl || '',
            video_url: updatedReel.videoUrl || '',
            thumbnail_url: updatedReel.thumbnailUrl || '',
            views: updatedReel.views || '12.4K',
            caption: updatedReel.caption || '',
            active: updatedReel.active !== false,
          },
          { onConflict: 'id' }
        );

        if (upsertErr) {
          console.error('Supabase reel sync error:', upsertErr);
          return NextResponse.json({ success: false, error: upsertErr.message }, { status: 500 });
        }

        reels[idx] = updatedReel;
        saveReels(reels);
        invalidateCache(REELS_CACHE_KEY);
        revalidatePath('/');
        return NextResponse.json({ success: true, reel: updatedReel });
      }
    }

    const newReel: ReelItem = {
      id: typeof body.id === 'string' && body.id.trim() ? body.id.trim().slice(0, 80) : `reel-${Date.now()}`,
      title: String(body.title || 'Studio Moment').slice(0, 140),
      category: String(body.category || 'Behind The Flame').slice(0, 80),
      instagramUrl,
      videoUrl,
      thumbnailUrl: thumbnailUrl || '/assets/reference_crops/story_candle_hd.webp',
      views: String(body.views || '1.2K').slice(0, 30),
      caption: String(body.caption || '').slice(0, 500),
      active: body.active !== undefined ? Boolean(body.active) : true,
    };

    const { error: insertErr } = await supabaseAdmin.from('reels').insert({
      id: newReel.id,
      title: newReel.title,
      category: newReel.category,
      instagram_url: newReel.instagramUrl || '',
      video_url: newReel.videoUrl || '',
      thumbnail_url: newReel.thumbnailUrl || '',
      views: newReel.views || '12.4K',
      caption: newReel.caption || '',
      active: newReel.active !== false,
    });

    if (insertErr) {
      console.error('Supabase reel insert error:', insertErr);
      return NextResponse.json({ success: false, error: insertErr.message }, { status: 500 });
    }

    reels.unshift(newReel);
    saveReels(reels);
    invalidateCache(REELS_CACHE_KEY);
    revalidatePath('/');
    return NextResponse.json({ success: true, reel: newReel });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }

  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Reel ID required' }, { status: 400 });
    }

    const { error: deleteErr } = await supabaseAdmin.from('reels').delete().eq('id', id);
    if (deleteErr) {
      console.error('Supabase reel delete error:', deleteErr);
      return NextResponse.json({ success: false, error: deleteErr.message }, { status: 500 });
    }

    invalidateCache(REELS_CACHE_KEY);
    const reels = (await getServerReels()).filter((r) => r.id !== id);
    saveReels(reels);
    invalidateCache(REELS_CACHE_KEY);
    revalidatePath('/');
    return NextResponse.json({ success: true, message: 'Reel deleted successfully' });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
