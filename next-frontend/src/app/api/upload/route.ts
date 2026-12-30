import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { supabaseAdmin } from '@/lib/supabase';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { isSameOriginRequest } from '@/lib/rateLimit';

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

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ success: false, error: 'Invalid request origin.' }, { status: 403 });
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
