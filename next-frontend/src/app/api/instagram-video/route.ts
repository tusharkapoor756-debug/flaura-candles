import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

function extractShortcode(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname !== 'instagram.com' && !parsed.hostname.endsWith('.instagram.com')) {
      return null;
    }
    const match = parsed.pathname.match(/\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

function unescapeJsonUrl(raw: string): string {
  return raw
    .replace(/\\\//g, '/')
    .replace(/\\u0026/g, '&')
    .replace(/&amp;/g, '&');
}

function extractMp4FromHtml(html: string): string | null {
  const videoUrlMatch = html.match(/"video_url"\s*:\s*"([^"]+)"/);
  if (videoUrlMatch?.[1]) {
    const candidate = unescapeJsonUrl(videoUrlMatch[1]);
    if (candidate.startsWith('http')) {
      return candidate;
    }
  }

  const mp4Match = html.match(/https?:\\?\/\\?\/[^"'\s<>]+\.mp4[^"'\s<>]*/);
  if (mp4Match?.[0]) {
    const candidate = unescapeJsonUrl(mp4Match[0]);
    if (candidate.startsWith('http')) {
      return candidate;
    }
  }

  return null;
}

export async function GET(req: NextRequest) {
  const clientIp = getClientIp(req);
  const limit = await checkRateLimit(`ig_video:${clientIp}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { videoUrl: null, error: 'Too many requests. Please wait a moment.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
    );
  }

  const url = req.nextUrl.searchParams.get('url');
  if (!url) {
    return NextResponse.json({ videoUrl: null, error: 'Missing url parameter' }, { status: 400 });
  }

  const shortcode = extractShortcode(url);
  if (!shortcode) {
    return NextResponse.json({ videoUrl: null, error: 'Invalid Instagram reel URL' }, { status: 400 });
  }

  const headers = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
  };

  const candidates = [
    `https://www.instagram.com/reel/${shortcode}/embed/captioned/`,
    `https://www.instagram.com/reel/${shortcode}/embed/`,
  ];

  for (const target of candidates) {
    try {
      const res = await fetch(target, {
        headers,
        cache: 'no-store',
        redirect: 'manual',
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) continue;
      const html = await res.text();
      const videoUrl = extractMp4FromHtml(html);
      if (videoUrl) {
        return NextResponse.json(
          { videoUrl },
          {
            status: 200,
            headers: {
              'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
            },
          }
        );
      }
    } catch {
      // Try next candidate
    }
  }

  return NextResponse.json(
    { videoUrl: null, error: 'Unable to extract direct video URL from Instagram' },
    { status: 404 }
  );
}
