import os
import json
import base64

base_dir = r'C:\Users\Tushar kapoor\Desktop\FLAURA-PROJECT'
img_dir = os.path.join(base_dir, '02-PRODUCT-IMAGES')
logo_path = os.path.join(base_dir, '01-BRAND-ASSETS', 'Logo', 'flaura_logo.png')
output_path = os.path.join(base_dir, '08-PROJECT-DOCUMENTATION', 'PHASE-3-DESIGN-CONCEPTS', 'FLAURA-FULL-STOREFRONT-PREVIEW.html')

with open(os.path.join(base_dir, '08-PROJECT-DOCUMENTATION', 'PHASE-3-DESIGN-CONCEPTS', 'verified_showcase_data.json'), 'r', encoding='utf-8') as f:
    raw_products = json.load(f)

def get_b64(path):
    if os.path.exists(path):
        with open(path, 'rb') as f:
            data = f.read()
        mime = 'image/jpeg'
        if data.startswith(b'\x89PNG'):
            mime = 'image/png'
        elif data[4:8] == b'ftyp' and data[8:12] in (b'avif', b'avis'):
            mime = 'image/avif'
        elif data[:4] == b'RIFF' and data[8:12] == b'WEBP':
            mime = 'image/webp'
        return f'data:{mime};base64,' + base64.b64encode(data).decode('ascii')
    return ''

logo_b64 = get_b64(logo_path)

products = []
for p in raw_products:
    p_copy = dict(p)
    p_copy['mrp'] = p.get('original_price', p.get('price', ''))
    if p.get('image'):
        p_copy['img_b64'] = get_b64(os.path.join(img_dir, p['image']))
    else:
        p_copy['img_b64'] = ''
    products.append(p_copy)

# 9 Verified Categories
categories = [
    {'name': 'All Candles', 'slug': 'all', 'count': 70},
    {'name': 'Ceramic Candles', 'slug': 'Ceramic Candles', 'count': 23},
    {'name': 'Jar Candles', 'slug': 'Jar Candles', 'count': 13},
    {'name': 'Wax Sculptures', 'slug': 'Wax Sculptures', 'count': 12},
    {'name': 'Bouquets', 'slug': 'Bouquets', 'count': 11},
    {'name': 'Urli Candles', 'slug': 'Urli Candles', 'count': 3},
    {'name': 'Cake Candles', 'slug': 'Cake Candles', 'count': 3},
    {'name': 'Tea Lights', 'slug': 'Tea Lights', 'count': 2},
    {'name': 'Wax Sachets', 'slug': 'Wax Sachets', 'count': 2},
    {'name': 'Pillar Candles', 'slug': 'Pillar Candles', 'count': 1}
]

