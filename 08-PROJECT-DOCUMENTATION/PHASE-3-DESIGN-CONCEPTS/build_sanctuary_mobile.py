import os
import json
import base64

base_dir = r'C:\Users\Tushar kapoor\Desktop\FLAURA-PROJECT'
img_dir = os.path.join(base_dir, '02-PRODUCT-IMAGES')
logo_path = os.path.join(base_dir, '01-BRAND-ASSETS', 'Logo', 'flaura_logo.png')
output_path = os.path.join(base_dir, '08-PROJECT-DOCUMENTATION', 'PHASE-3-DESIGN-CONCEPTS', 'LUXURY-MOBILE-SANCTUARY-3D.html')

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

sanctuary_candles = [
    {
        'id': 'bubble-tray',
        'name': 'Bubble Ceramic Tray',
        'category': 'Ceramic Vessels',
        'price': 162,
        'mrp': 270,
        'tag': 'Bedside Sanctuary',
        'dimensions': '12.5 × 12.5 × 1.5 cm',
        'burn_time': '35 Hours',
        'vessel_material': 'Handcrafted Matte Ceramic',
        'sound_freq': 432, # Healing frequency for vanilla
        'scents': [
            {'name': 'French Vanilla', 'notes': 'Creamy vanilla bean, sweet warm amber', 'accent': '#f3e5ab'},
            {'name': 'Wild French Lavender', 'notes': 'Fresh highland lavender, soothing herbal notes', 'accent': '#b57edc'},
            {'name': 'Royal Indian Mogra', 'notes': 'Night-blooming jasmine petals, green stem', 'accent': '#fffdd0'}
        ],
        'aura_color': 'rgba(230, 160, 60, 0.45)',
        'img': get_b64(os.path.join(img_dir, 'Ceramic-Candles', 'bubble-tray_1.jpg')),
        'ritual_story': 'Designed to transform modern evening routines into mindful unwinding rituals. Cast in raw-touch stoneware.'
    },
    {
        'id': 'bubble-candle',
        'name': 'Bubble Sculptural Candle',
        'category': 'Wax Sculptures',
        'price': 189,
        'mrp': 250,
        'tag': 'Architectural Art',
        'dimensions': '7 × 7 × 7 cm',
        'burn_time': '20 Hours',
        'vessel_material': 'Dense Botanical Soy Core',
        'sound_freq': 528, # Transformation tone
        'scents': [
            {'name': 'White Neroli & Amber', 'notes': 'Crisp orange blossom, sheer musk', 'accent': '#ffe4b5'},
            {'name': 'Sandalwood Sanctum', 'notes': 'Sacred Mysore sandalwood, blonde cedar', 'accent': '#deb887'},
            {'name': 'Pure Cotton Dream', 'notes': 'Sun-dried linen, morning rain mist', 'accent': '#f0ffff'}
        ],
        'aura_color': 'rgba(212, 175, 55, 0.45)',
        'img': get_b64(os.path.join(img_dir, 'Wax-Sculptures', 'bubble-candle_1.jpg')),
        'ritual_story': 'A mesmerizing geometric cube of smooth soy wax. Creates hypnotic wax-melt cascades when lit.'
    },
    {
        'id': 'floral-bouquet',
        'name': 'Floral Soy Ceramic Bowl',
        'category': 'Bouquet Centerpieces',
        'price': 1499,
        'mrp': 1999,
        'tag': 'Bespoke Centerpiece',
        'dimensions': '15 × 15 × 13 cm',
        'burn_time': '65+ Hours',
        'vessel_material': 'Artisanal Kiln-Glazed Pottery',
        'sound_freq': 396, # Calming deep tone
        'scents': [
            {'name': 'Imperial Mogra Bloom', 'notes': 'Intense fresh-cut jasmine garlands', 'accent': '#fffaf0'},
            {'name': 'Velvet Bulgarian Rose', 'notes': 'Damask rosewater, hint of crushed clove', 'accent': '#ffb6c1'},
            {'name': 'Smoky Cedar & Benzoin', 'notes': 'Sacred temple resins, aged resinous woods', 'accent': '#cd853f'}
        ],
        'aura_color': 'rgba(235, 120, 80, 0.45)',
        'img': get_b64(os.path.join(img_dir, 'Bouquets', 'ceramic-bouquet_1.jpg')),
        'ritual_story': 'Hand-sculpted wax petals crowned inside a heavy ceramic bowl. Triple wicks emit an enveloping golden halo.'
    },
    {
        'id': 'daisy-jar',
        'name': 'Daisy Garden Fluted Jar',
        'category': 'Apothecary Jars',
        'price': 300,
        'mrp': 500,
        'tag': 'Peaceful Keepsake',
        'dimensions': '8 × 8 × 10 cm',
        'burn_time': '40 Hours',
        'vessel_material': 'Fluted Glass Apothecary Jar',
        'sound_freq': 639, # Heart harmony tone
        'scents': [
            {'name': 'Green Fig & Meadow Dew', 'notes': 'Fresh crushed fig leaves, white lilies', 'accent': '#e0eee0'},
            {'name': 'Warm Spiced Tonka', 'notes': 'Roasted tonka bean, cinnamon bark', 'accent': '#d2b48c'},
            {'name': 'Lavender Fields', 'notes': 'Pure therapeutic French lavender oils', 'accent': '#e6e6fa'}
        ],
        'aura_color': 'rgba(240, 180, 100, 0.45)',
        'img': get_b64(os.path.join(img_dir, 'Jar-Candles', 'jar-deasy-candle_1.jpg')),
        'ritual_story': 'Fluted glass disperses warm lantern reflections. Crowned with artisanal wax floral carvings.'
    }
]

