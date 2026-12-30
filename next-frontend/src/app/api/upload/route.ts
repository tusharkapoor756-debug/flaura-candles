import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { supabaseAdmin } from '@/lib/supabase';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { checkRateLimit, getClientIp, isSameOriginRequest } from '@/lib/rateLimit';

const ALLOWED_FOLDERS = new Set(['products', 'reels', 'site', 'hampers', 'homepage']);

const ALLOWED_MIME_TO_EXT: Record<string, string[]> = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/gif': ['.gif'],
  'image/avif': ['.avif'],
  'video/mp4': ['.mp4'],
  'video/webm': ['.webm'],
  'video/quicktime': ['.mov'],
};

function matchesMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;
  switch (mimeType) {
    case 'image/jpeg':
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case 'image/png':
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    case 'image/gif': {
      const sig = buffer.subarray(0, 6).toString('ascii');
      return sig === 'GIF87a' || sig === 'GIF89a';
    }
    case 'image/webp':
      return (
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case 'image/avif': {
      const ftyp = buffer.subarray(4, 8).toString('ascii');
      const brand = buffer.subarray(8, 12).toString('ascii');
      return ftyp === 'ftyp' && (brand === 'avif' || brand === 'avis' || brand === 'mif1');
    }
    case 'video/mp4':
    case 'video/quicktime': {
      return buffer.subarray(4, 8).toString('ascii') === 'ftyp';
    }
    case 'video/webm':
      return (
        buffer[0] === 0x1a &&
        buffer[1] === 0x45 &&
        buffer[2] === 0xdf &&
        buffer[3] === 0xa3
      );
    default:
      return false;
  }
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
  }

  const clientIp = getClientIp(request);
  const limit = await checkRateLimit(`upload:${clientIp}`, 30, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { success: false, error: 'Too many upload requests. Please wait a moment.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } }
    );
  }

  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  const contentLength = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_VIDEO_BYTES + 1024 * 1024) {
    return NextResponse.json(
      { success: false, error: 'Upload payload exceeds maximum allowed size (10 MB).' },
      { status: 413 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const rawFolder = String(formData.get('folder') || 'products').trim().toLowerCase();

    if (!ALLOWED_FOLDERS.has(rawFolder)) {
      return NextResponse.json(
        { success: false, error: 'Invalid upload folder.' },
        { status: 400 }
      );
    }

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    const mimeType = (file.type || '').toLowerCase();
    const allowedExts = ALLOWED_MIME_TO_EXT[mimeType];
    if (!allowedExts) {
      return NextResponse.json(
        { success: false, error: 'Unsupported file type. Only JPEG, PNG, WebP, GIF, AVIF, MP4, WebM, and MOV are allowed.' },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!allowedExts.includes(ext)) {
      return NextResponse.json(
        { success: false, error: 'File extension does not match file MIME type.' },
        { status: 400 }
      );
    }

    const isVideo = mimeType.startsWith('video/');
    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size <= 0 || file.size > maxBytes) {
      return NextResponse.json(
        {
          success: false,
          error: `File size exceeds limit (${isVideo ? '10 MB' : '5 MB'}).`,
        },
        { status: 413 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    if (!matchesMagicBytes(buffer, mimeType)) {
      return NextResponse.json(
        { success: false, error: 'File binary content does not match declared file type.' },
        { status: 400 }
      );
    }

    // Sanitize filename and create timestamped unique name
    const safeBaseName =
      path
        .basename(file.name, ext)
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '_')
        .slice(0, 60) || 'media';
    const fileName = `${safeBaseName}_${Date.now()}${ext}`;
    const storagePath = `${rawFolder}/${fileName}`;

    // Upload to Supabase Storage (works on Vercel read-only filesystem)
    const { error: uploadErr } = await supabaseAdmin.storage
      .from('flaura-media')
      .upload(storagePath, buffer, {
        contentType: mimeType,
        upsert: true,
      });

    if (!uploadErr) {
      const { data: pubData } = supabaseAdmin.storage
        .from('flaura-media')
        .getPublicUrl(storagePath);

      return NextResponse.json({
        success: true,
        url: pubData.publicUrl,
        fileName,
        size: file.size,
        type: file.type,
      });
    }

    console.warn('Supabase storage upload fallback to local fs:', uploadErr.message);

    if (process.env.VERCEL) {
      return NextResponse.json({ success: false, error: uploadErr.message }, { status: 500 });
    }

    // Local filesystem fallback (for local dev only)
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', rawFolder);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, fileName);
    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/${rawFolder}/${fileName}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName,
      size: file.size,
      type: file.type,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Upload failed';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