html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Flaura Scented Candles — Boutique Online Store</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">

  <style>
    :root {{
      --ink: #241a12;
      --ink-soft: #4a3b30;
      --ink-muted: #7d6b5c;
      --cream: #f6efe4;
      --paper: #fbf8f2;
      --wax: #fffcf7;
      --gold: #c7a45b;
      --gold-dark: #a88338;
      --border: rgba(36, 26, 18, 0.12);
      --border-dark: rgba(36, 26, 18, 0.22);
      --shadow-sm: 0 2px 8px rgba(36, 26, 18, 0.05);
      --shadow-md: 0 10px 28px rgba(36, 26, 18, 0.08);
      --shadow-lg: 0 20px 48px rgba(36, 26, 18, 0.12);
      --wa-green: #1e7e34;
      --wa-hover: #155d27;
      --radius-sm: 6px;
      --radius-md: 14px;
      --radius-lg: 24px;
      --font-serif: 'Fraunces', serif;
      --font-sans: 'Plus Jakarta Sans', sans-serif;
    }}

    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    
    body {{
      font-family: var(--font-sans);
      background-color: var(--paper);
      color: var(--ink);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }}

    /* Global Announcement Bar */
    .top-bar {{
      background: var(--ink);
      color: var(--cream);
      text-align: center;
      padding: 9px 16px;
      font-size: 0.8rem;
      letter-spacing: 1px;
    }}

    .top-bar strong {{
      color: var(--gold);
    }}

    /* Header Nav */
    header {{
      background: var(--wax);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 100;
    }}

    .nav-container {{
      max-width: 1360px;
      margin: 0 auto;
      padding: 16px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }}

    .nav-left {{
      display: flex;
      align-items: center;
      gap: 28px;
    }}

    .brand {{
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: var(--ink);
    }}

    .brand-logo {{
      width: 42px;
      height: 42px;
      border-radius: 50%;
      border: 1px solid var(--border-dark);
    }}

    .brand-text h1 {{
      font-family: var(--font-serif);
      font-size: 1.45rem;
      font-weight: 600;
      line-height: 1.1;
      letter-spacing: -0.3px;
    }}

    .brand-text span {{
      font-size: 0.68rem;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: var(--gold-dark);
      font-weight: 600;
    }}

    .nav-links {{
      display: flex;
      gap: 22px;
      list-style: none;
    }}

    .nav-link {{
      color: var(--ink);
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
      cursor: pointer;
      padding: 6px 0;
      position: relative;
    }}

    .nav-link.active, .nav-link:hover {{
      color: var(--gold-dark);
    }}

    .nav-link.active::after {{
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 2px;
      background: var(--gold);
    }}

    .nav-actions {{
      display: flex;
      align-items: center;
      gap: 16px;
    }}

    .cart-btn {{
      background: var(--cream);
      border: 1px solid var(--border);
      padding: 8px 16px;
      border-radius: 30px;
      font-size: 0.88rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      color: var(--ink);
      transition: all 0.2s ease;
    }}

    .cart-btn:hover {{
      background: var(--gold);
      color: white;
    }}

    .cart-count {{
      background: var(--ink);
      color: white;
      font-size: 0.72rem;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }}

    /* Main Container Views */
    .view-section {{
      display: none;
      max-width: 1360px;
      margin: 0 auto;
      padding: 32px 24px 80px;
    }}

    .view-section.active {{
      display: block;
    }}

    /* View 1: Homepage Hero & Highlights */
    .hero-banner {{
      background: linear-gradient(135deg, #2b1f16 0%, #170f09 100%);
      color: var(--cream);
      border-radius: var(--radius-lg);
      padding: 56px 48px;
      margin-bottom: 48px;
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 40px;
      align-items: center;
      box-shadow: var(--shadow-md);
      position: relative;
      overflow: hidden;
    }}

    .hero-banner::after {{
      content: '';
      position: absolute;
      right: -60px;
      bottom: -60px;
      width: 320px;
      height: 320px;
      background: radial-gradient(circle, rgba(199, 164, 91, 0.2) 0%, transparent 70%);
      pointer-events: none;
    }}

    .hero-badge {{
      display: inline-block;
      font-size: 0.76rem;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: var(--gold);
      font-weight: 600;
      margin-bottom: 12px;
    }}

    .hero-title {{
      font-family: var(--font-serif);
      font-size: clamp(2rem, 3.8vw, 3.2rem);
      line-height: 1.15;
      font-weight: 500;
      margin-bottom: 16px;
    }}

    .hero-desc {{
      font-size: 1rem;
      color: rgba(246, 239, 228, 0.85);
      margin-bottom: 28px;
      max-width: 480px;
    }}

    .hero-actions {{
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
    }}

    .btn-gold {{
      background: var(--gold);
      color: var(--ink);
      font-weight: 600;
      padding: 12px 26px;
      border-radius: 30px;
      text-decoration: none;
      font-size: 0.92rem;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s ease;
      border: none;
      cursor: pointer;
    }}

    .btn-gold:hover {{
      background: #dfc17b;
      transform: translateY(-2px);
    }}

    .btn-outline {{
      background: transparent;
      border: 1px solid rgba(246, 239, 228, 0.4);
      color: var(--cream);
      font-weight: 500;
      padding: 12px 24px;
      border-radius: 30px;
      text-decoration: none;
      font-size: 0.92rem;
      transition: all 0.2s ease;
      cursor: pointer;
    }}

    .btn-outline:hover {{
      border-color: var(--gold);
      color: var(--gold);
    }}

    .hero-card-preview {{
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(199, 164, 91, 0.3);
      border-radius: var(--radius-md);
      padding: 18px;
      text-align: center;
      backdrop-filter: blur(10px);
    }}

    .hero-img {{
      width: 100%;
      height: 260px;
      object-fit: cover;
      border-radius: var(--radius-sm);
      margin-bottom: 12px;
    }}

    /* Section Headers */
    .section-head {{
      margin-bottom: 28px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }}

    .section-head h3 {{
      font-family: var(--font-serif);
      font-size: 1.85rem;
      font-weight: 500;
      color: var(--ink);
    }}

    .section-head p {{
      color: var(--ink-muted);
      font-size: 0.9rem;
    }}

    /* Category Filter Chips */
    .cat-chips-bar {{
      display: flex;
      gap: 10px;
      overflow-x: auto;
      padding-bottom: 16px;
      margin-bottom: 32px;
      scrollbar-width: none;
    }}

    .cat-chips-bar::-webkit-scrollbar {{ display: none; }}

    .cat-chip {{
      white-space: nowrap;
      background: var(--wax);
      border: 1px solid var(--border);
      padding: 8px 18px;
      border-radius: 24px;
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--ink);
      cursor: pointer;
      transition: all 0.2s ease;
    }}

    .cat-chip.active, .cat-chip:hover {{
      background: var(--ink);
      color: white;
      border-color: var(--ink);
    }}

    /* Product Grid */
    .product-grid {{
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 24px;
      margin-bottom: 48px;
    }}

    .product-card {{
      background: var(--wax);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      overflow: hidden;
      box-shadow: var(--shadow-sm);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }}

    .product-card:hover {{
      transform: translateY(-4px);
      box-shadow: var(--shadow-md);
      border-color: rgba(199, 164, 91, 0.4);
    }}

    .card-media {{
      position: relative;
      width: 100%;
      height: 220px;
      background: #f0e8dc;
      overflow: hidden;
      cursor: pointer;
    }}

    .card-img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.5s ease;
    }}

    .product-card:hover .card-img {{
      transform: scale(1.05);
    }}

    .card-badge {{
      position: absolute;
      top: 10px;
      left: 10px;
      background: rgba(36, 26, 18, 0.82);
      color: var(--cream);
      font-size: 0.7rem;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 12px;
      letter-spacing: 0.5px;
    }}

    .card-body {{
      padding: 16px;
      display: flex;
      flex-direction: column;
      flex: 1;
      justify-content: space-between;
    }}

    .card-cat {{
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--ink-muted);
      margin-bottom: 4px;
    }}

    .card-name {{
      font-family: var(--font-serif);
      font-size: 1.15rem;
      font-weight: 600;
      line-height: 1.3;
      margin-bottom: 6px;
      color: var(--ink);
      cursor: pointer;
    }}

    .card-specs {{
      font-size: 0.78rem;
      color: var(--ink-muted);
      margin-bottom: 12px;
    }}

    .card-price-row {{
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 14px;
    }}

    .card-price {{
      font-family: var(--font-serif);
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--gold-dark);
    }}

    .card-mrp {{
      font-size: 0.85rem;
      color: var(--ink-muted);
      text-decoration: line-through;
    }}

    .card-actions {{
      display: flex;
      gap: 8px;
    }}

    .btn-pdp {{
      flex: 1;
      background: var(--paper);
      border: 1px solid var(--border);
      padding: 8px 12px;
      border-radius: var(--radius-sm);
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      color: var(--ink);
      transition: background 0.2s;
    }}

    .btn-pdp:hover {{
      background: var(--cream);
    }}

    .btn-card-wa {{
      background: var(--wa-green);
      color: white;
      border: none;
      padding: 8px 14px;
      border-radius: var(--radius-sm);
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
      transition: background 0.2s;
    }}

    .btn-card-wa:hover {{
      background: var(--wa-hover);
    }}

    /* View 2: Product Detail Page (PDP) Layout */
    .pdp-wrap {{
      display: grid;
      grid-template-columns: 1.1fr 1fr;
      gap: 56px;
      background: var(--wax);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 40px;
      box-shadow: var(--shadow-sm);
    }}

    .pdp-media {{
      display: flex;
      flex-direction: column;
      gap: 14px;
    }}

    .pdp-main-img {{
      width: 100%;
      height: 480px;
      object-fit: cover;
      border-radius: var(--radius-md);
      background: #f0e8dc;
    }}

    .pdp-info {{
      display: flex;
      flex-direction: column;
    }}

    .pdp-back {{
      font-size: 0.85rem;
      color: var(--gold-dark);
      cursor: pointer;
      margin-bottom: 12px;
      display: inline-block;
      font-weight: 500;
    }}

    .pdp-title {{
      font-family: var(--font-serif);
      font-size: 2.2rem;
      font-weight: 600;
      line-height: 1.15;
      margin-bottom: 8px;
    }}

    .pdp-price-box {{
      display: flex;
      align-items: baseline;
      gap: 12px;
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border);
    }}

    .pdp-price {{
      font-family: var(--font-serif);
      font-size: 2rem;
      font-weight: 700;
      color: var(--gold-dark);
    }}

    .pdp-mrp {{
      font-size: 1.1rem;
      color: var(--ink-muted);
      text-decoration: line-through;
    }}

    .pdp-spec-table {{
      width: 100%;
      margin-bottom: 24px;
      border-collapse: collapse;
      font-size: 0.88rem;
    }}

    .pdp-spec-table td {{
      padding: 8px 0;
      border-bottom: 1px dashed var(--border);
    }}

    .pdp-spec-table td:first-child {{
      color: var(--ink-muted);
      width: 140px;
    }}

    .fragrance-pills {{
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 10px 0 24px;
    }}

    .fragrance-pill {{
      padding: 7px 16px;
      background: var(--paper);
      border: 1px solid var(--border);
      border-radius: 20px;
      font-size: 0.82rem;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s;
    }}

    .fragrance-pill.active {{
      background: var(--ink);
      color: white;
      border-color: var(--ink);
    }}

    .pdp-btn-row {{
      display: flex;
      gap: 14px;
      margin-top: 10px;
    }}

    .btn-add-cart {{
      flex: 1;
      background: var(--cream);
      border: 1px solid var(--border-dark);
      color: var(--ink);
      padding: 14px 20px;
      border-radius: 30px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.2s;
    }}

    .btn-add-cart:hover {{
      background: var(--gold);
      color: white;
    }}

    .btn-pdp-wa {{
      flex: 1.4;
      background: var(--wa-green);
      color: white;
      border: none;
      padding: 14px 24px;
      border-radius: 30px;
      font-size: 0.95rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(30, 126, 52, 0.3);
    }}

    .btn-pdp-wa:hover {{
      background: var(--wa-hover);
    }}

    /* Cart Slide-Over Drawer */
    .cart-drawer-overlay {{
      display: none;
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(36, 26, 18, 0.5);
      z-index: 1000;
      backdrop-filter: blur(4px);
    }}

    .cart-drawer {{
      position: fixed;
      top: 0;
      right: -420px;
      width: 400px;
      max-width: 90vw;
      height: 100vh;
      background: var(--wax);
      z-index: 1001;
      padding: 24px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-shadow: var(--shadow-lg);
      transition: right 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    }}

    .cart-drawer.open {{
      right: 0;
    }}

    .cart-drawer-head {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border);
    }}

    .cart-items-list {{
      flex: 1;
      overflow-y: auto;
      margin: 16px 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }}

    .cart-item-row {{
      display: flex;
      gap: 12px;
      padding: 12px;
      background: var(--paper);
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
    }}

    .cart-item-img {{
      width: 60px;
      height: 60px;
      object-fit: cover;
      border-radius: var(--radius-sm);
    }}

    .cart-item-info {{
      flex: 1;
    }}

    .cart-item-title {{
      font-weight: 600;
      font-size: 0.88rem;
    }}

    .cart-item-scent {{
      font-size: 0.75rem;
      color: var(--ink-muted);
    }}

    .cart-item-price {{
      font-weight: 700;
      font-size: 0.88rem;
      color: var(--gold-dark);
      margin-top: 4px;
    }}

    .cart-checkout-box {{
      padding-top: 16px;
      border-top: 1px solid var(--border);
    }}

    .cart-total-row {{
      display: flex;
      justify-content: space-between;
      font-size: 1.15rem;
      font-weight: 700;
      margin-bottom: 14px;
    }}

    .btn-wa-checkout {{
      width: 100%;
      background: var(--wa-green);
      color: white;
      border: none;
      padding: 14px;
      border-radius: 30px;
      font-size: 0.95rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(30, 126, 52, 0.3);
    }}

    /* Mobile Sticky Bottom Dock */
    .mobile-dock {{
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: var(--wax);
      border-top: 1px solid var(--border);
      padding: 10px 16px;
      z-index: 99;
      justify-content: space-around;
      box-shadow: 0 -4px 16px rgba(36, 26, 18, 0.08);
    }}

    .dock-btn {{
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      color: var(--ink);
      text-decoration: none;
      font-size: 0.7rem;
      cursor: pointer;
    }}

    .dock-btn.active {{
      color: var(--gold-dark);
      font-weight: 600;
    }}

    /* Responsive Breakpoints */
    @media (max-width: 1024px) {{
      .product-grid {{ grid-template-columns: repeat(3, 1fr); }}
      .pdp-wrap {{ grid-template-columns: 1fr; gap: 32px; }}
      .pdp-main-img {{ height: 380px; }}
    }}

    @media (max-width: 768px) {{
      .nav-links {{ display: none; }}
      .hero-banner {{ grid-template-columns: 1fr; padding: 32px 24px; }}
      .hero-banner::after {{ display: none; }}
      .hero-card-preview {{ display: none; }}
      .product-grid {{ grid-template-columns: repeat(2, 1fr); gap: 14px; }}
      .card-media {{ height: 170px; }}
      .card-name {{ font-size: 1rem; }}
      .view-section {{ padding: 20px 14px 90px; }}
      .mobile-dock {{ display: flex; }}
      .pdp-wrap {{ padding: 20px; }}
      .pdp-main-img {{ height: 300px; }}
      .pdp-btn-row {{ flex-direction: column; }}
    }}
  </style>
