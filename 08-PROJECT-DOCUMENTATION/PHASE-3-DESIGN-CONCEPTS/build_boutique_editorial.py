import os
import json
import base64

base_dir = r'C:\Users\Tushar kapoor\Desktop\FLAURA-PROJECT'
img_dir = os.path.join(base_dir, '02-PRODUCT-IMAGES')
logo_path = os.path.join(base_dir, '01-BRAND-ASSETS', 'Logo', 'flaura_logo.png')
output_path = os.path.join(base_dir, '08-PROJECT-DOCUMENTATION', 'PHASE-3-DESIGN-CONCEPTS', 'BOUTIQUE-EDITORIAL-EXPERIENCE.html')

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

# Curated Editorial Showcase
editorial_items = [
    {
        'id': 'bubble-tray',
        'title': 'The Tactile Ceramic Dish',
        'subtitle': 'Bubble Ceramic Tray Candle',
        'category': 'The Ceramic Collection',
        'edition': 'Vol. 01 / Earth & Stone',
        'price': '₹162',
        'mrp': '₹270',
        'dimensions': '14 × 14 × 2 cm',
        'burn_time': '35 Hours',
        'vessel_material': 'Hand-cast ceramic with matte stoneware touch',
        'wax_blend': 'Clean-burning botanical soy wax',
        'repurpose_note': 'Permanent bedside trinket & jewelry vessel after burn',
        'scent_profile': {
            'head': 'Sweet Almond, Vanilla Bean',
            'heart': 'Crushed Lavender Sprigs',
            'base': 'Creamy Sandalwood & Amber'
        },
        'narrative': 'Conceived at the intersection of sculptural homeware and slow living. Each bubble contour is poured by hand, casting rhythmic shadows under gentle candlelight. Once the pure botanical soy core is enjoyed, the heavy ceramic vessel continues its life on your nightstand or mantlepiece.',
        'img': get_b64(os.path.join(img_dir, 'Ceramic-Candles', 'bubble-tray_1.jpg'))
    },
    {
        'id': 'floral-bouquet',
        'title': 'The Blooming Heirloom',
        'subtitle': 'Floral Soy Candle in Reusable Ceramic Bowl',
        'category': 'Bouquets & Centerpieces',
        'edition': 'Vol. 02 / Botanical Bloom',
        'price': '₹1,499',
        'mrp': '₹1,999',
        'dimensions': '18 × 18 × 8 cm',
        'burn_time': '65+ Hours',
        'vessel_material': 'Heirloom glazed pottery bowl',
        'wax_blend': 'Triple-wick hand-sculpted soy wax',
        'repurpose_note': 'Heirloom serving bowl or botanical potpourri centerpiece',
        'scent_profile': {
            'head': 'Night-blooming Jasmine, Bergamot',
            'heart': 'Fresh Indian Royal Mogra',
            'base': 'Smoky Cedar & Warm Benzoin'
        },
        'narrative': 'A centerpiece sculpted with quiet reverence for nature. Hand-carved wax petals bloom across a triple-wick reservoir, releasing a rich atmospheric aroma that commands attention in dining salons and tranquil reading corners.',
        'img': get_b64(os.path.join(img_dir, 'Bouquets', 'ceramic-bouquet_1.jpg'))
    },
    {
        'id': 'daisy-jar',
        'title': 'The Apothecary Keepsake',
        'subtitle': 'Daisy Garden Jar Candle',
        'category': 'Jar Candles',
        'edition': 'Vol. 03 / Glass & Petals',
        'price': '₹300',
        'mrp': '₹500',
        'dimensions': '8 × 8 × 10 cm',
        'burn_time': '40 Hours',
        'vessel_material': 'Fluted glass jar with embossed wax seal',
        'wax_blend': 'Soy wax with wooden crackle wick',
        'repurpose_note': 'Vanity apothecary cotton jar or spice container',
        'scent_profile': {
            'head': 'Morning Dew, Green Fig',
            'heart': 'Crisp Daisy Petals, White Lily',
            'base': 'Clean Musks & Driftwood'
        },
        'narrative': 'Housed in textured fluted glass that scatters warm prismatic light across walls. Crowned with hand-piped wax daisies that melt seamlessly into a pool of fragrant meadow oils.',
        'img': get_b64(os.path.join(img_dir, 'Jar-Candles', 'jar-deasy-candle_1.jpg'))
    },
    {
        'id': 'bubble-sculpture',
        'title': 'The Geometric Silhouette',
        'subtitle': 'Bubble Sculptural Candle',
        'category': 'Wax Sculptures',
        'edition': 'Vol. 04 / Architectural Form',
        'price': '₹189',
        'mrp': '₹250',
        'dimensions': '6 × 6 × 6 cm',
        'burn_time': '20 Hours',
        'vessel_material': 'Freestanding architectural soy wax form',
        'wax_blend': 'Dense pillar soy formulation',
        'repurpose_note': 'Decorative sculpture even when displayed unlit',
        'scent_profile': {
            'head': 'Crisp Linen, White Cotton',
            'heart': 'Soft Neroli Petals',
            'base': 'Golden Amber, Blonde Woods'
        },
        'narrative': 'Minimalist geometry crafted for modern shelves. Designed to serve as an understated art piece by day and a calming focal point of flickering light by dusk.',
        'img': get_b64(os.path.join(img_dir, 'Wax-Sculptures', 'bubble-candle_1.jpg'))
    }
]

