import os
import json
import base64

base_dir = r'C:\Users\Tushar kapoor\Desktop\FLAURA-PROJECT'
img_dir = os.path.join(base_dir, '02-PRODUCT-IMAGES')
logo_path = os.path.join(base_dir, '01-BRAND-ASSETS', 'Logo', 'flaura_logo.png')
showcase_path = os.path.join(base_dir, '08-PROJECT-DOCUMENTATION', 'PHASE-3-DESIGN-CONCEPTS', 'verified_showcase_data.json')
output_path = os.path.join(base_dir, '08-PROJECT-DOCUMENTATION', 'PHASE-3-DESIGN-CONCEPTS', '3D-INTERACTIVE-SHOWCASE.html')

with open(showcase_path, 'r', encoding='utf-8') as f:
    showcase = json.load(f)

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

featured = [
    {
        'id': 'bubble-tray',
        'name': 'Bubble Ceramic Tray',
        'category': 'Ceramic Candles',
        'price': '₹162',
        'mrp': '₹270',
        'discount': '40% OFF',
        'tag': 'Studio Craft',
        'dimensions': '14 × 14 × 2 cm',
        'burn_time': '35+ Hours',
        'scent': 'French Vanilla / Wild Lavender',
        'img': get_b64(os.path.join(img_dir, 'Ceramic-Candles', 'bubble-tray_1.jpg')),
        'desc': 'Hand-poured into an artisanal stone-textured ceramic bubble dish. Designed to elevate bedside tables and be permanently repurposed as a jewelry trinket holder.'
    },
    {
        'id': 'bubble-candle',
        'name': 'Bubble Sculptural Candle',
        'category': 'Wax Sculptures',
        'price': '₹189',
        'mrp': '₹250',
        'discount': '24% OFF',
        'tag': 'Modern Aesthetic',
        'dimensions': '6 × 6 × 6 cm',
        'burn_time': '20+ Hours',
        'scent': 'Pure Cotton & Amber',
        'img': get_b64(os.path.join(img_dir, 'Wax-Sculptures', 'bubble-candle_1.jpg')),
        'desc': 'Geometric cube of minimalist soy bubbles. Cast with sharp artisanal geometry, delivering a warm sculptural centerpiece even when unlit.'
    },
    {
        'id': 'ceramic-bouquet',
        'name': 'Floral Soy Ceramic Bowl',
        'category': 'Bouquets',
        'price': '₹1,499',
        'mrp': '₹1,999',
        'discount': '25% OFF',
        'tag': 'Bespoke Centerpiece',
        'dimensions': '18 × 18 × 8 cm',
        'burn_time': '65+ Hours',
        'scent': 'Royal Mogra & Crushed Jasmine',
        'img': get_b64(os.path.join(img_dir, 'Bouquets', 'ceramic-bouquet_1.jpg')),
        'desc': 'Intricately hand-sculpted wax botanical petals blooming inside a heavy ceramic heirloom bowl. Triple-wick arrangement creates a luxurious atmospheric glow.'
    },
    {
        'id': 'daisy-jar',
        'name': 'Daisy Garden Jar Candle',
        'category': 'Jar Candles',
        'price': '₹300',
        'mrp': '₹500',
        'discount': '40% OFF',
        'tag': 'Gift Favorite',
        'dimensions': '8 × 8 × 10 cm',
        'burn_time': '40+ Hours',
        'scent': 'Spring Meadow & Fresh Lily',
        'img': get_b64(os.path.join(img_dir, 'Jar-Candles', 'jar-deasy-candle_1.jpg')),
        'desc': 'Poured into a fluted glass apothecary jar crowned with embossed wax daisies. Releases a calming, room-filling fragrance with a clean smokeless wooden wick.'
    },
    {
        'id': 'flower-urli',
        'name': 'Festive Brass Urli Candle',
        'category': 'Urli Candles',
        'price': '₹150',
        'mrp': '₹200',
        'discount': '25% OFF',
        'tag': 'Festive Warmth',
        'dimensions': '12 × 12 × 4 cm',
        'burn_time': '18+ Hours',
        'scent': 'Warm Marigold & Sandalwood',
        'img': get_b64(os.path.join(img_dir, 'Urli-Candles', 'fllower-urli_1.jpg')),
        'desc': 'Traditional floating flower bowl re-imagined with gold-rimmed edges and warm festive soy wax. Perfect for diwali tablescapes and welcoming entrance foyers.'
    }
]