</head>
<body>

  <!-- Top Announcement Bar -->
  <div class="top-bar">
    🌿 Handcrafted Soy Candles poured in small batches • <strong>Free delivery on orders above ₹999</strong>
  </div>

  <!-- Header Nav -->
  <header>
    <div class="nav-container">
      <div class="nav-left">
        <a href="#" class="brand" onclick="showView('home')">
          <img src="{logo_b64}" class="brand-logo" alt="Flaura Logo">
          <div class="brand-text">
            <h1>Flaura</h1>
            <span>Scented Candles</span>
          </div>
        </a>

        <ul class="nav-links">
          <li><span class="nav-link active" id="nav-home" onclick="showView('home')">Home</span></li>
          <li><span class="nav-link" id="nav-catalog" onclick="showView('catalog')">Shop Catalogue</span></li>
          <li><span class="nav-link" id="nav-ceramics" onclick="filterCategory('Ceramic Candles')">Ceramic Candles</span></li>
          <li><span class="nav-link" id="nav-bouquets" onclick="filterCategory('Bouquets')">Bouquets</span></li>
          <li><span class="nav-link" id="nav-hampers" onclick="showView('home')">Gift Sets</span></li>
        </ul>
      </div>

      <div class="nav-actions">
        <button class="cart-btn" onclick="openCart()">
          <span>🛒 Cart</span>
          <span class="cart-count" id="cartCount">0</span>
        </button>
      </div>
    </div>
  </header>

  <!-- VIEW 1: HOMEPAGE -->
  <main id="view-home" class="view-section active">
    
    <!-- Hero Banner -->
    <section class="hero-banner">
      <div class="hero-content">
        <span class="hero-badge">Studio Collection • 100% Soy Wax</span>
        <h2 class="hero-title">Poured with intention. Crafted to be cherished.</h2>
        <p class="hero-desc">Discover our botanical soy candles housed in reusable artisanal vessels, designed to bring serenity and warm fragrance to your home.</p>
        <div class="hero-actions">
          <button class="btn-gold" onclick="showView('catalog')">Explore 70 Creations →</button>
          <a href="https://wa.me/919999217589?text=Hello%20Flaura!%20I%20am%20browsing%20your%20website%20and%20would%20like%20to%20place%20an%20assisted%20order." target="_blank" class="btn-outline">Order on WhatsApp 💬</a>
        </div>
      </div>

      <div class="hero-card-preview">
        <img src="{products[3]['img_b64']}" class="hero-img" alt="{products[3]['name']}">
        <div style="font-family: var(--font-serif); font-size: 1.15rem; color: #fff;">{products[3]['name']}</div>
        <div style="color: var(--gold); font-weight: 700; margin-top: 4px;">₹{products[3]['price']} <span style="font-size: 0.8rem; text-decoration: line-through; opacity: 0.6;">₹{products[3]['mrp']}</span></div>
      </div>
    </section>

    <!-- Curated Highlights -->
    <div class="section-head">
      <div>
        <h3>Verified Studio Highlights</h3>
        <p>Curated favorites from our permanent workshop collection</p>
      </div>
      <button class="btn-gold" style="padding: 8px 18px; font-size: 0.85rem;" onclick="showView('catalog')">View All →</button>
    </div>

    <!-- Product Grid for Home -->
    <div class="product-grid" id="homeGrid">