html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Flaura — Editorial Boutique & Sensory Journal</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,500&family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
  
  <style>
    :root {{
      --paper: #f9f6f0;
      --paper-warm: #f3ede2;
      --paper-card: #fdfbf7;
      --ink: #1c1815;
      --ink-light: #524b45;
      --ink-muted: #82786f;
      --border: rgba(40, 32, 24, 0.12);
      --border-dark: rgba(40, 32, 24, 0.22);
      --gold: #b38e4a;
      --gold-deep: #8c6a2e;
      --wa-olive: #244b32;
      --wa-green: #1e7e34;
      --terracotta: #aa5b3d;
      --serif: 'Cormorant Garamond', serif;
      --display: 'Fraunces', serif;
      --sans: 'Plus Jakarta Sans', sans-serif;
    }}

    * {{
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
    }}

    body {{
      background-color: var(--paper);
      color: var(--ink);
      font-family: var(--sans);
      font-size: 15px;
      line-height: 1.7;
      letter-spacing: 0.1px;
    }}

    /* Top Aesthetic Manifesto Bar */
    .top-manifesto {{
      background: var(--ink);
      color: var(--paper-warm);
      text-align: center;
      padding: 9px 16px;
      font-size: 0.76rem;
      letter-spacing: 1.8px;
      text-transform: uppercase;
      font-weight: 400;
    }}

    /* Boutique Editorial Header */
    header {{
      background: var(--paper);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 100;
      transition: background 0.3s ease;
    }}

    .header-inner {{
      max-width: 1380px;
      margin: 0 auto;
      padding: 20px 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }}

    .header-nav-left, .header-nav-right {{
      display: flex;
      align-items: center;
      gap: 28px;
    }}

    .nav-link {{
      color: var(--ink);
      text-decoration: none;
      font-size: 0.85rem;
      letter-spacing: 1.2px;
      text-transform: uppercase;
      font-weight: 500;
      position: relative;
      padding-bottom: 3px;
      transition: color 0.2s ease;
    }}

    .nav-link::after {{
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 0%;
      height: 1px;
      background: var(--gold-deep);
      transition: width 0.3s ease;
    }}

    .nav-link:hover::after {{
      width: 100%;
    }}

    .brand-mark {{
      text-align: center;
      text-decoration: none;
      color: var(--ink);
    }}

    .brand-title {{
      font-family: var(--display);
      font-size: 1.95rem;
      letter-spacing: -0.5px;
      font-weight: 500;
      line-height: 1;
    }}

    .brand-tag {{
      font-family: var(--serif);
      font-style: italic;
      font-size: 0.85rem;
      color: var(--gold-deep);
      letter-spacing: 0.5px;
    }}

    .btn-studio-wa {{
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: var(--ink);
      color: var(--paper);
      padding: 9px 18px;
      border-radius: 2px;
      font-size: 0.78rem;
      letter-spacing: 1.2px;
      text-transform: uppercase;
      text-decoration: none;
      font-weight: 500;
      transition: all 0.3s ease;
    }}

    .btn-studio-wa:hover {{
      background: var(--wa-olive);
      color: #fff;
    }}

    /* Editorial Hero Section */
    .hero-editorial {{
      max-width: 1380px;
      margin: 0 auto;
      padding: 72px 32px 56px;
      display: grid;
      grid-template-columns: 1.1fr 1fr;
      gap: 64px;
      align-items: center;
      border-bottom: 1px solid var(--border);
    }}

    .hero-eyebrow {{
      font-family: var(--serif);
      font-style: italic;
      font-size: 1.2rem;
      color: var(--gold-deep);
      margin-bottom: 14px;
    }}

    .hero-headline {{
      font-family: var(--display);
      font-size: clamp(2.4rem, 4.5vw, 4rem);
      line-height: 1.1;
      font-weight: 400;
      letter-spacing: -1px;
      margin-bottom: 24px;
    }}

    .hero-body {{
      font-size: 1.05rem;
      color: var(--ink-light);
      line-height: 1.8;
      max-width: 520px;
      margin-bottom: 36px;
    }}

    .hero-stats {{
      display: flex;
      gap: 40px;
      padding-top: 24px;
      border-top: 1px solid var(--border);
    }}

    .stat-item {{
      display: flex;
      flex-direction: column;
    }}

    .stat-num {{
      font-family: var(--display);
      font-size: 1.8rem;
      font-weight: 400;
      color: var(--ink);
    }}

    .stat-label {{
      font-size: 0.72rem;
      letter-spacing: 1.2px;
      text-transform: uppercase;
      color: var(--ink-muted);
    }}

    .hero-visual-frame {{
      position: relative;
    }}

    .hero-visual-frame::before {{
      content: '';
      position: absolute;
      top: -16px;
      right: -16px;
      bottom: 16px;
      left: 16px;
      border: 1px solid var(--border-dark);
      pointer-events: none;
      z-index: 1;
    }}

    .hero-image {{
      width: 100%;
      height: 520px;
      object-fit: cover;
      display: block;
      background: var(--paper-warm);
      position: relative;
      z-index: 2;
    }}

    .hero-caption {{
      margin-top: 24px;
      font-family: var(--serif);
      font-style: italic;
      font-size: 0.95rem;
      color: var(--ink-muted);
      display: flex;
      justify-content: space-between;
    }}

    /* The Sensory Chapter (Aesop-style Storytelling) */
    .chapter-section {{
      max-width: 1380px;
      margin: 0 auto;
      padding: 88px 32px;
    }}

    .chapter-header {{
      text-align: center;
      max-width: 720px;
      margin: 0 auto 72px;
    }}

    .chapter-num {{
      font-size: 0.75rem;
      letter-spacing: 2.5px;
      text-transform: uppercase;
      color: var(--gold-deep);
      margin-bottom: 10px;
      font-weight: 600;
    }}

    .chapter-title {{
      font-family: var(--display);
      font-size: 2.4rem;
      font-weight: 400;
      letter-spacing: -0.5px;
      line-height: 1.2;
      margin-bottom: 16px;
    }}

    .chapter-sub {{
      font-family: var(--serif);
      font-size: 1.15rem;
      font-style: italic;
      color: var(--ink-light);
    }}

    /* Journal Product Layout */
    .journal-entry {{
      display: grid;
      grid-template-columns: 1.1fr 1fr;
      gap: 72px;
      align-items: center;
      margin-bottom: 110px;
      padding-bottom: 96px;
      border-bottom: 1px solid var(--border);
    }}

    .journal-entry.reverse {{
      grid-template-columns: 1fr 1.1fr;
    }}

    .journal-entry.reverse .entry-visual {{
      order: 2;
    }}

    .journal-entry.reverse .entry-text {{
      order: 1;
    }}

    .entry-visual {{
      position: relative;
    }}

    .entry-img-wrap {{
      position: relative;
      background: var(--paper-warm);
      overflow: hidden;
      border-radius: 2px;
    }}

    .entry-img {{
      width: 100%;
      height: 480px;
      object-fit: cover;
      display: block;
      transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
    }}

    .entry-img-wrap:hover .entry-img {{
      transform: scale(1.03);
    }}

    .entry-badge {{
      position: absolute;
      top: 20px;
      left: 20px;
      background: rgba(249, 246, 240, 0.94);
      padding: 5px 12px;
      font-size: 0.72rem;
      letter-spacing: 1px;
      text-transform: uppercase;
      border: 1px solid var(--border);
      backdrop-filter: blur(8px);
    }}

    .entry-edition {{
      font-size: 0.74rem;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: var(--gold-deep);
      font-weight: 600;
      margin-bottom: 8px;
    }}

    .entry-title {{
      font-family: var(--display);
      font-size: 2.2rem;
      font-weight: 400;
      line-height: 1.15;
      margin-bottom: 8px;
    }}

    .entry-subtitle {{
      font-family: var(--serif);
      font-style: italic;
      font-size: 1.25rem;
      color: var(--ink-light);
      margin-bottom: 20px;
    }}

    .entry-narrative {{
      color: var(--ink-light);
      font-size: 0.98rem;
      line-height: 1.85;
      margin-bottom: 28px;
    }}

    /* Scent Note Architecture Table */
    .olfactory-pyramid {{
      background: var(--paper-card);
      border: 1px solid var(--border);
      padding: 20px 24px;
      margin-bottom: 28px;
      border-radius: 2px;
    }}

    .pyramid-heading {{
      font-size: 0.7rem;
      letter-spacing: 1.8px;
      text-transform: uppercase;
      color: var(--ink-muted);
      margin-bottom: 12px;
      font-weight: 600;
    }}

    .pyramid-row {{
      display: flex;
      justify-content: space-between;
      padding: 6px 0;
      font-size: 0.86rem;
      border-bottom: 1px dashed var(--border);
    }}

    .pyramid-row:last-child {{
      border-bottom: none;
    }}

    .pyramid-tier {{
      color: var(--ink-muted);
      font-family: var(--serif);
      font-style: italic;
    }}

    .pyramid-notes {{
      font-weight: 500;
      color: var(--ink);
    }}

    /* Specs & WhatsApp Action */
    .entry-footer {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 16px;
    }}

    .price-box {{
      display: flex;
      align-items: baseline;
      gap: 10px;
    }}

    .entry-price {{
      font-family: var(--display);
      font-size: 1.8rem;
      font-weight: 500;
      color: var(--ink);
    }}

    .entry-mrp {{
      font-size: 0.95rem;
      text-decoration: line-through;
      color: var(--ink-muted);
    }}

    .btn-inquire {{
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: var(--ink);
      color: var(--paper);
      padding: 13px 28px;
      border-radius: 2px;
      font-size: 0.82rem;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      font-weight: 500;
      text-decoration: none;
      transition: all 0.3s ease;
      cursor: pointer;
    }}

    .btn-inquire:hover {{
      background: var(--wa-olive);
      color: white;
    }}

    /* Reusable Vessel Craft Section */
    .vessel-craft-section {{
      background: var(--paper-warm);
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
      padding: 88px 32px;
    }}

    .vessel-inner {{
      max-width: 1200px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 48px;
    }}

    .vessel-pillar {{
      padding: 0 12px;
    }}

    .pillar-num {{
      font-family: var(--serif);
      font-style: italic;
      font-size: 1.6rem;
      color: var(--gold-deep);
      margin-bottom: 8px;
    }}

    .pillar-title {{
      font-family: var(--display);
      font-size: 1.25rem;
      margin-bottom: 12px;
      font-weight: 500;
    }}

    .pillar-desc {{
      font-size: 0.92rem;
      color: var(--ink-light);
      line-height: 1.75;
    }}

    /* Footer & Governance */
    footer {{
      background: var(--paper);
      padding: 64px 32px 96px;
      border-top: 1px solid var(--border);
    }}

    .footer-inner {{
      max-width: 1380px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: 1.5fr 1fr 1fr;
      gap: 64px;
    }}

    .footer-brand h4 {{
      font-family: var(--display);
      font-size: 1.4rem;
      margin-bottom: 10px;
    }}

    .footer-brand p {{
      font-size: 0.9rem;
      color: var(--ink-light);
      max-width: 360px;
      line-height: 1.7;
    }}

    .footer-col h5 {{
      font-size: 0.74rem;
      letter-spacing: 1.8px;
      text-transform: uppercase;
      color: var(--ink-muted);
      margin-bottom: 18px;
    }}

    .footer-col ul {{
      list-style: none;
    }}

    .footer-col li {{
      margin-bottom: 10px;
    }}

    .footer-col a {{
      color: var(--ink);
      text-decoration: none;
      font-size: 0.88rem;
      transition: color 0.2s ease;
    }}

    .footer-col a:hover {{
      color: var(--gold-deep);
    }}

    /* Mobile Sticky Bottom Bar */
    .mobile-bottom-dock {{
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: var(--paper-card);
      border-top: 1px solid var(--border);
      padding: 10px 20px;
      z-index: 999;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 -4px 16px rgba(0,0,0,0.04);
    }}

    @media (max-width: 1024px) {{
      .hero-editorial {{
        grid-template-columns: 1fr;
        gap: 40px;
        padding: 48px 24px;
      }}
      .journal-entry, .journal-entry.reverse {{
        grid-template-columns: 1fr;
        gap: 36px;
        margin-bottom: 64px;
        padding-bottom: 64px;
      }}
      .journal-entry.reverse .entry-visual {{
        order: 1;
      }}
      .journal-entry.reverse .entry-text {{
        order: 2;
      }}
      .vessel-inner {{
        grid-template-columns: 1fr;
        gap: 36px;
      }}
      .footer-inner {{
        grid-template-columns: 1fr;
        gap: 40px;
      }}
      .header-nav-left {{
        display: none;
      }}
      .mobile-bottom-dock {{
        display: flex;
      }}
    }}
  </style>