html_template = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Flaura Scented Candles — 3D Interactive Spatial Experience</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..800;1,9..144,300..800&family=Jost:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  
  <style>
    :root {{
      --ink: #1a120b;
      --ink-soft: #281d13;
      --cream: #f7f1e6;
      --paper: #fcf9f2;
      --gold: #d4af37;
      --gold-glow: rgba(212, 175, 55, 0.35);
      --amber: #e67e22;
      --flame-glow: rgba(243, 156, 18, 0.45);
      --glass-bg: rgba(26, 18, 11, 0.65);
      --glass-border: rgba(212, 175, 55, 0.25);
      --wa-green: #25d366;
    }}

    * {{
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
      user-select: none;
    }}

    body {{
      font-family: 'Jost', sans-serif;
      background: radial-gradient(circle at 50% 30%, #2e2015 0%, #170f08 60%, #0d0804 100%);
      color: var(--cream);
      min-height: 100vh;
      overflow-x: hidden;
      perspective: 1200px;
    }}

    /* Spatial Canvas Glow */
    #ambient-canvas {{
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 1;
      opacity: 0.7;
    }}

    /* Main Container */
    .app-viewport {{
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }}

    /* Header Nav */
    header {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      background: rgba(26, 18, 11, 0.45);
      border-bottom: 1px solid var(--glass-border);
      position: sticky;
      top: 0;
      z-index: 100;
    }}

    .brand-wrap {{
      display: flex;
      align-items: center;
      gap: 12px;
    }}

    .brand-logo {{
      width: 38px;
      height: 38px;
      border-radius: 50%;
      border: 1.5px solid var(--gold);
      box-shadow: 0 0 14px var(--gold-glow);
    }}

    .brand-name {{
      font-family: 'Fraunces', serif;
      font-size: 1.35rem;
      font-weight: 700;
      letter-spacing: 0.5px;
      background: linear-gradient(135deg, #fff2db 0%, #d4af37 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }}

    .header-pills {{
      display: flex;
      gap: 8px;
    }}

    .sound-toggle, .mode-toggle {{
      background: var(--glass-bg);
      border: 1px solid var(--glass-border);
      color: var(--cream);
      padding: 8px 14px;
      border-radius: 30px;
      font-size: 0.8rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.3s ease;
    }}

    .sound-toggle:hover, .mode-toggle:hover {{
      border-color: var(--gold);
      box-shadow: 0 0 12px var(--gold-glow);
      transform: translateY(-1px);
    }}

    /* 3D Showcase Stage */
    .hero-stage {{
      padding: 24px 16px 8px;
      text-align: center;
    }}

    .stage-eyebrow {{
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 3px;
      color: var(--gold);
      margin-bottom: 6px;
      font-weight: 600;
    }}

    .stage-title {{
      font-family: 'Fraunces', serif;
      font-size: clamp(1.8rem, 5vw, 2.8rem);
      line-height: 1.15;
      font-weight: 500;
      margin-bottom: 8px;
    }}

    .stage-desc {{
      font-size: 0.95rem;
      color: rgba(247, 241, 230, 0.75);
      max-width: 520px;
      margin: 0 auto 20px;
    }}

    /* 3D Spatial Carousel */
    .carousel-3d-wrap {{
      position: relative;
      width: 100%;
      height: 480px;
      display: flex;
      justify-content: center;
      align-items: center;
      perspective: 1400px;
      overflow: visible;
      touch-action: pan-y pinch-zoom;
    }}

    .cards-ring {{
      position: relative;
      width: 290px;
      height: 420px;
      transform-style: preserve-3d;
      transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
    }}

    .card-3d {{
      position: absolute;
      width: 290px;
      height: 420px;
      left: 0;
      top: 0;
      border-radius: 24px;
      background: linear-gradient(145deg, rgba(46, 32, 21, 0.88), rgba(20, 13, 7, 0.94));
      border: 1px solid rgba(212, 175, 55, 0.35);
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65), 0 0 30px rgba(212, 175, 55, 0.12);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      padding: 18px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
      cursor: pointer;
      overflow: hidden;
    }}

    .card-3d::before {{
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 100%;
      background: radial-gradient(circle at 50% 20%, rgba(255, 200, 100, 0.15) 0%, transparent 60%);
      pointer-events: none;
    }}

    /* 3D Floating Flame Glow Effect */
    .candle-flame-3d {{
      position: absolute;
      top: 26px;
      right: 26px;
      width: 14px;
      height: 24px;
      background: radial-gradient(ellipse at bottom, #fff 0%, #f39c12 60%, transparent 100%);
      border-radius: 50% 50% 35% 35%;
      box-shadow: 0 0 18px #f39c12, 0 0 32px #e67e22;
      animation: flicker 1.8s infinite alternate ease-in-out;
      z-index: 10;
    }}

    @keyframes flicker {{
      0% {{ transform: scale(1) rotate(-1deg); opacity: 0.9; }}
      50% {{ transform: scale(1.15) rotate(2deg); opacity: 1; }}
      100% {{ transform: scale(0.95) rotate(-2deg); opacity: 0.85; }}
    }}

    .card-img-wrap {{
      width: 100%;
      height: 210px;
      border-radius: 16px;
      overflow: hidden;
      position: relative;
      background: #120a05;
      border: 1px solid rgba(212, 175, 55, 0.2);
    }}

    .card-img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.6s ease;
    }}

    .card-3d:hover .card-img {{
      transform: scale(1.08) rotate(1deg);
    }}

    .card-tag {{
      position: absolute;
      bottom: 10px;
      left: 10px;
      background: rgba(18, 10, 5, 0.75);
      border: 1px solid var(--gold);
      color: var(--gold);
      font-size: 0.7rem;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 20px;
      letter-spacing: 0.5px;
      backdrop-filter: blur(8px);
    }}

    .card-info {{
      margin-top: 12px;
      text-align: left;
    }}

    .card-category {{
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: rgba(247, 241, 230, 0.6);
      margin-bottom: 2px;
    }}

    .card-name {{
      font-family: 'Fraunces', serif;
      font-size: 1.15rem;
      font-weight: 600;
      line-height: 1.25;
      color: #fffdfa;
      margin-bottom: 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }}

    .card-specs {{
      display: flex;
      justify-content: space-between;
      font-size: 0.75rem;
      color: rgba(247, 241, 230, 0.7);
      margin-bottom: 10px;
      border-top: 1px dashed rgba(212, 175, 55, 0.2);
      padding-top: 6px;
    }}

    .card-price-row {{
      display: flex;
      align-items: baseline;
      justify-content: space-between;
    }}

    .card-price {{
      font-family: 'Fraunces', serif;
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--gold);
    }}

    .card-mrp {{
      font-size: 0.8rem;
      text-decoration: line-through;
      color: rgba(247, 241, 230, 0.45);
      margin-left: 6px;
    }}

    .card-btn-wa {{
      background: linear-gradient(135deg, #1e7e34 0%, #25d366 100%);
      color: white;
      border: none;
      padding: 8px 14px;
      border-radius: 20px;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      box-shadow: 0 4px 14px rgba(37, 211, 102, 0.35);
      transition: transform 0.2s ease;
    }}

    .card-btn-wa:active {{
      transform: scale(0.96);
    }}

    /* 3D Navigation Controls */
    .controls-3d {{
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 16px;
      margin: 12px 0 24px;
    }}

    .nav-arrow {{
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--glass-bg);
      border: 1px solid var(--glass-border);
      color: var(--gold);
      font-size: 1.2rem;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s ease;
    }}

    .nav-arrow:hover {{
      background: var(--gold);
      color: var(--ink);
      box-shadow: 0 0 20px var(--gold-glow);
    }}

    .dots-indicator {{
      display: flex;
      gap: 8px;
    }}

    .dot {{
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgba(212, 175, 55, 0.3);
      cursor: pointer;
      transition: all 0.3s ease;
    }}

    .dot.active {{
      width: 24px;
      border-radius: 12px;
      background: var(--gold);
      box-shadow: 0 0 10px var(--gold-glow);
    }}

    /* Interactive 3D Orbit Viewport Sheet */
    .product-details-sheet {{
      max-width: 900px;
      margin: 0 auto 80px;
      padding: 0 20px;
    }}

    .sheet-card {{
      background: rgba(26, 18, 11, 0.7);
      border: 1px solid var(--glass-border);
      border-radius: 24px;
      padding: 28px;
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
    }}

    .sheet-grid {{
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 28px;
      align-items: center;
    }}

    @media (max-width: 768px) {{
      .sheet-grid {{
        grid-template-columns: 1fr;
        gap: 18px;
      }}
    }}

    .interactive-viewer {{
      height: 280px;
      background: radial-gradient(circle, #332316 0%, #170e07 100%);
      border-radius: 18px;
      border: 1px solid rgba(212, 175, 55, 0.3);
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      cursor: grab;
    }}

    .interactive-viewer:active {{
      cursor: grabbing;
    }}

    .viewer-badge {{
      position: absolute;
      top: 12px;
      left: 12px;
      background: rgba(0, 0, 0, 0.65);
      border: 1px solid var(--gold);
      color: var(--gold);
      font-size: 0.7rem;
      padding: 4px 10px;
      border-radius: 20px;
      letter-spacing: 1px;
    }}

    .viewer-hint {{
      position: absolute;
      bottom: 12px;
      font-size: 0.75rem;
      color: rgba(247, 241, 230, 0.6);
      background: rgba(0, 0, 0, 0.4);
      padding: 4px 10px;
      border-radius: 12px;
    }}

    .viewer-img-3d {{
      max-width: 80%;
      max-height: 80%;
      object-fit: contain;
      filter: drop-shadow(0 15px 25px rgba(0,0,0,0.8));
      transition: transform 0.1s ease-out;
      transform-style: preserve-3d;
    }}

    .detail-content h3 {{
      font-family: 'Fraunces', serif;
      font-size: 1.6rem;
      color: #fffdfa;
      margin-bottom: 8px;
    }}

    .detail-content p {{
      font-size: 0.9rem;
      line-height: 1.6;
      color: rgba(247, 241, 230, 0.8);
      margin-bottom: 16px;
    }}

    .fragrance-pills {{
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 20px;
    }}

    .fragrance-pill {{
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(212, 175, 55, 0.3);
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 0.8rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }}

    .fragrance-pill.active, .fragrance-pill:hover {{
      background: var(--gold);
      color: var(--ink);
      font-weight: 600;
      box-shadow: 0 0 12px var(--gold-glow);
    }}

    /* Sticky Bottom Mobile Bar */
    .mobile-dock {{
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      height: 64px;
      background: rgba(20, 13, 7, 0.92);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-top: 1px solid var(--glass-border);
      display: flex;
      justify-content: space-around;
      align-items: center;
      z-index: 99;
      padding: 0 10px;
    }}

    .dock-item {{
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      color: rgba(247, 241, 230, 0.7);
      text-decoration: none;
      font-size: 0.7rem;
      cursor: pointer;
      transition: color 0.2s ease;
    }}

    .dock-item.active, .dock-item:hover {{
      color: var(--gold);
    }}

    .dock-icon {{
      font-size: 1.25rem;
    }}

    .dock-cta {{
      background: linear-gradient(135deg, #1e7e34 0%, #25d366 100%);
      color: white;
      padding: 8px 16px;
      border-radius: 30px;
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 600;
      font-size: 0.82rem;
      box-shadow: 0 4px 14px rgba(37, 211, 102, 0.4);
    }}
  </style>
</head>
<body>

  <!-- Ambient Golden Particle Canvas -->
  <canvas id="ambient-canvas"></canvas>

  <div class="app-viewport">
    
    <!-- Top Sticky Header -->
    <header>
      <div class="brand-wrap">
        <img src="{logo_b64}" class="brand-logo" alt="Flaura Logo">
        <div>
          <div class="brand-name">Flaura Studio</div>
          <div style="font-size: 0.65rem; color: var(--gold); letter-spacing: 1px;">SPATIAL 3D BOUTIQUE</div>
        </div>
      </div>

      <div class="header-pills">
        <button class="mode-toggle" id="soundBtn" onclick="toggleAudio()">
          <span id="soundIcon">🕯️</span>
          <span id="soundLabel">Atmosphere</span>
        </button>
      </div>
    </header>

    <!-- Hero / Stage Introduction -->
    <div class="hero-stage">
      <div class="stage-eyebrow">Interactive 3D Catalogue</div>
      <h1 class="stage-title">Touch. Rotate. Experience.</h1>
      <p class="stage-desc">Swipe to rotate candles in spatial 3D. Inspect artisan finishes, natural soy textures, and stone vessels before reaching out.</p>
    </div>

    <!-- 3D Cylindrical Spatial Carousel -->
    <div class="carousel-3d-wrap" id="carouselWrapper">
      <div class="cards-ring" id="cardsRing">
"""

cards_data_json = []

for idx, p in enumerate(featured):
    cards_data_json.append({
        'id': p['id'],
        'name': p['name'],
        'category': p['category'],
        'price': p['price'],
        'mrp': p['mrp'],
        'dimensions': p['dimensions'],
        'burn_time': p['burn_time'],
        'desc': p['desc'],
        'img': p['img'],
        'scent': p['scent']
    })
    
    html_template += f"""
        <div class="card-3d" id="card-{idx}" onclick="selectProduct({idx})" data-index="{idx}">
          <div class="candle-flame-3d"></div>
          
          <div class="card-img-wrap">
            <img src="{p['img']}" class="card-img" alt="{p['name']}">
            <div class="card-tag">{p['tag']}</div>
          </div>

          <div class="card-info">
            <div class="card-category">{p['category']}</div>
            <div class="card-name">{p['name']}</div>
            <div class="card-specs">
              <span>📐 {p['dimensions']}</span>
              <span>⏳ {p['burn_time']}</span>
            </div>
            
            <div class="card-price-row">
              <div>
                <span class="card-price">{p['price']}</span>
                <span class="card-mrp">{p['mrp']}</span>
              </div>
              <button class="card-btn-wa" onclick="orderWA('{p['name']}', '{p['price']}', event)">
                💬 Order
              </button>
            </div>
          </div>
        </div>
"""

html_template += f"""
      </div>
    </div>

    <!-- Navigation Controls -->
    <div class="controls-3d">
      <div class="nav-arrow" onclick="rotatePrev()">❮</div>
      <div class="dots-indicator" id="dotsBar">
        <div class="dot active" onclick="goToCard(0)"></div>
        <div class="dot" onclick="goToCard(1)"></div>
        <div class="dot" onclick="goToCard(2)"></div>
        <div class="dot" onclick="goToCard(3)"></div>
        <div class="dot" onclick="goToCard(4)"></div>
      </div>
      <div class="nav-arrow" onclick="rotateNext()">❯</div>
    </div>

    <!-- Interactive 3D Product Inspector Sheet -->
    <div class="product-details-sheet">
      <div class="sheet-card">
        <div class="sheet-grid">
          
          <!-- Interactive 3D Gyro / Drag Rotator -->
          <div class="interactive-viewer" id="dragViewer">
            <div class="viewer-badge">3D SPATIAL ORBIT</div>
            <img id="viewerImg" src="{featured[0]['img']}" class="viewer-img-3d" alt="3D Model">
            <div class="viewer-hint">↔️ Drag to rotate vessel in 3D</div>
          </div>

          <!-- Specifications and WhatsApp Checkout Trigger -->
          <div class="detail-content">
            <div style="font-size: 0.75rem; color: var(--gold); text-transform: uppercase; letter-spacing: 2px;" id="viewCategory">{featured[0]['category']}</div>
            <h3 id="viewName">{featured[0]['name']}</h3>
            <p id="viewDesc">{featured[0]['desc']}</p>

            <div style="margin-bottom: 12px; font-size: 0.85rem; color: var(--gold);">
              Select Fragrance Profile:
            </div>
            <div class="fragrance-pills">
              <div class="fragrance-pill active" onclick="setFragrance(this, 'French Vanilla')">French Vanilla</div>
              <div class="fragrance-pill" onclick="setFragrance(this, 'Wild Lavender')">Wild Lavender</div>
              <div class="fragrance-pill" onclick="setFragrance(this, 'Royal Mogra')">Royal Mogra</div>
              <div class="fragrance-pill" onclick="setFragrance(this, 'Oud Wood')">Oud Wood</div>
            </div>

            <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid rgba(212,175,55,0.2); padding-top: 16px;">
              <div>
                <span style="font-size: 0.8rem; color: rgba(247,241,230,0.6);">Verified Studio Price:</span>
                <div style="font-family: 'Fraunces', serif; font-size: 1.6rem; color: var(--gold);" id="viewPrice">{featured[0]['price']}</div>
              </div>
              <button class="dock-cta" style="padding: 12px 24px; font-size: 0.95rem; cursor: pointer; border: none;" onclick="orderCurrentWA()">
                💬 Order on WhatsApp
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>

    <!-- Sticky Mobile Dock -->
    <div class="mobile-dock">
      <div class="dock-item active">
        <span class="dock-icon">🏛️</span>
        <span>Studio</span>
      </div>
      <div class="dock-item" onclick="rotateNext()">
        <span class="dock-icon">🔄</span>
        <span>3D Spin</span>
      </div>
      <div class="dock-item" onclick="document.querySelector('.product-details-sheet').scrollIntoView({{behavior:'smooth'}})">
        <span class="dock-icon">✨</span>
        <span>Inspect</span>
      </div>
      <div class="dock-cta" onclick="orderCurrentWA()">
        <span>💬</span>
        <span>WhatsApp</span>
      </div>
    </div>

  </div>

  <script>
    // Product Dataset
    const products = {json.dumps(cards_data_json)};
    let currentIndex = 0;
    let currentFragrance = 'French Vanilla';
    const totalCards = products.length;
    const ring = document.getElementById('cardsRing');
    const radius = 340; // 3D cylinder radius

    // Position cards on a 3D cylindrical ring
    function updateCarousel() {{
      const angleStep = 360 / totalCards;
      const cards = document.querySelectorAll('.card-3d');
      
      cards.forEach((card, idx) => {{
        const offset = (idx - currentIndex + totalCards) % totalCards;
        let angle = offset * angleStep;
        if (angle > 180) angle -= 360;

        const rad = (angle * Math.PI) / 180;
        const x = Math.sin(rad) * radius;
        const z = Math.cos(rad) * radius - radius;
        const rotY = angle;

        // Depth scale and blur
        const isCenter = offset === 0;
        const opacity = isCenter ? 1 : Math.max(0.4, 1 - Math.abs(angle) / 120);
        const scale = isCenter ? 1.05 : 0.85;

        card.style.transform = `translate3d(${{x}}px, 0, ${{z}}px) rotateY(${{rotY}}deg) scale(${{scale}})`;
        card.style.opacity = opacity;
        card.style.zIndex = isCenter ? 20 : 10 - Math.abs(offset);
      }});

      // Update dots
      document.querySelectorAll('.dot').forEach((d, idx) => {{
        d.classList.toggle('active', idx === currentIndex);
      }});

      // Update Detail Sheet
      const p = products[currentIndex];
      document.getElementById('viewerImg').src = p.img;
      document.getElementById('viewCategory').innerText = p.category;
      document.getElementById('viewName').innerText = p.name;
      document.getElementById('viewDesc').innerText = p.desc;
      document.getElementById('viewPrice').innerText = p.price;
    }}

    function rotateNext() {{
      currentIndex = (currentIndex + 1) % totalCards;
      updateCarousel();
    }}

    function rotatePrev() {{
      currentIndex = (currentIndex - 1 + totalCards) % totalCards;
      updateCarousel();
    }}

    function goToCard(idx) {{
      currentIndex = idx;
      updateCarousel();
    }}

    function selectProduct(idx) {{
      currentIndex = idx;
      updateCarousel();
      document.querySelector('.product-details-sheet').scrollIntoView({{behavior:'smooth'}});
    }}

    // Touch Swipe handling on carousel
    let startX = 0;
    const wrapper = document.getElementById('carouselWrapper');
    wrapper.addEventListener('touchstart', e => {{
      startX = e.touches[0].clientX;
    }}, {{passive: true}});

    wrapper.addEventListener('touchend', e => {{
      const diffX = e.changedTouches[0].clientX - startX;
      if (diffX > 45) rotatePrev();
      else if (diffX < -45) rotateNext();
    }}, {{passive: true}});

    // Interactive 3D Drag Rotator for Inspector
    const viewer = document.getElementById('dragViewer');
    const viewerImg = document.getElementById('viewerImg');
    let isDragging = false;
    let lastX = 0, lastY = 0;
    let rotX = 0, rotY = 0;

    function handleStart(x, y) {{
      isDragging = true;
      lastX = x;
      lastY = y;
    }}

    function handleMove(x, y) {{
      if (!isDragging) return;
      const deltaX = x - lastX;
      const deltaY = y - lastY;
      lastX = x;
      lastY = y;

      rotY += deltaX * 0.7;
      rotX -= deltaY * 0.5;
      rotX = Math.max(-30, Math.min(30, rotX)); // Constrain pitch

      viewerImg.style.transform = `rotateX(${{rotX}}deg) rotateY(${{rotY}}deg) scale(1.1)`;
    }}

    function handleEnd() {{
      isDragging = false;
      viewerImg.style.transition = 'transform 0.5s ease-out';
      viewerImg.style.transform = 'rotateX(0deg) rotateY(0deg) scale(1)';
      setTimeout(() => {{ viewerImg.style.transition = 'transform 0.1s ease-out'; }}, 500);
      rotX = 0;
      rotY = 0;
    }}

    viewer.addEventListener('mousedown', e => handleStart(e.clientX, e.clientY));
    window.addEventListener('mousemove', e => handleMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', handleEnd);

    viewer.addEventListener('touchstart', e => handleStart(e.touches[0].clientX, e.touches[0].clientY), {{passive: true}});
    window.addEventListener('touchmove', e => handleMove(e.touches[0].clientX, e.touches[0].clientY), {{passive: true}});
    window.addEventListener('touchend', handleEnd);

    // Fragrance selector
    function setFragrance(el, scent) {{
      document.querySelectorAll('.fragrance-pill').forEach(p => p.classList.remove('active'));
      el.classList.add('active');
      currentFragrance = scent;
    }}

    // Direct WhatsApp Ordering Payload
    function orderWA(name, price, event) {{
      if (event) event.stopPropagation();
      const msg = `Hello Flaura! I am viewing your 3D Showcase and would like to order: %0A- Product: ${{encodeURIComponent(name)}}%0A- Price: ${{encodeURIComponent(price)}}%0A- Scent: ${{encodeURIComponent(currentFragrance)}}%0APlease confirm availability and payment details.`;
      window.open(`https://wa.me/919999217589?text=${{msg}}`, '_blank');
    }}

    function orderCurrentWA() {{
      const p = products[currentIndex];
      orderWA(p.name, p.price);
    }}

    // Ambient Floating Flame Particle System
    const canvas = document.getElementById('ambient-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resizeCanvas() {{
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }}
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {{
      constructor() {{
        this.reset();
      }}
      reset() {{
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + Math.random() * 50;
        this.size = Math.random() * 3 + 1;
        this.speedY = Math.random() * 0.8 + 0.3;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.alpha = Math.random() * 0.6 + 0.2;
        this.color = Math.random() > 0.4 ? '212, 175, 55' : '230, 126, 34';
      }}
      update() {{
        this.y -= this.speedY;
        this.x += this.speedX;
        if (this.y < -20) this.reset();
      }}
      draw() {{
        ctx.fillStyle = `rgba(${{this.color}}, ${{this.alpha}})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(${{this.color}}, 0.8)`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }}
    }}

    for (let i = 0; i < 45; i++) {{
      particles.push(new Particle());
    }}

    function animateParticles() {{
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {{
        p.update();
        p.draw();
      }});
      requestAnimationFrame(animateParticles);
    }}
    animateParticles();

    // Ambient Atmosphere Chime
    let audioCtx = null;
    let isPlaying = false;
    function toggleAudio() {{
      if (!audioCtx) {{
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }}
      const btn = document.getElementById('soundBtn');
      const label = document.getElementById('soundLabel');
      const icon = document.getElementById('soundIcon');
      
      isPlaying = !isPlaying;
      if (isPlaying) {{
        label.innerText = 'Warm Glow ON';
        icon.innerText = '✨';
        btn.style.borderColor = 'var(--gold)';
        playWarmTone();
      }} else {{
        label.innerText = 'Atmosphere';
        icon.innerText = '🕯️';
        btn.style.borderColor = 'var(--glass-border)';
      }}
    }}

    function playWarmTone() {{
      if (!audioCtx || !isPlaying) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(432, audioCtx.currentTime); // 432 Hz warm healing tone
      gain.gain.setValueAtTime(0.01, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.06, audioCtx.currentTime + 1);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 4);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 4);
    }}

    // Init
    updateCarousel();
  </script>
</body>
</html>
"""

with open(output_path, 'w', encoding='utf-8') as f:
    f.write(html_template)

print("3D Showcase generated at:", output_path)
print("File size:", os.path.getsize(output_path), "bytes")