"""

for p in products[:8]:
    html += f"""
      <div class="product-card">
        <div class="card-media" onclick="openPDP('{p['id']}')">
          <img src="{p['img_b64']}" class="card-img" alt="{p['name']}">
          <span class="card-badge">{p['category']}</span>
        </div>
        <div class="card-body">
          <div>
            <div class="card-cat">{p['category']}</div>
            <div class="card-name" onclick="openPDP('{p['id']}')">{p['name']}</div>
            <div class="card-specs">📐 {p['dimensions']}</div>
          </div>
          <div>
            <div class="card-price-row">
              <span class="card-price">₹{p['price']}</span>
              <span class="card-mrp">₹{p['mrp']}</span>
            </div>
            <div class="card-actions">
              <button class="btn-pdp" onclick="openPDP('{p['id']}')">View Details</button>
              <button class="btn-card-wa" onclick="quickOrderWA('{p['name']}', '{p['price']}')">💬 Order</button>
            </div>
          </div>
        </div>
      </div>
"""

html += f"""
    </div>
  </main>

  <!-- VIEW 2: FULL CATALOGUE -->
  <main id="view-catalog" class="view-section">
    <div class="section-head">
      <div>
        <h3>Complete Product Catalogue</h3>
        <p>70 Live Active Candles Across 9 Disciplines</p>
      </div>
    </div>

    <!-- Category Filter Chips -->
    <div class="cat-chips-bar" id="catChipsBar">