</head>
<body>

  <!-- Manifesto Top Bar -->
  <div class="top-manifesto">
    Handcrafted botanical soy candles & bespoke ceramic vessels — Poured in small batches in India
  </div>

  <!-- Editorial Boutique Navigation -->
  <header>
    <div class="header-inner">
      <nav class="header-nav-left">
        <a href="#editions" class="nav-link">Editions</a>
        <a href="#ceramics" class="nav-link">The Ceramic Vessel</a>
        <a href="#olfactory" class="nav-link">Scent Stories</a>
      </nav>

      <a href="#" class="brand-mark">
        <div class="brand-title">Flaura</div>
        <div class="brand-tag">Studio de Bougies Scented</div>
      </a>

      <div class="header-nav-right">
        <a href="https://wa.me/919999217589" target="_blank" class="btn-studio-wa">
          <span>WhatsApp Studio</span>
          <span>→</span>
        </a>
      </div>
    </div>
  </header>

  <!-- Hero Section (Editorial Layout) -->
  <section class="hero-editorial">
    <div class="hero-text">
      <div class="hero-eyebrow">An Ode to Quiet Living</div>
      <h1 class="hero-headline">Candles cast as sculptural vessels for the senses.</h1>
      <p class="hero-body">
        Flaura approaches candle-making as an intimate study of ceramic craft, natural botanical soy, and room-filling scent architecture. Designed to warm domestic sanctuaries and outlive their wax core.
      </p>

      <div class="hero-stats">
        <div class="stat-item">
          <span class="stat-num">70</span>
          <span class="stat-label">Artisan Creations</span>
        </div>
        <div class="stat-item">
          <span class="stat-num">09</span>
          <span class="stat-label">Taxonomy Disciplines</span>
        </div>
        <div class="stat-item">
          <span class="stat-num">100%</span>
          <span class="stat-label">Plant-Based Soy</span>
        </div>
      </div>
    </div>

    <div class="hero-visual-frame">
      <img src="{editorial_items[0]['img']}" class="hero-image" alt="Flaura Bubble Ceramic Tray">
      <div class="hero-caption">
        <span>Figure 01: Bubble Ceramic Tray in Matte Ecru</span>
        <span>Verified Dimension: 14 × 14 × 2 cm</span>
      </div>
    </div>
  </section>

  <!-- The Sensory Chapter -->
  <section class="chapter-section" id="editions">
    <div class="chapter-header">
      <div class="chapter-num">The Permanent Catalogue</div>
      <h2 class="chapter-title">Four Studies in Form & Scent</h2>
      <p class="chapter-sub">Curated objects pairing tactile stoneware vessels with bespoke fragrance profiles.</p>
    </div>
