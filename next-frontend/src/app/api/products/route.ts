import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { saveProducts, Product } from '@/lib/data';
import { supabaseAdmin } from '@/lib/supabase';
import { isAdminAuthenticated } from '@/lib/adminAuth';
import { getServerProducts, invalidateCatalogCaches } from '@/lib/orderPricing';
import { isSameOriginRequest } from '@/lib/rateLimit';

const PUBLIC_CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
};

export async function GET() {
  const products = await getServerProducts();
  return NextResponse.json(products, { headers: PUBLIC_CACHE_HEADERS });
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
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ success: false, error: 'Invalid request payload.' }, { status: 400 });
    }

    // Always read live Supabase state on mutation
    invalidateCatalogCaches();
    const products = [...(await getServerProducts())];

    // Check if updating existing product
    if (typeof body.id === 'string' && body.id.trim()) {
      const targetId = body.id.trim();
      const idx = products.findIndex((p: Product) => p.id === targetId);
      if (idx !== -1) {
        const existing = products[idx];
        const nextPrice =
          body.price !== undefined ? Number(body.price) : Number(existing.price);
        if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
          return NextResponse.json(
            { success: false, error: 'Product price must be greater than 0.' },
            { status: 400 }
          );
        }

        const nextOriginalPrice =
          body.original_price !== undefined
            ? Math.max(0, Number(body.original_price) || 0)
            : Number(existing.original_price) || 0;

        const updatedProduct: Product = {
          ...existing,
          sku: body.sku !== undefined ? String(body.sku).slice(0, 60) : existing.sku,
          name: body.name !== undefined ? String(body.name).trim().slice(0, 160) : existing.name,
          slug:
            body.slug !== undefined
              ? String(body.slug).trim().slice(0, 180)
              : existing.slug,
          category:
            body.category !== undefined
              ? String(body.category).trim().slice(0, 80)
              : existing.category,
          collection:
            body.collection !== undefined
              ? String(body.collection).trim().slice(0, 80)
              : existing.collection,
          discount_tag:
            body.discount_tag !== undefined
              ? String(body.discount_tag).trim().slice(0, 40)
              : existing.discount_tag,
          price: nextPrice,
          original_price: nextOriginalPrice,
          description:
            body.description !== undefined
              ? String(body.description).slice(0, 4000)
              : existing.description,
          weight_grams:
            body.weight_grams !== undefined
              ? String(body.weight_grams).slice(0, 40)
              : existing.weight_grams,
          dimensions:
            body.dimensions !== undefined
              ? String(body.dimensions).slice(0, 80)
              : existing.dimensions,
          fragrance_notes:
            body.fragrance_notes !== undefined
              ? String(body.fragrance_notes).slice(0, 300)
              : existing.fragrance_notes,
          personalization:
            body.personalization !== undefined
              ? String(body.personalization).slice(0, 200)
              : existing.personalization,
          primary_rel:
            body.primary_rel !== undefined
              ? String(body.primary_rel).slice(0, 400)
              : existing.primary_rel,
          has_primary:
            body.has_primary !== undefined ? Boolean(body.has_primary) : existing.has_primary,
          gallery_rels: Array.isArray(body.gallery_rels)
            ? body.gallery_rels.map((g: unknown) => String(g).slice(0, 400))
            : existing.gallery_rels,
          in_stock:
            body.in_stock !== undefined ? Boolean(body.in_stock) : existing.in_stock,
        };

        const { error: dbErr } = await supabaseAdmin.from('products').upsert({
          id: updatedProduct.id,
          sku: updatedProduct.sku,
          name: updatedProduct.name,
          slug: updatedProduct.slug,
          category: updatedProduct.category,
          collection: updatedProduct.collection,
          discount_tag: updatedProduct.discount_tag,
          price: Number(updatedProduct.price),
          original_price: Number(updatedProduct.original_price),
          description: updatedProduct.description,
          weight_grams: updatedProduct.weight_grams,
          dimensions: updatedProduct.dimensions,
          fragrance_notes: updatedProduct.fragrance_notes,
          personalization: updatedProduct.personalization,
          primary_rel: updatedProduct.primary_rel,
          has_primary: updatedProduct.has_primary,
          gallery_rels: updatedProduct.gallery_rels,
          in_stock: updatedProduct.in_stock,
          updated_at: new Date().toISOString(),
        });

        if (dbErr) {
          console.error('Supabase product update error:', dbErr);
          return NextResponse.json({ success: false, error: dbErr.message }, { status: 500 });
        }

        products[idx] = updatedProduct;
        saveProducts(products);
        invalidateCatalogCaches();
        revalidatePath('/');
        revalidatePath('/shop');
        return NextResponse.json({ success: true, product: updatedProduct });
      }
    }

    const rawPrice = Number(body.price);
    if (!Number.isFinite(rawPrice) || rawPrice <= 0) {
      return NextResponse.json(
        { success: false, error: 'Product price must be greater than 0.' },
        { status: 400 }
      );
    }

    // Generate Auto SKU if not provided
    const category = String(body.category || 'Jar Candles').trim().slice(0, 80);
    let sku = typeof body.sku === 'string' && body.sku.trim() ? body.sku.trim().slice(0, 60) : '';
    if (!sku) {
      const prefixMap: Record<string, string> = {
        'Gift Hampers': 'HAM',
        'Ceramic Candles': 'CER',
        'Jar Candles': 'JAR',
        'Wax Sculptures': 'SCU',
        'Bouquets': 'BOU',
        'Cake Candles': 'CAK',
        'Urli Candles': 'URL',
        'Tea Lights': 'TEA',
        'Wax Sachets': 'SAC',
        'Pillar Candles': 'PIL',
      };
      const prefix = prefixMap[category] || 'CAN';
      const existingInCat = products.filter((p: Product) => (p.sku || '').startsWith(`FL-${prefix}-`));
      const nextNum = (existingInCat.length + 1).toString().padStart(3, '0');
      sku = `FL-${prefix}-${nextNum}`;
    }

    const safeName = String(body.name || 'Untitled Candle').trim().slice(0, 160) || 'Untitled Candle';

    // Add new product
    const newProduct: Product = {
      id:
        typeof body.id === 'string' && body.id.trim()
          ? body.id.trim().slice(0, 80)
          : `FLAURA-${Date.now()}`,
      sku,
      name: safeName,
      slug: safeName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'candle',
      category,
      collection: String(body.collection || 'Luxury Jars').trim().slice(0, 80),
      discount_tag: String(body.discount_tag || '').trim().slice(0, 40),
      price: rawPrice,
      original_price: Math.max(0, Number(body.original_price) || 0),
      description: String(body.description || '').slice(0, 4000),
      weight_grams: String(body.weight_grams || '200g').slice(0, 40),
      dimensions: String(body.dimensions || '8cm x 8cm').slice(0, 80),
      fragrance_notes: String(body.fragrance_notes || '').slice(0, 300),
      personalization: String(body.personalization || '').slice(0, 200),
      primary_rel: String(body.primary_rel || 'Jar-Candles/placeholder.jpg').slice(0, 400),
      has_primary: body.has_primary !== undefined ? Boolean(body.has_primary) : true,
      gallery_rels: Array.isArray(body.gallery_rels)
        ? body.gallery_rels.map((g: unknown) => String(g).slice(0, 400))
        : [],
      in_stock: body.in_stock !== undefined ? Boolean(body.in_stock) : true,
    };

    const { error: insertErr } = await supabaseAdmin.from('products').insert({
      id: newProduct.id,
      sku: newProduct.sku,
      name: newProduct.name,
      slug: newProduct.slug,
      category: newProduct.category,
      collection: newProduct.collection,
      discount_tag: newProduct.discount_tag,
      price: Number(newProduct.price),
      original_price: Number(newProduct.original_price),
      description: newProduct.description,
      weight_grams: newProduct.weight_grams,
      dimensions: newProduct.dimensions,
      fragrance_notes: newProduct.fragrance_notes,
      personalization: newProduct.personalization,
      primary_rel: newProduct.primary_rel,
      has_primary: newProduct.has_primary,
      gallery_rels: newProduct.gallery_rels,
      in_stock: newProduct.in_stock,
      created_at: new Date().toISOString(),
    });

    if (insertErr) {
      console.error('Supabase product insert error:', insertErr);
      return NextResponse.json({ success: false, error: insertErr.message }, { status: 500 });
    }

    products.unshift(newProduct);
    saveProducts(products);
    invalidateCatalogCaches();
    revalidatePath('/');
    revalidatePath('/shop');
    return NextResponse.json({ success: true, product: newProduct });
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
      return NextResponse.json({ success: false, error: 'Product ID required' }, { status: 400 });
    }

    const { error: deleteErr } = await supabaseAdmin.from('products').delete().eq('id', id);
    if (deleteErr) {
      console.error('Supabase product delete error:', deleteErr);
      return NextResponse.json({ success: false, error: deleteErr.message }, { status: 500 });
    }

    invalidateCatalogCaches();
    const products = (await getServerProducts()).filter((p) => p.id !== id);
    saveProducts(products);
    invalidateCatalogCaches();
    revalidatePath('/');
    revalidatePath('/shop');

    return NextResponse.json({ success: true, message: 'Deleted successfully' });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