html_template = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
  <title>Flaura — 3D Sensory Sanctuary Experience</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">

  <style>
    :root {{
      --bg-deep: #120c08;
      --bg-ambient: #1c140d;
      --cream: #faf5eb;
      --gold: #d8b26e;
      --gold-bright: #ffd98f;
      --flame-amber: #ff8c2b;
      --flame-glow: rgba(255, 140, 43, 0.45);
      --glass-surface: rgba(36, 26, 18, 0.65);
      --glass-border: rgba(216, 178, 110, 0.28);
      --wa-glow: #25d366;
      --font-serif: 'Fraunces', serif;
      --font-sans: 'Plus Jakarta Sans', sans-serif;
    }}

    * {{
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
      user-select: none;
    }}

    html, body {{
      width: 100%;
      height: 100%;
      background-color: var(--bg-deep);
      color: var(--cream);
      font-family: var(--font-sans);
      overflow-x: hidden;
      touch-action: pan-y;
    }}

    /* Living Ambient Spatial Canvas */
    #sanctuaryCanvas {{
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 1;
      opacity: 0.85;
      transition: opacity 0.8s ease;
    }}

    /* Screen Wrapper - Mobile First */
    .mobile-sanctuary {{
      position: relative;
      z-index: 2;
      max-width: 460px;
      margin: 0 auto;
      min-height: 100vh;
      padding: 0 16px 120px;
      display: flex;
      flex-direction: column;
    }}

    /* Top Glass App Bar */
    .sanctuary-appbar {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 8px;
      position: sticky;
      top: 0;
      z-index: 100;
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-bottom: 1px solid rgba(216, 178, 110, 0.15);
      background: rgba(18, 12, 8, 0.6);
    }}

    .studio-brand {{
      display: flex;
      align-items: center;
      gap: 10px;
    }}

    .studio-logo {{
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 1.5px solid var(--gold);
      box-shadow: 0 0 12px rgba(216, 178, 110, 0.35);
    }}

    .brand-title {{
      font-family: var(--font-serif);
      font-size: 1.25rem;
      font-weight: 600;
      letter-spacing: -0.2px;
      color: var(--gold-bright);
    }}

    .brand-sub {{
      font-size: 0.65rem;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: rgba(250, 245, 235, 0.6);
    }}

    .sound-pill {{
      display: flex;
      align-items: center;
      gap: 6px;
      background: rgba(216, 178, 110, 0.12);
      border: 1px solid var(--glass-border);
      padding: 7px 12px;
      border-radius: 20px;
      font-size: 0.75rem;
      color: var(--gold);
      cursor: pointer;
      transition: all 0.3s ease;
    }}

    .sound-pill.active {{
      background: var(--gold);
      color: var(--bg-deep);
      font-weight: 600;
      box-shadow: 0 0 16px rgba(216, 178, 110, 0.6);
    }}

    /* Emotional Hook / Experience Hero */
    .ritual-intro {{
      text-align: center;
      padding: 24px 12px 16px;
    }}

    .ritual-tagline {{
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 2px;
      color: var(--gold);
      font-weight: 600;
      margin-bottom: 6px;
    }}

    .ritual-headline {{
      font-family: var(--font-serif);
      font-size: 1.85rem;
      line-height: 1.2;
      font-weight: 400;
      color: #fffaf0;
      margin-bottom: 8px;
    }}

    .ritual-instruction {{
      font-size: 0.86rem;
      color: rgba(250, 245, 235, 0.75);
      line-height: 1.5;
    }}

    /* 3D Vessel Stage */
    .stage-3d-container {{
      position: relative;
      width: 100%;
      height: 380px;
      margin: 12px 0 20px;
      perspective: 1200px;
      display: flex;
      justify-content: center;
      align-items: center;
    }}

    .vessel-orb-card {{
      position: relative;
      width: 310px;
      height: 360px;
      background: radial-gradient(circle at 50% 30%, rgba(48, 34, 22, 0.95) 0%, rgba(20, 14, 9, 0.98) 100%);
      border: 1px solid rgba(216, 178, 110, 0.35);
      border-radius: 32px;
      box-shadow: 0 25px 60px rgba(0,0,0,0.8), 0 0 45px rgba(216, 178, 110, 0.15);
      padding: 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      transform-style: preserve-3d;
      transition: transform 0.15s ease-out, box-shadow 0.5s ease;
      cursor: grab;
      overflow: hidden;
    }}

    .vessel-orb-card:active {{
      cursor: grabbing;
    }}

    /* Living 3D Flame */
    .candle-flame-core {{
      position: absolute;
      top: 28px;
      left: 50%;
      transform: translateX(-50%);
      width: 18px;
      height: 32px;
      background: radial-gradient(ellipse at bottom, #ffffff 0%, #ffde59 30%, #ff7b00 70%, transparent 100%);
      border-radius: 50% 50% 35% 35%;
      box-shadow: 0 0 25px #ff9e1b, 0 0 50px rgba(255, 123, 0, 0.75), 0 0 80px rgba(255, 215, 0, 0.4);
      z-index: 15;
      animation: flameWaver 1.6s infinite alternate ease-in-out;
      pointer-events: none;
    }}

    @keyframes flameWaver {{
      0% {{ transform: translateX(-50%) scale(1) rotate(-2deg); opacity: 0.9; }}
      40% {{ transform: translateX(-50%) scale(1.12) rotate(2.5deg); opacity: 1; }}
      70% {{ transform: translateX(-50%) scale(0.96) rotate(-1deg); opacity: 0.85; }}
      100% {{ transform: translateX(-50%) scale(1.05) rotate(1deg); opacity: 0.95; }}
    }}

    /* Realistic 3D Tilt Image Wrapper */
    .vessel-3d-visual {{
      position: relative;
      width: 100%;
      height: 220px;
      display: flex;
      align-items: center;
      justify-content: center;
      transform-style: preserve-3d;
      pointer-events: none;
    }}

    .vessel-photo {{
      max-width: 90%;
      max-height: 90%;
      object-fit: contain;
      border-radius: 20px;
      filter: drop-shadow(0 20px 30px rgba(0, 0, 0, 0.85));
      transform: translateZ(30px);
      transition: filter 0.5s ease;
    }}

    .vessel-aura-glow {{
      position: absolute;
      width: 180px;
      height: 180px;
      background: radial-gradient(circle, var(--flame-amber) 0%, transparent 70%);
      filter: blur(35px);
      opacity: 0.35;
      pointer-events: none;
      z-index: 1;
      transform: translateZ(10px);
      transition: all 0.6s ease;
    }}

    .card-touch-indicator {{
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.72rem;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: rgba(250, 245, 235, 0.6);
      background: rgba(0, 0, 0, 0.35);
      padding: 6px 14px;
      border-radius: 20px;
      border: 1px solid rgba(216, 178, 110, 0.2);
    }}

    /* Candle Identity & Interactive Customizer */
    .candle-configurator {{
      background: var(--glass-surface);
      border: 1px solid var(--glass-border);
      border-radius: 28px;
      padding: 22px 20px;
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      box-shadow: 0 16px 36px rgba(0,0,0,0.5);
    }}

    .candle-meta-row {{
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      margin-bottom: 6px;
    }}

    .candle-category-badge {{
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 2px;
      color: var(--gold);
      font-weight: 600;
    }}

    .candle-verified-price {{
      font-family: var(--font-serif);
      font-size: 1.7rem;
      font-weight: 600;
      color: var(--gold-bright);
    }}

    .candle-mrp-strike {{
      font-size: 0.85rem;
      color: rgba(250, 245, 235, 0.45);
      text-decoration: line-through;
      margin-left: 6px;
    }}

    .candle-title-main {{
      font-family: var(--font-serif);
      font-size: 1.45rem;
      line-height: 1.2;
      color: #fffdfa;
      margin-bottom: 8px;
    }}

    .candle-specs-strip {{
      display: flex;
      gap: 14px;
      font-size: 0.75rem;
      color: rgba(250, 245, 235, 0.7);
      margin-bottom: 18px;
      padding-bottom: 14px;
      border-bottom: 1px dashed rgba(216, 178, 110, 0.2);
    }}

    /* Sensory Fragrance Selector with Scent Aura Pulse */
    .config-label {{
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: var(--gold);
      margin-bottom: 10px;
      display: flex;
      justify-content: space-between;
    }}

    .fragrance-wheel {{
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 22px;
    }}

    .fragrance-option {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(216, 178, 110, 0.2);
      border-radius: 16px;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }}

    .fragrance-option.active {{
      background: rgba(216, 178, 110, 0.18);
      border-color: var(--gold);
      box-shadow: 0 0 18px rgba(216, 178, 110, 0.25);
      transform: translateX(4px);
    }}

    .scent-name {{
      font-weight: 600;
      font-size: 0.9rem;
      color: #fff;
    }}

    .scent-notes {{
      font-size: 0.75rem;
      color: rgba(250, 245, 235, 0.65);
      margin-top: 2px;
    }}

    .scent-pulse-dot {{
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--gold);
      box-shadow: 0 0 10px var(--gold);
      transition: transform 0.3s ease;
    }}

    .fragrance-option.active .scent-pulse-dot {{
      transform: scale(1.4);
      background: var(--flame-amber);
      box-shadow: 0 0 14px var(--flame-amber);
    }}

    /* Personal Hand-Written Gift Inscription Drawer */
    .gift-ritual-box {{
      background: rgba(0, 0, 0, 0.28);
      border: 1px dashed rgba(216, 178, 110, 0.3);
      border-radius: 18px;
      padding: 14px 16px;
      margin-bottom: 20px;
    }}

    .gift-header-toggle {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
    }}

    .gift-toggle-text {{
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--cream);
    }}

    .custom-switch {{
      position: relative;
      width: 44px;
      height: 24px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      transition: background 0.3s ease;
    }}

    .custom-switch.on {{
      background: var(--gold);
    }}

    .switch-knob {{
      position: absolute;
      top: 2px;
      left: 2px;
      width: 20px;
      height: 20px;
      background: #fff;
      border-radius: 50%;
      transition: transform 0.3s ease;
    }}

    .custom-switch.on .switch-knob {{
      transform: translateX(20px);
    }}

    .gift-input-area {{
      display: none;
      margin-top: 12px;
    }}

    .gift-textarea {{
      width: 100%;
      background: rgba(18, 12, 8, 0.7);
      border: 1px solid rgba(216, 178, 110, 0.25);
      border-radius: 12px;
      padding: 10px 14px;
      color: #fff;
      font-family: var(--font-sans);
      font-size: 0.85rem;
      resize: none;
      height: 70px;
      outline: none;
    }}

    .gift-textarea:focus {{
      border-color: var(--gold);
    }}

    /* Swipeable Candle Switcher Dock */
    .candle-thumb-strip {{
      display: flex;
      gap: 12px;
      overflow-x: auto;
      padding: 6px 2px 20px;
      scrollbar-width: none;
      margin-bottom: 10px;
    }}

    .candle-thumb-strip::-webkit-scrollbar {{
      display: none;
    }}

    .thumb-pill {{
      flex: 0 0 115px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(216, 178, 110, 0.2);
      border-radius: 18px;
      padding: 10px 8px;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
    }}

    .thumb-pill.active {{
      border-color: var(--gold);
      background: rgba(216, 178, 110, 0.2);
      box-shadow: 0 0 14px rgba(216, 178, 110, 0.3);
      transform: translateY(-3px);
    }}

    .thumb-img {{
      width: 50px;
      height: 50px;
      border-radius: 50%;
      object-fit: cover;
      margin: 0 auto 6px;
      display: block;
      border: 1px solid rgba(216, 178, 110, 0.3);
    }}

    .thumb-title {{
      font-size: 0.72rem;
      color: #fff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-weight: 500;
    }}

    .thumb-price {{
      font-size: 0.75rem;
      color: var(--gold);
      font-family: var(--font-serif);
    }}

    /* Elevated Sticky Bottom Trigger (Thumb-Zone) */
    .bottom-checkout-dock {{
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(18, 12, 8, 0.92);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      border-top: 1px solid var(--glass-border);
      padding: 12px 18px calc(12px + env(safe-area-inset-bottom));
      z-index: 200;
      display: flex;
      justify-content: center;
    }}

    .dock-content-box {{
      width: 100%;
      max-width: 440px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }}

    .dock-price-col {{
      display: flex;
      flex-direction: column;
    }}

    .dock-total-label {{
      font-size: 0.68rem;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      color: rgba(250, 245, 235, 0.6);
    }}

    .dock-total-amount {{
      font-family: var(--font-serif);
      font-size: 1.55rem;
      font-weight: 700;
      color: var(--gold-bright);
      line-height: 1;
    }}

    .btn-wa-sanctuary {{
      flex: 1;
      background: linear-gradient(135deg, #1e7e34 0%, #25d366 100%);
      color: white;
      border: none;
      padding: 15px 22px;
      border-radius: 20px;
      font-family: var(--font-sans);
      font-size: 0.95rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      box-shadow: 0 8px 24px rgba(37, 211, 102, 0.45);
      cursor: pointer;
      transition: all 0.2s ease;
    }}

    .btn-wa-sanctuary:active {{
      transform: scale(0.97);
    }}
  </style>
</head>
<body>

  <!-- Ambient Living Ember & Glow Particles Canvas -->
  <canvas id="sanctuaryCanvas"></canvas>

  <div class="mobile-sanctuary">

    <!-- Top App Bar -->
    <div class="sanctuary-appbar">
      <div class="studio-brand">
        <img src="{logo_b64}" class="studio-logo" alt="Flaura Logo">
        <div>
          <div class="brand-title">Flaura Studio</div>
          <div class="brand-sub">The 3D Sensory Sanctuary</div>
        </div>
      </div>

      <div class="sound-pill" id="soundToggleBtn" onclick="toggleChime()">
        <span id="soundIcon">🕯️</span>
        <span id="soundText">Zen Glow</span>
      </div>
    </div>

    <!-- Ritual Hook -->
    <div class="ritual-intro">
      <div class="ritual-tagline">Pure Botanical Soy • Mindful Evenings</div>
      <h1 class="ritual-headline">Touch the vessel. Light the intention.</h1>
      <p class="ritual-instruction">Tilt or drag the candle to explore tactile ceramic curves, glowing shadows, and hand-poured artisan details.</p>
    </div>

    <!-- 3D Interactive Vessel Stage -->
    <div class="stage-3d-container">
      <div class="vessel-orb-card" id="vesselCard">
        
        <!-- Live Flickering 3D Flame -->
        <div class="candle-flame-core"></div>
        
        <!-- 3D Aura Ambient Glow -->
        <div class="vessel-aura-glow" id="auraGlow"></div>

        <div class="vessel-3d-visual">
          <img src="{sanctuary_candles[0]['img']}" class="vessel-photo" id="vesselImage" alt="{sanctuary_candles[0]['name']}">
        </div>

        <div class="card-touch-indicator">
          <span>✨</span>
          <span>Tilt phone or drag to rotate 3D</span>
        </div>
      </div>
    </div>

    <!-- Swipeable Candle Selector Strip -->
    <div class="candle-thumb-strip">
"""

for idx, c in enumerate(sanctuary_candles):
    active_class = "active" if idx == 0 else ""
    html_template += f"""
      <div class="thumb-pill {active_class}" onclick="selectCandle({idx})" id="thumb-{idx}">
        <img src="{c['img']}" class="thumb-img" alt="{c['name']}">
        <div class="thumb-title">{c['name']}</div>
        <div class="thumb-price">₹{c['price']}</div>
      </div>
"""

html_template += f"""
    </div>

    <!-- Interactive Configurator Card -->
    <div class="candle-configurator">
      
      <div class="candle-meta-row">
        <div class="candle-category-badge" id="categoryBadge">{sanctuary_candles[0]['category']}</div>
        <div>
          <span class="candle-verified-price" id="verifiedPrice">₹{sanctuary_candles[0]['price']}</span>
          <span class="candle-mrp-strike" id="mrpStrike">₹{sanctuary_candles[0]['mrp']}</span>
        </div>
      </div>

      <h2 class="candle-title-main" id="candleTitle">{sanctuary_candles[0]['name']}</h2>

      <div class="candle-specs-strip">
        <span>📐 <strong id="specDim">{sanctuary_candles[0]['dimensions']}</strong></span>
        <span>⏳ <strong id="specBurn">{sanctuary_candles[0]['burn_time']}</strong></span>
        <span>🏺 <strong id="specMaterial">{sanctuary_candles[0]['vessel_material']}</strong></span>
      </div>

      <!-- Scent Customization -->
      <div class="config-label">
        <span>Choose Fragrance Profile</span>
        <span style="font-weight: 400; color: rgba(250,245,235,0.6);" id="selectedScentLabel">French Vanilla</span>
      </div>

      <div class="fragrance-wheel" id="fragranceContainer">
"""

for s_idx, s in enumerate(sanctuary_candles[0]['scents']):
    active_s = "active" if s_idx == 0 else ""
    html_template += f"""
        <div class="fragrance-option {active_s}" onclick="selectScent('{s['name']}', this)">
          <div>
            <div class="scent-name">{s['name']}</div>
            <div class="scent-notes">{s['notes']}</div>
          </div>
          <div class="scent-pulse-dot" style="background: {s['accent']}; box-shadow: 0 0 10px {s['accent']};"></div>
        </div>
"""

html_template += f"""
      </div>

      <!-- Handwritten Gift Message Box -->
      <div class="gift-ritual-box">
        <div class="gift-header-toggle" onclick="toggleGiftNote()">
          <div class="gift-toggle-text">
            <span>🎁</span>
            <span>Add Complimentary Handwritten Note</span>
          </div>
          <div class="custom-switch" id="giftSwitch">
            <div class="switch-knob"></div>
          </div>
        </div>
        <div class="gift-input-area" id="giftArea">
          <textarea class="gift-textarea" id="giftText" placeholder="Write your heartfelt message here... (We will pen this by hand on studio parchment)"></textarea>
        </div>
      </div>

      <div style="font-size: 0.78rem; color: rgba(250,245,235,0.6); line-height: 1.6; text-align: center;">
        🌿 100% Botanical Soy Wax • Lead-free Cotton Wicks • Poured in Small Batches in India
      </div>

    </div>

    <!-- Fixed Bottom Sticky Order Bar -->
    <div class="bottom-checkout-dock">
      <div class="dock-content-box">
        <div class="dock-price-col">
          <span class="dock-total-label">Direct Studio Price</span>
          <span class="dock-total-amount" id="dockPrice">₹{sanctuary_candles[0]['price']}</span>
        </div>
        <button class="btn-wa-sanctuary" onclick="orderWhatsApp()">
          <span style="font-size: 1.3rem;">💬</span>
          <span>Order on WhatsApp</span>
        </button>
      </div>
    </div>

  </div>

  <script>
    const candles = {json.dumps(sanctuary_candles)};
    let activeIndex = 0;
    let selectedScent = candles[0].scents[0].name;
    let giftNoteEnabled = false;

    // Interactive 3D Card Tilt with Touch/Mouse Drag & Gyroscope
    const card = document.getElementById('vesselCard');
    const vesselImg = document.getElementById('vesselImage');
    const aura = document.getElementById('auraGlow');

    let isTouching = false;
    let touchStartX = 0, touchStartY = 0;

    function applyTilt(rotX, rotY) {{
      card.style.transform = `rotateX(${{rotX}}deg) rotateY(${{rotY}}deg) scale3d(1.02, 1.02, 1.02)`;
      vesselImg.style.transform = `translateZ(40px) rotateX(${{-rotX * 0.4}}deg) rotateY(${{-rotY * 0.4}}deg)`;
    }}

    function resetTilt() {{
      card.style.transform = `rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
      vesselImg.style.transform = `translateZ(20px) rotateX(0deg) rotateY(0deg)`;
    }}

    // Touch events
    card.addEventListener('touchstart', e => {{
      isTouching = true;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      card.style.transition = 'transform 0.05s ease';
    }}, {{passive: true}});

    card.addEventListener('touchmove', e => {{
      if (!isTouching) return;
      const deltaX = e.touches[0].clientX - touchStartX;
      const deltaY = e.touches[0].clientY - touchStartY;
      const rotY = Math.max(-25, Math.min(25, deltaX * 0.35));
      const rotX = Math.max(-25, Math.min(25, -deltaY * 0.35));
      applyTilt(rotX, rotY);
    }}, {{passive: true}});

    card.addEventListener('touchend', () => {{
      isTouching = false;
      card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      resetTilt();
    }});

    // Mouse drag
    card.addEventListener('mousemove', e => {{
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const rotY = (x / (rect.width / 2)) * 18;
      const rotX = -(y / (rect.height / 2)) * 18;
      applyTilt(rotX, rotY);
    }});

    card.addEventListener('mouseleave', () => {{
      card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
      resetTilt();
    }});

    // Device Orientation (Phone Gyro Tilt)
    if (window.DeviceOrientationEvent) {{
      window.addEventListener('deviceorientation', e => {{
        if (isTouching || !e.gamma || !e.beta) return;
        const rotY = Math.max(-20, Math.min(20, e.gamma * 0.7));
        const rotX = Math.max(-20, Math.min(20, (e.beta - 45) * 0.5));
        applyTilt(rotX, rotY);
      }}, true);
    }}

    // Switch Candle Function
    function selectCandle(idx) {{
      activeIndex = idx;
      const c = candles[idx];

      // Update thumbnails
      document.querySelectorAll('.thumb-pill').forEach((el, i) => {{
        el.classList.toggle('active', i === idx);
      }});

      // Update 3D card image & glow
      vesselImg.style.opacity = '0';
      setTimeout(() => {{
        vesselImg.src = c.img;
        aura.style.background = `radial-gradient(circle, ${{c.aura_color}} 0%, transparent 70%)`;
        vesselImg.style.opacity = '1';
      }}, 200);

      // Update text & pricing
      document.getElementById('categoryBadge').innerText = c.category;
      document.getElementById('candleTitle').innerText = c.name;
      document.getElementById('verifiedPrice').innerText = `₹${{c.price}}`;
      document.getElementById('mrpStrike').innerText = `₹${{c.mrp}}`;
      document.getElementById('dockPrice').innerText = `₹${{c.price}}`;
      document.getElementById('specDim').innerText = c.dimensions;
      document.getElementById('specBurn').innerText = c.burn_time;
      document.getElementById('specMaterial').innerText = c.vessel_material;

      // Update scents
      const container = document.getElementById('fragranceContainer');
      container.innerHTML = '';
      selectedScent = c.scents[0].name;
      document.getElementById('selectedScentLabel').innerText = selectedScent;

      c.scents.forEach((s, s_idx) => {{
        const activeClass = s_idx === 0 ? 'active' : '';
        container.innerHTML += `
          <div class="fragrance-option ${{activeClass}}" onclick="selectScent('${{s.name}}', this)">
            <div>
              <div class="scent-name">${{s.name}}</div>
              <div class="scent-notes">${{s.notes}}</div>
            </div>
            <div class="scent-pulse-dot" style="background: ${{s.accent}}; box-shadow: 0 0 10px ${{s.accent}};"></div>
          </div>
        `;
      }});

      playChimeTone(c.sound_freq);
    }}

    // Scent Selection
    function selectScent(name, el) {{
      selectedScent = name;
      document.querySelectorAll('.fragrance-option').forEach(opt => opt.classList.remove('active'));
      el.classList.add('active');
      document.getElementById('selectedScentLabel').innerText = name;
    }}

    // Gift Message Toggle
    function toggleGiftNote() {{
      giftNoteEnabled = !giftNoteEnabled;
      document.getElementById('giftSwitch').classList.toggle('on', giftNoteEnabled);
      document.getElementById('giftArea').style.display = giftNoteEnabled ? 'block' : 'none';
      if (giftNoteEnabled) {{
        document.getElementById('giftText').focus();
      }}
    }}

    // Direct WhatsApp Ordering Payload Generator
    function orderWhatsApp() {{
      const c = candles[activeIndex];
      let msg = `✨ *Flaura Studio Order Request* ✨%0A%0A`;
      msg += `🕯️ *Product:* ${{encodeURIComponent(c.name)}}%0A`;
      msg += `🏷️ *Category:* ${{encodeURIComponent(c.category)}}%0A`;
      msg += `💰 *Verified Price:* ₹${{c.price}} (MRP: ₹${{c.mrp}})%0A`;
      msg += `🌸 *Selected Fragrance:* ${{encodeURIComponent(selectedScent)}}%0A`;
      msg += `📐 *Dimensions:* ${{encodeURIComponent(c.dimensions)}}%0A`;
      
      if (giftNoteEnabled) {{
        const note = document.getElementById('giftText').value.trim();
        if (note) {{
          msg += `💌 *Personal Gift Message:* "${{encodeURIComponent(note)}}"%0A`;
        }}
      }}
      
      msg += `%0AHello Priya! I am on your 3D mobile sanctuary and would like to proceed with this order. Please share availability and bank UPI payment details!`;
      window.open(`https://wa.me/919999217589?text=${{msg}}`, '_blank');
    }}

    // Zen Audio Resonance System (Web Audio API)
    let audioCtx = null;
    let isChimeActive = false;

    function toggleChime() {{
      if (!audioCtx) {{
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }}
      isChimeActive = !isChimeActive;
      const btn = document.getElementById('soundToggleBtn');
      const text = document.getElementById('soundText');
      const icon = document.getElementById('soundIcon');

      if (isChimeActive) {{
        btn.classList.add('active');
        text.innerText = 'Warm Glow';
        icon.innerText = '✨';
        playChimeTone(432);
      }} else {{
        btn.classList.remove('active');
        text.innerText = 'Zen Glow';
        icon.innerText = '🕯️';
      }}
    }}

    function playChimeTone(freq = 432) {{
      if (!audioCtx || !isChimeActive) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 0.8);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 3.5);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 3.5);
    }}

    // Ambient Living Embers Particle Animation
    const canvas = document.getElementById('sanctuaryCanvas');
    const ctx = canvas.getContext('2d');
    let embers = [];

    function resize() {{
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }}
    window.addEventListener('resize', resize);
    resize();

    class Ember {{
      constructor() {{
        this.reset();
      }}
      reset() {{
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + Math.random() * 80;
        this.size = Math.random() * 2.5 + 0.8;
        this.speedY = Math.random() * 0.7 + 0.2;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.alpha = Math.random() * 0.6 + 0.2;
        this.color = Math.random() > 0.5 ? '216, 178, 110' : '255, 140, 43';
      }}
      update() {{
        this.y -= this.speedY;
        this.x += this.speedX;
        if (this.y < -20) this.reset();
      }}
      draw() {{
        ctx.fillStyle = `rgba(${{this.color}}, ${{this.alpha}})`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = `rgba(${{this.color}}, 0.9)`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }}
    }}

    for (let i = 0; i < 40; i++) {{
      embers.push(new Ember());
    }}

    function animate() {{
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      embers.forEach(e => {{
        e.update();
        e.draw();
      }});
      requestAnimationFrame(animate);
    }}
    animate();
  </script>
</body>
</html>
"""

with open(output_path, 'w', encoding='utf-8') as f:
    f.write(html_template)

print("Luxury Mobile Sanctuary 3D created at:", output_path)
print("File size:", os.path.getsize(output_path), "bytes")