"""

for idx, item in enumerate(editorial_items):
    is_reverse = "reverse" if idx % 2 == 1 else ""
    html_content += f"""
    <!-- Journal Entry {idx+1} -->
    <article class="journal-entry {is_reverse}">
      <div class="entry-visual">
        <div class="entry-img-wrap">
          <img src="{item['img']}" class="entry-img" alt="{item['subtitle']}">
          <div class="entry-badge">{item['category']}</div>
        </div>
      </div>

      <div class="entry-text">
        <div class="entry-edition">{item['edition']}</div>
        <h3 class="entry-title">{item['title']}</h3>
        <div class="entry-subtitle">{item['subtitle']}</div>
        <p class="entry-narrative">{item['narrative']}</p>

        <!-- Scent Pyramid -->
        <div class="olfactory-pyramid">
          <div class="pyramid-heading">Olfactory Notes & Structure</div>
          <div class="pyramid-row">
            <span class="pyramid-tier">Head Notes:</span>
            <span class="pyramid-notes">{item['scent_profile']['head']}</span>
          </div>
          <div class="pyramid-row">
            <span class="pyramid-tier">Heart Notes:</span>
            <span class="pyramid-notes">{item['scent_profile']['heart']}</span>
          </div>
          <div class="pyramid-row">
            <span class="pyramid-tier">Base Notes:</span>
            <span class="pyramid-notes">{item['scent_profile']['base']}</span>
          </div>
        </div>

        <div style="font-size: 0.82rem; color: var(--ink-muted); margin-bottom: 20px;">
          <strong>Vessel Specification:</strong> {item['vessel_material']} • Burn time: {item['burn_time']}
        </div>

        <!-- Action / Price -->
        <div class="entry-footer">
          <div class="price-box">
            <span class="entry-price">{item['price']}</span>
            <span class="entry-mrp">{item['mrp']}</span>
          </div>
          <a href="https://wa.me/919999217589?text=Hello%20Flaura!%20I%20am%20interested%20in%20ordering%20the%20{item['subtitle'].replace(' ', '%20')}%20({item['price']}).%20Please%20share%20details." target="_blank" class="btn-inquire">
            <span>Inquire on WhatsApp</span>
            <span>→</span>
          </a>
        </div>
      </div>
    </article>
