import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const folder = (formData.get('folder') as string) || 'products';

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Sanitize filename and create timestamped unique name
    const ext = path.extname(file.name) || (file.type.includes('video') ? '.mp4' : '.jpg');
    const safeBaseName = path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '_');
    const fileName = `${safeBaseName}_${Date.now()}${ext}`;
    const storagePath = `${folder}/${fileName}`;

    // Upload to Supabase Storage (works on Vercel read-only filesystem)
    const { error: uploadErr } = await supabaseAdmin.storage
      .from('flaura-media')
      .upload(storagePath, buffer, {
        contentType: file.type || (file.type.includes('video') ? 'video/mp4' : 'image/webp'),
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

    // Local filesystem fallback (for local dev only)
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', folder);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const filePath = path.join(uploadDir, fileName);
    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/uploads/${folder}/${fileName}`;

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
