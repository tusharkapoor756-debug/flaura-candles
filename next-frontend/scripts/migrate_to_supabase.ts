import { supabaseAdmin } from '../src/lib/supabase';
import fs from 'fs';
import path from 'path';

async function migrateData() {
  console.log('🚀 Starting Supabase Data Migration...');

  // 1. Check connection
  try {
    const { data, error } = await supabaseAdmin.from('products').select('id').limit(1);
    if (error) {
      console.log('⚠️ Error checking products table:', error.message);
      console.log('💡 Note: Please run supabase_schema.sql in Supabase SQL Editor if tables do not exist yet.');
      return;
    }
    console.log('✅ Connected to Supabase products table successfully!');

    // 2. Migrate Products
    const productsPath = path.join(process.cwd(), 'public', 'products.json');
    if (fs.existsSync(productsPath)) {
      const raw = fs.readFileSync(productsPath, 'utf-8');
      const products = JSON.parse(raw);
      console.log(`📦 Found ${products.length} products to migrate...`);

      const formatted = products.map((p: any) => ({
        id: p.id,
        sku: p.sku || `FL-${p.category ? p.category.substring(0, 3).toUpperCase() : 'CAN'}-${p.id.padStart(3, '0')}`,
        name: p.name,
        slug: p.slug,
        category: p.category,
        collection: p.collection || '',
        discount_tag: p.discount_tag || '',
        price: p.price || 0,
        original_price: p.original_price || p.price || 0,
        description: p.description || '',
        weight_grams: p.weight_grams || '',
        dimensions: p.dimensions || '',
        fragrance_notes: p.fragrance_notes || '',
        personalization: p.personalization || '',
        primary_rel: p.primary_rel || '',
        has_primary: p.has_primary !== false,
        gallery_rels: p.gallery_rels || [],
        in_stock: p.in_stock !== false,
      }));

      // Batch upsert 50 at a time
      for (let i = 0; i < formatted.length; i += 50) {
        const batch = formatted.slice(i, i + 50);
        const { error: upsertErr } = await supabaseAdmin.from('products').upsert(batch, { onConflict: 'id' });
        if (upsertErr) {
          console.error(`❌ Batch ${i} error:`, upsertErr.message);
        } else {
          console.log(`✅ Upserted products ${i + 1} to ${Math.min(i + 50, formatted.length)}`);
        }
      }
    }

    // 3. Migrate Site Config
    const configPath = path.join(process.cwd(), 'public', 'site_config.json');
    if (fs.existsSync(configPath)) {
      const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
      const formattedConfig = {
        id: 'current',
        announcement: config.announcement,
        announcements: config.announcements || [],
        announcement_mode: config.announcementMode || 'marquee',
        hero_tagline: config.heroTagline,
        hero_subtitle: config.heroSubtitle,
        hero_image: config.heroImage,
        story_image: config.storyImage,
        gifting_image: config.giftingImage,
        col_floral_image: config.colFloralImage,
        col_jar_image: config.colJarImage,
        col_sculpt_image: config.colSculptImage,
        col_hamper_image: config.colHamperImage,
        phone: config.phone,
        email: config.email,
        instagram: config.instagram,
        instagram_url: config.instagramUrl,
        pinterest_url: config.pinterestUrl,
        youtube_url: config.youtubeUrl,
        whatsapp: config.whatsapp,
      };

      const { error: configErr } = await supabaseAdmin.from('site_config').upsert(formattedConfig, { onConflict: 'id' });
      if (configErr) {
        console.error('❌ Site config migration error:', configErr.message);
      } else {
        console.log('✅ Site config migrated to Supabase!');
      }
    }

    // 4. Migrate Reels
    const reelsPath = path.join(process.cwd(), 'public', 'reels.json');
    if (fs.existsSync(reelsPath)) {
      const reels = JSON.parse(fs.readFileSync(reelsPath, 'utf-8'));
      const formattedReels = reels.map((r: any) => ({
        id: r.id,
        title: r.title,
        category: r.category || 'Atelier Highlight',
        instagram_url: r.instagramUrl || '',
        video_url: r.videoUrl || '',
        thumbnail_url: r.thumbnailUrl || '',
        views: r.views || '12.4K',
        caption: r.caption || '',
        active: r.active !== false,
      }));

      const { error: reelsErr } = await supabaseAdmin.from('reels').upsert(formattedReels, { onConflict: 'id' });
      if (reelsErr) {
        console.error('❌ Reels migration error:', reelsErr.message);
      } else {
        console.log(`✅ ${reels.length} Reels migrated to Supabase!`);
      }
    }

    // 5. Migrate Orders
    const ordersPath = path.join(process.cwd(), 'public', 'orders.json');
    if (fs.existsSync(ordersPath)) {
      const orders = JSON.parse(fs.readFileSync(ordersPath, 'utf-8'));
      if (Array.isArray(orders) && orders.length > 0) {
        const formattedOrders = orders.map((o: any) => ({
          id: o.id,
          order_number: o.orderNumber,
          customer_name: o.customerName,
          phone: o.phone,
          address: o.address,
          city: o.city || '',
          pincode: o.pincode || '',
          items: o.items || [],
          subtotal: o.subtotal || 0,
          shipping: o.shipping || 0,
          total: o.total || 0,
          status: o.status || 'Pending',
          payment_method: o.paymentMethod || 'WhatsApp Concierge & UPI',
          created_at: o.createdAt || new Date().toISOString(),
        }));

        const { error: ordersErr } = await supabaseAdmin.from('orders').upsert(formattedOrders, { onConflict: 'id' });
        if (ordersErr) {
          console.error('❌ Orders migration error:', ordersErr.message);
        } else {
          console.log(`✅ ${orders.length} Orders migrated to Supabase!`);
        }
      }
    }

    console.log('🎉 Migration Completed Successfully!');
  } catch (err: any) {
    console.error('❌ Fatal migration error:', err.message);
  }
}

migrateData();