"""

for cat in categories:
    active_c = "active" if cat['slug'] == 'all' else ""
    html += f"""
      <button class="cat-chip {active_c}" onclick="filterCategory('{cat['slug']}', this)">
        {cat['name']} ({cat['count']})
      </button>
"""

html += f"""
    </div>

    <!-- Full Catalogue Grid -->
    <div class="product-grid" id="catalogGrid">
"""

for p in products:
    html += f"""
      <div class="product-card" data-cat="{p['category']}">
        <div class="card-media" onclick="openPDP('{p['id']}')">
          <img src="{p['img_b64']}" class="card-img" alt="{p['name']}">
          <span class="card-badge">{p['category']}</span>
        </div>
        <div class="card-body">
          <div>
            <div class="card-cat">{p['category']}</div>
            <div class="card-name" onclick="openPDP('{p['id']}')">{p['name']}</div>
            <div class="card-specs">📐 {p['dimensions']}</div>
          </div>
          <div>
            <div class="card-price-row">
              <span class="card-price">₹{p['price']}</span>
              <span class="card-mrp">₹{p['mrp']}</span>
            </div>
            <div class="card-actions">
              <button class="btn-pdp" onclick="openPDP('{p['id']}')">Details</button>
              <button class="btn-card-wa" onclick="quickOrderWA('{p['name']}', '{p['price']}')">💬 Order</button>
            </div>
          </div>
        </div>
      </div>