"""

html_content += f"""
  </section>

  <!-- The Vessel Purpose Philosophy -->
  <section class="vessel-craft-section" id="ceramics">
    <div class="vessel-inner">
      <div class="vessel-pillar">
        <div class="pillar-num">I.</div>
        <h3 class="pillar-title">Botanical Soy Purity</h3>
        <p class="pillar-desc">
          Formulated with clean-burning, non-toxic plant wax without paraffin diluents. Melts at a low temperature to gently disperse complex fragrance compounds without harsh soot.
        </p>
      </div>

      <div class="vessel-pillar">
        <div class="pillar-num">II.</div>
        <h3 class="pillar-title">Stoneware Durability</h3>
        <p class="pillar-desc">
          Each vessel is kiln-fired with tactile unglazed textures or soft reactive glazes. Weighted and balanced to serve as enduring decor long after the candle reaches its final wick.
        </p>
      </div>

      <div class="vessel-pillar">
        <div class="pillar-num">III.</div>
        <h3 class="pillar-title">Direct Studio Dialogue</h3>
        <p class="pillar-desc">
          Release 1 connects you directly with founder Priya Chugh on WhatsApp. Every inquiry is verified by human touch, ensuring curated fragrance advice and pristine packaging.
        </p>
      </div>
    </div>
  </section>

  <!-- Editorial Footer -->
  <footer>
    <div class="footer-inner">
      <div class="footer-brand">
        <h4>Flaura Scented Candles</h4>
        <p>An artisan studio dedicated to intentional scent profiles, ceramic homeware, and curated gifting rituals in India.</p>
        <div style="margin-top: 16px; font-size: 0.85rem; color: var(--gold-deep);">
          WhatsApp: +91 99992 17589 • Instagram: @flaura_co
        </div>
      </div>

      <div class="footer-col">
        <h5>Disciplines</h5>
        <ul>
          <li><a href="#">The Ceramic Collection</a></li>
          <li><a href="#">Wax Sculptures</a></li>
          <li><a href="#">Fluted Jars</a></li>
          <li><a href="#">Handmade Bouquets</a></li>
          <li><a href="#">Festive Urlis</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h5>Studio Etiquette</h5>
        <ul>
          <li><a href="#">Made-to-Order Process</a></li>
          <li><a href="#">Vessel Care & Repurposing</a></li>
          <li><a href="#">Bespoke Gifting Inquiries</a></li>
          <li><a href="#">WhatsApp Assisted Checkout</a></li>
        </ul>
      </div>
    </div>
  </footer>

  <!-- Mobile Sticky Bottom Bar -->
  <div class="mobile-bottom-dock">
    <div>
      <div style="font-family: var(--display); font-size: 1.1rem;">Flaura Studio</div>
      <div style="font-size: 0.72rem; color: var(--gold-deep); font-style: italic;">Assisted Studio Orders</div>
    </div>
    <a href="https://wa.me/919999217589?text=Hello%20Flaura!%20I%20would%20like%20to%20inquire%20about%20your%20candle%20collection." target="_blank" class="btn-studio-wa" style="padding: 10px 18px;">
      <span>WhatsApp Us</span>
      <span>→</span>
    </a>
  </div>

</body>
</html>
"""

with open(output_path, 'w', encoding='utf-8') as f:
    f.write(html_content)

print("Boutique Editorial Experience generated at:", output_path)
print("File size:", os.path.getsize(output_path), "bytes")
