import { NextResponse } from 'next/server';
import { getProducts, saveProducts, Product } from '@/lib/data';
import { supabaseAdmin } from '@/lib/supabase';
import { isAdminAuthenticated } from '@/lib/adminAuth';

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      // Map database schema to frontend Product interface
      const mapped = data.map((row: any) => ({
        id: row.id,
        sku: row.sku,
        name: row.name,
        slug: row.slug,
        category: row.category,
        collection: row.collection,
        discount_tag: row.discount_tag,
        price: Number(row.price),
        original_price: Number(row.original_price),
        description: row.description,
        weight_grams: row.weight_grams,
        dimensions: row.dimensions,
        fragrance_notes: row.fragrance_notes,
        personalization: row.personalization,
        primary_rel: row.primary_rel,
        has_primary: row.has_primary,
        gallery_rels: row.gallery_rels || [],
        in_stock: row.in_stock,
      }));
      return NextResponse.json(mapped);
    }
  } catch (err) {
    console.warn('Supabase fetch failed, falling back to local storage:', err);
  }

  // Fallback to local JSON
  const products = getProducts();
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const products = getProducts();
    
    // Check if updating existing product
    if (body.id) {
      const idx = products.findIndex((p: Product) => p.id === body.id);
      if (idx !== -1) {
        products[idx] = { ...products[idx], ...body };
        saveProducts(products);

        // Sync to Supabase
        try {
          await supabaseAdmin.from('products').upsert({
            id: products[idx].id,
            sku: products[idx].sku,
            name: products[idx].name,
            slug: products[idx].slug,
            category: products[idx].category,
            collection: products[idx].collection,
            discount_tag: products[idx].discount_tag,
            price: Number(products[idx].price),
            original_price: Number(products[idx].original_price),
            description: products[idx].description,
            weight_grams: products[idx].weight_grams,
            dimensions: products[idx].dimensions,
            fragrance_notes: products[idx].fragrance_notes,
            personalization: products[idx].personalization,
            primary_rel: products[idx].primary_rel,
            has_primary: products[idx].has_primary,
            gallery_rels: products[idx].gallery_rels,
            in_stock: products[idx].in_stock,
            updated_at: new Date().toISOString()
          });
        } catch (dbErr) {
          console.error('Supabase update error:', dbErr);
        }

        return NextResponse.json({ success: true, product: products[idx] });
      }
    }

    // Generate Auto SKU if not provided
    const category = body.category || 'Jar Candles';
    let sku = body.sku;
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
        'Pillar Candles': 'PIL'
      };
      const prefix = prefixMap[category] || 'CAN';
      const existingInCat = products.filter((p: Product) => (p.sku || '').startsWith(`FL-${prefix}-`));
      const nextNum = (existingInCat.length + 1).toString().padStart(3, '0');
      sku = `FL-${prefix}-${nextNum}`;
    }

    // Add new product
    const newProduct: Product = {
      id: body.id || `FLAURA-${Date.now()}`,
      sku,
      name: body.name || 'Untitled Candle',
      slug: (body.name || 'candle').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      category: body.category || 'Jar Candles',
      collection: body.collection || 'Luxury Jars',
      discount_tag: body.discount_tag || '',
      price: Number(body.price) || 499,
      original_price: Number(body.original_price) || 699,
      description: body.description || '',
      weight_grams: body.weight_grams || '200g',
      dimensions: body.dimensions || '8cm x 8cm',
      fragrance_notes: body.fragrance_notes || '',
      personalization: body.personalization || '',
      primary_rel: body.primary_rel || 'Jar-Candles/placeholder.jpg',
      has_primary: body.has_primary !== undefined ? body.has_primary : true,
      gallery_rels: Array.isArray(body.gallery_rels) ? body.gallery_rels : [],
      in_stock: body.in_stock !== undefined ? body.in_stock : true
    };

    products.unshift(newProduct);
    saveProducts(products);

    // Sync to Supabase
    try {
      await supabaseAdmin.from('products').insert({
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
        created_at: new Date().toISOString()
      });
    } catch (dbErr) {
      console.error('Supabase insert error:', dbErr);
    }

    return NextResponse.json({ success: true, product: newProduct });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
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

    let products = getProducts();
    products = products.filter(p => p.id !== id);
    saveProducts(products);

    // Sync deletion to Supabase
    try {
      await supabaseAdmin.from('products').delete().eq('id', id);
    } catch (dbErr) {
      console.error('Supabase delete error:', dbErr);
    }

    return NextResponse.json({ success: true, message: 'Deleted successfully' });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: errorMsg }, { status: 500 });
  }
}