"""

html += f"""
    </div>
  </main>

  <!-- VIEW 3: PRODUCT DETAIL PAGE (PDP) -->
  <main id="view-pdp" class="view-section">
    <span class="pdp-back" onclick="showView('catalog')">← Back to Catalogue</span>
    
    <div class="pdp-wrap">
      <div class="pdp-media">
        <img id="pdpMainImg" src="{products[3]['img_b64']}" class="pdp-main-img" alt="Product Image">
      </div>

      <div class="pdp-info">
        <span style="font-size: 0.8rem; text-transform: uppercase; letter-spacing: 1.5px; color: var(--gold-dark); font-weight: 600;" id="pdpCategory">{products[3]['category']}</span>
        <h2 class="pdp-title" id="pdpTitle">{products[3]['name']}</h2>

        <div class="pdp-price-box">
          <span class="pdp-price" id="pdpPrice">₹{products[3]['price']}</span>
          <span class="pdp-mrp" id="pdpMrp">₹{products[3]['mrp']}</span>
          <span style="background: #e2f5e8; color: #1e7e34; font-size: 0.8rem; font-weight: 700; padding: 4px 10px; border-radius: 12px;">Verified Price</span>
        </div>

        <table class="pdp-spec-table">
          <tr>
            <td>Dimensions</td>
            <td><strong id="pdpDim">{products[3]['dimensions']}</strong></td>
          </tr>
          <tr>
            <td>Wax Material</td>
            <td>100% Pure Botanical Soy Wax</td>
          </tr>
          <tr>
            <td>Burn Time</td>
            <td>35+ Clean-burning hours</td>
          </tr>
          <tr>
            <td>Dispatch Window</td>
            <td>Made to order (2-4 business days)</td>
          </tr>
        </table>

        <div style="font-size: 0.85rem; font-weight: 600; margin-bottom: 6px;">Select Fragrance Profile:</div>
        <div class="fragrance-pills">
          <div class="fragrance-pill active" onclick="setPdpScent(this, 'French Vanilla')">French Vanilla</div>
          <div class="fragrance-pill" onclick="setPdpScent(this, 'Wild Lavender')">Wild Lavender</div>
          <div class="fragrance-pill" onclick="setPdpScent(this, 'Royal Mogra')">Royal Mogra</div>
          <div class="fragrance-pill" onclick="setPdpScent(this, 'Sandalwood')">Sandalwood</div>
        </div>

        <div class="pdp-btn-row">
          <button class="btn-add-cart" onclick="addCurrentToCart()">🛒 Add to Selection</button>
          <button class="btn-pdp-wa" onclick="orderCurrentWA()">💬 Order on WhatsApp</button>
        </div>
      </div>
    </div>
  </main>

  <!-- Slide-Over Cart Drawer -->
  <div class="cart-drawer-overlay" id="cartOverlay" onclick="closeCart()"></div>
  <div class="cart-drawer" id="cartDrawer">
    <div>
      <div class="cart-drawer-head">
        <h3 style="font-family: var(--font-serif); font-size: 1.3rem;">Your Candle Selection</h3>
        <span style="font-size: 1.4rem; cursor: pointer;" onclick="closeCart()">✕</span>
      </div>
      <div class="cart-items-list" id="cartItemsList">
        <!-- Dynamic Items -->
      </div>
    </div>

    <div class="cart-checkout-box">
      <div class="cart-total-row">
        <span>Estimated Total:</span>
        <span id="cartTotalSum" style="color: var(--gold-dark);">₹0</span>
      </div>
      <p style="font-size: 0.78rem; color: var(--ink-muted); margin-bottom: 12px; line-height: 1.4;">
        *Release 1 Assisted Checkout: Clicking below generates a structured order message directly in Priya's WhatsApp chat.
      </p>
      <button class="btn-wa-checkout" onclick="checkoutWA()">
        <span>💬 Proceed to WhatsApp Order</span>
      </button>
    </div>
  </div>

  <!-- Mobile Sticky Bottom Dock -->
  <div class="mobile-dock">
    <div class="dock-btn active" id="dock-home" onclick="showView('home')">
      <span style="font-size: 1.25rem;">🏛️</span>
      <span>Home</span>
    </div>
    <div class="dock-btn" id="dock-shop" onclick="showView('catalog')">
      <span style="font-size: 1.25rem;">🕯️</span>
      <span>Shop</span>
    </div>
    <div class="dock-btn" onclick="openCart()">
      <span style="font-size: 1.25rem;">🛒</span>
      <span>Cart (<span id="dockCartCount">0</span>)</span>
    </div>
    <div class="dock-btn" onclick="quickOrderWA('General Studio Inquiry', '')">
      <span style="font-size: 1.25rem; color: var(--wa-green);">💬</span>
      <span style="color: var(--wa-green); font-weight: 700;">WhatsApp</span>
    </div>
  </div>

  <script>
    const productsData = {json.dumps(products)};
    let cart = [];
    let currentPdpProduct = productsData[3];
    let selectedScent = 'French Vanilla';

    function showView(viewId) {{
      document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));
      document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
      document.querySelectorAll('.dock-btn').forEach(el => el.classList.remove('active'));

      const target = document.getElementById('view-' + viewId);
      if (target) target.classList.add('active');

      if (viewId === 'home') {{
        document.getElementById('nav-home')?.classList.add('active');
        document.getElementById('dock-home')?.classList.add('active');
      }} else if (viewId === 'catalog') {{
        document.getElementById('nav-catalog')?.classList.add('active');
        document.getElementById('dock-shop')?.classList.add('active');
      }}
      window.scrollTo({{ top: 0, behavior: 'smooth' }});
    }}

    function filterCategory(catSlug, chipEl) {{
      showView('catalog');
      if (chipEl) {{
        document.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
        chipEl.classList.add('active');
      }}
      
      const cards = document.querySelectorAll('#catalogGrid .product-card');
      cards.forEach(card => {{
        if (catSlug === 'all' || card.dataset.cat === catSlug) {{
          card.style.display = 'flex';
        }} else {{
          card.style.display = 'none';
        }}
      }});
    }}

    function openPDP(id) {{
      const p = productsData.find(item => item.id === id);
      if (!p) return;
      currentPdpProduct = p;

      document.getElementById('pdpMainImg').src = p.img_b64;
      document.getElementById('pdpTitle').innerText = p.name;
      document.getElementById('pdpCategory').innerText = p.category;
      document.getElementById('pdpPrice').innerText = `₹${{p.price}}`;
      document.getElementById('pdpMrp').innerText = `₹${{p.mrp}}`;
      document.getElementById('pdpDim').innerText = p.dimensions;

      showView('pdp');
    }}

    function setPdpScent(el, scent) {{
      document.querySelectorAll('.fragrance-pill').forEach(p => p.classList.remove('active'));
      el.classList.add('active');
      selectedScent = scent;
    }}

    function addCurrentToCart() {{
      cart.push({{
        name: currentPdpProduct.name,
        price: parseInt(currentPdpProduct.price) || 0,
        scent: selectedScent,
        img: currentPdpProduct.img_b64
      }});
      updateCartUI();
      openCart();
    }}

    function updateCartUI() {{
      const count = cart.length;
      document.getElementById('cartCount').innerText = count;
      document.getElementById('dockCartCount').innerText = count;

      const list = document.getElementById('cartItemsList');
      if (count === 0) {{
        list.innerHTML = '<div style="text-align: center; color: var(--ink-muted); margin-top: 40px;">Your candle selection is empty.</div>';
        document.getElementById('cartTotalSum').innerText = '₹0';
        return;
      }}

      let sum = 0;
      list.innerHTML = '';
      cart.forEach((item, idx) => {{
        sum += item.price;
        list.innerHTML += `
          <div class="cart-item-row">
            <img src="${{item.img}}" class="cart-item-img" alt="Candle">
            <div class="cart-item-info">
              <div class="cart-item-title">${{item.name}}</div>
              <div class="cart-item-scent">Fragrance: ${{item.scent}}</div>
              <div class="cart-item-price">₹${{item.price}}</div>
            </div>
            <span style="cursor: pointer; color: #9b2c2c; font-size: 1.1rem;" onclick="removeCartItem(${{idx}})">✕</span>
          </div>
        `;
      }});
      document.getElementById('cartTotalSum').innerText = `₹${{sum}}`;
    }}

    function removeCartItem(idx) {{
      cart.splice(idx, 1);
      updateCartUI();
    }}

    function openCart() {{
      document.getElementById('cartOverlay').style.display = 'block';
      document.getElementById('cartDrawer').classList.add('open');
      updateCartUI();
    }}

    function closeCart() {{
      document.getElementById('cartOverlay').style.display = 'none';
      document.getElementById('cartDrawer').classList.remove('open');
    }}

    function quickOrderWA(name, price) {{
      const msg = `Hello Flaura Studio! I would like to order:%0A- Product: ${{encodeURIComponent(name)}}%0A- Price: ₹${{encodeURIComponent(price)}}%0APlease confirm availability and payment details!`;
      window.open(`https://wa.me/919999217589?text=${{msg}}`, '_blank');
    }}

    function orderCurrentWA() {{
      const msg = `Hello Flaura Studio! I would like to order:%0A- Product: ${{encodeURIComponent(currentPdpProduct.name)}}%0A- Price: ₹${{encodeURIComponent(currentPdpProduct.price)}}%0A- Fragrance: ${{encodeURIComponent(selectedScent)}}%0APlease confirm availability and share bank UPI details!`;
      window.open(`https://wa.me/919999217589?text=${{msg}}`, '_blank');
    }}

    function checkoutWA() {{
      if (cart.length === 0) return;
      let msg = `✨ *Flaura Studio Assisted Order* ✨%0A%0A`;
      let total = 0;
      cart.forEach((it, i) => {{
        msg += `${{i+1}}. *${{encodeURIComponent(it.name)}}* (₹${{it.price}})%0A   Fragrance: ${{encodeURIComponent(it.scent)}}%0A`;
        total += it.price;
      }});
      msg += `%0A*Total Order Value:* ₹${{total}}%0A%0AHello Priya! Please confirm these items and share UPI bank details for payment.`;
      window.open(`https://wa.me/919999217589?text=${{msg}}`, '_blank');
    }}
  </script>
</body>
</html>
"""

with open(output_path, 'w', encoding='utf-8') as f:
    f.write(html)

print("Full Storefront Preview created at:", output_path)
print("File size:", os.path.getsize(output_path), "bytes")
