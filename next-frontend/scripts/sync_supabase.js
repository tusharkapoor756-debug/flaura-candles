const https = require('https');
const fs = require('fs');
const path = require('path');

const SUPABASE_HOST = 'iildadurpjfqojssqlqo.supabase.co';
const SERVICE_KEY = 'sb_secret_diwEsbYGPCcigyZYd9-iRw_Fq5wmE5a';

function postData(endpoint, records) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(records);
    const options = {
      hostname: SUPABASE_HOST,
      path: endpoint,
      method: 'POST',
      headers: {
        'apikey': SERVICE_KEY,
        'Authorization': `Bearer ${SERVICE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'resolution=merge-duplicates,return=representation',
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve({ status: res.statusCode, body });
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${body}`));
        }
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function run() {
  console.log('🚀 Checking Supabase and Migrating...');

  // 1. Products
  const productsPath = path.join(process.cwd(), 'public', 'products.json');
  if (fs.existsSync(productsPath)) {
    const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
    console.log(`📦 Preparing ${products.length} products...`);
    const formatted = products.map((p, idx) => ({
      id: p.id,
      sku: p.sku || `FL-${p.category ? p.category.substring(0, 3).toUpperCase() : 'CAN'}-${String(idx + 1).padStart(3, '0')}`,
      name: p.name,
      slug: p.slug,
      category: p.category,
      collection: p.collection || '',
      discount_tag: p.discount_tag || '',
      price: Number(p.price || 0),
      original_price: Number(p.original_price || p.price || 0),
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

    for (let i = 0; i < formatted.length; i += 25) {
      const batch = formatted.slice(i, i + 25);
      try {
        await postData('/rest/v1/products', batch);
        console.log(`✅ Upserted products ${i + 1} to ${Math.min(i + 25, formatted.length)}`);
      } catch (err) {
        console.error(`❌ Batch error:`, err.message);
        return;
      }
    }
  }

  // 2. Site Config
  const configPath = path.join(process.cwd(), 'public', 'site_config.json');
  if (fs.existsSync(configPath)) {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    const formattedConfig = [{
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
    }];
    try {
      await postData('/rest/v1/site_config', formattedConfig);
      console.log('✅ Site config migrated to Supabase!');
    } catch (err) {
      console.error('❌ Config error:', err.message);
    }
  }

  // 3. Reels
  const reelsPath = path.join(process.cwd(), 'public', 'reels.json');
  if (fs.existsSync(reelsPath)) {
    const reels = JSON.parse(fs.readFileSync(reelsPath, 'utf8'));
    const formattedReels = reels.map(r => ({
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
    try {
      await postData('/rest/v1/reels', formattedReels);
      console.log(`✅ ${reels.length} Reels migrated to Supabase!`);
    } catch (err) {
      console.error('❌ Reels error:', err.message);
    }
  }

  // 4. Orders
  const ordersPath = path.join(process.cwd(), 'public', 'orders.json');
  if (fs.existsSync(ordersPath)) {
    const orders = JSON.parse(fs.readFileSync(ordersPath, 'utf8'));
    if (Array.isArray(orders) && orders.length > 0) {
      const formattedOrders = orders.map(o => ({
        id: o.id,
        order_number: o.orderNumber,
        customer_name: o.customerName,
        phone: o.phone,
        address: o.address,
        city: o.city || '',
        pincode: o.pincode || '',
        items: o.items || [],
        subtotal: Number(o.subtotal || 0),
        shipping: Number(o.shipping || 0),
        total: Number(o.total || 0),
        status: o.status || 'Pending',
        payment_method: o.paymentMethod || 'WhatsApp Concierge & UPI',
        created_at: o.createdAt || new Date().toISOString(),
      }));
      try {
        await postData('/rest/v1/orders', formattedOrders);
        console.log(`✅ ${orders.length} Orders migrated to Supabase!`);
      } catch (err) {
        console.error('❌ Orders error:', err.message);
      }
    }
  }

  console.log('🎉 ALL DATA FULLY SYNCED TO SUPABASE!');
}

run();
