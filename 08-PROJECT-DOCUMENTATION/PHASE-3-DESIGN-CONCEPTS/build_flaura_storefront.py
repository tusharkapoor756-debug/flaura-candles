"""
FLAURA - COMPLETE PREMIUM STOREFRONT BUILDER WITH AUTHENTIC DISK IMAGES
Embeds all 70 verified active products and 9 categories with authentic images encoded directly into base64 data URIs.
Ensures zero broken images on double click (file://) or any browser.
Includes:
- Full Navigation & Multi-level Mega-menu
- 3-Slide Hero Carousel with authentic background photos
- 3-Pillar Studio Value Bar
- 9-Category Visual Discovery Grid with authentic category imagery
- 2 Signature Featured Collections (Ceramic Collection & Love Hamper)
- Full 70-Product Catalog Grid with category filter chips and sorting
- Editorial Studio Philosophy Storytelling
- Flaura Reels (Vertical 9:16 Video Discovery with authentic photos)
- Customer Stories & Verified Reviews
- Slide-over Sanctuary Bag with WhatsApp order payload generator
- Product Quick View Modal with verified dimensions & fragrance notes
- Mobile Drawer & Bottom Thumb Dock
- 4-Column Comprehensive Luxury Footer
"""

import os
import csv
import json
import base64
import mimetypes

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../.."))
CSV_PATH = os.path.join(BASE_DIR, "06-PRODUCT-DATABASE", "product-catalogue-migration-final.csv")
IMAGES_DIR = os.path.join(BASE_DIR, "02-PRODUCT-IMAGES")
LOGO_PATH = os.path.join(BASE_DIR, "01-BRAND-ASSETS", "Logo", "flaura_logo.png")
OUTPUT_HTML_1 = os.path.join(BASE_DIR, "08-PROJECT-DOCUMENTATION", "PHASE-3-DESIGN-CONCEPTS", "FLAURA-PREMIUM-STOREFRONT.html")
OUTPUT_HTML_2 = os.path.join(BASE_DIR, "frontend", "index.html")

def get_base64_image(file_path):
    if not file_path or not os.path.exists(file_path):
        return ""
    mime_type, _ = mimetypes.guess_type(file_path)
    if not mime_type:
        mime_type = "image/jpeg"
    with open(file_path, "rb") as f:
        data = base64.b64encode(f.read()).decode("utf-8")
    return f"data:{mime_type};base64,{data}"

def load_catalogue():
    products = []
    with open(CSV_PATH, mode="r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            if row.get("publication_status") == "LIVE_ACTIVE":
                primary_rel = row.get("primary_image_path", "").strip()
                primary_full = os.path.join(IMAGES_DIR, primary_rel) if primary_rel else ""
                has_primary = os.path.exists(primary_full) if primary_full else False
                
                gallery_rel_str = row.get("gallery_image_paths", "").strip()
                gallery_rels = [p.strip() for p in gallery_rel_str.split(";") if p.strip()] if gallery_rel_str else []
                
                try:
                    price_val = float(row.get("price", 0))
                except:
                    price_val = 0
                try:
                    orig_val = float(row.get("original_price", 0))
                except:
                    orig_val = 0
                
                products.append({
                    "id": row.get("product_id"),
                    "name": row.get("product_name"),
                    "slug": row.get("slug"),
                    "category": row.get("category"),
                    "collection": row.get("collection", ""),
                    "discount_tag": row.get("discount_tag", ""),
                    "price": price_val,
                    "original_price": orig_val,
                    "description": row.get("description", ""),
                    "weight_grams": row.get("weight_grams", ""),
                    "dimensions": row.get("dimensions", ""),
                    "fragrance_notes": row.get("fragrance_notes", ""),
                    "personalization": row.get("personalization_allowed", "NO"),
                    "primary_rel": primary_rel.replace("\\", "/"),
                    "has_primary": has_primary,
                    "gallery_rels": [p.replace("\\", "/") for p in gallery_rels]
                })
    return products

def build_storefront():
    products = load_catalogue()
    print(f"Loaded {len(products)} active products.")
    
    logo_data = get_base64_image(LOGO_PATH)
    
    # 9 VERIFIED CATEGORIES WITH AUTHENTIC VERIFIED DISK PATHS
    categories = [
        {"name": "Ceramic Candles", "count": 23, "tagline": "Handmade Artisan Pottery Vessels", "img": "Ceramic-Candles/bubble-tray_1.jpg"},
        {"name": "Jar Candles", "count": 13, "tagline": "Pure Soy In Elegant Amber & Frosted Glass", "img": "Jar-Candles/jar-deasy-candle_1.jpg"},
        {"name": "Wax Sculptures", "count": 12, "tagline": "Curated Figurines & Sculptural Botanical Art", "img": "Wax-Sculptures/bubble-candle_1.jpg"},
        {"name": "Bouquets", "count": 11, "tagline": "Hand-Poured Floral Arrangements That Never Fade", "img": "Bouquets/ceramic-bouquet_1.jpg"},
        {"name": "Cake Candles", "count": 3, "tagline": "Whimsical Dessert Confections In Botanical Wax", "img": "Other-Products/birthday-cake-candle_1.jpg"},
        {"name": "Urli Candles", "count": 3, "tagline": "Festive Heritage Floating Floral Bowls", "img": "Urli-Candles/fllower-urli_1.jpg"},
        {"name": "Tea Lights", "count": 2, "tagline": "Delicate Ambient Accents For Evening Glow", "img": "Tea-Lights/acrelic-t-light-candle_1.jpg"},
        {"name": "Wax Sachets", "count": 2, "tagline": "Wardrobe Botanical Fresheners & Aromatics", "img": "Other-Products/soy-wax-scented-sachets-gift-set_1.jpg"},
        {"name": "Pillar Candles", "count": 1, "tagline": "Monolithic Architectural Tabletop Columns", "img": "Other-Products/twisted-rope-pillar-candle_1.jpg"}
    ]
    
    cat_b64 = {}
    for cat in categories:
        fpath = os.path.join(IMAGES_DIR, cat["img"])
        b64 = get_base64_image(fpath)
        cat_b64[cat["name"]] = b64
        print(f"Category image: {cat['name']} -> {len(b64)} chars (exists: {os.path.exists(fpath)})")
        
    # PRELOAD BASE64 FOR ALL 70 PRODUCTS SO ZERO IMAGES EVER BREAK
    prod_b64 = {}
    gallery_b64 = {}
    for p in products:
        fpath = os.path.join(IMAGES_DIR, p["primary_rel"])
        if os.path.exists(fpath):
            primary_data = get_base64_image(fpath)
            prod_b64[p["id"]] = primary_data
        else:
            primary_data = cat_b64.get(p["category"], "")
            prod_b64[p["id"]] = primary_data
            
        # Collect all authentic gallery images
        all_imgs = [primary_data] if primary_data else []
        for g_rel in p.get("gallery_rels", []):
            g_path = os.path.join(IMAGES_DIR, g_rel)
            if os.path.exists(g_path):
                g_data = get_base64_image(g_path)
                if g_data and g_data not in all_imgs:
                    all_imgs.append(g_data)
        gallery_b64[p["id"]] = all_imgs
            
    print(f"Preloaded base64 primary images for {len(prod_b64)} products.")
    print(f"Preloaded gallery image arrays for {len(gallery_b64)} products.")

    products_json = json.dumps(products)
    prod_b64_json = json.dumps(prod_b64)
    cat_b64_json = json.dumps(cat_b64)
    gallery_b64_json = json.dumps(gallery_b64)
    
    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
  <title>Flaura Scented Candles | Handcrafted Luxury Botanical Wax Sanctuary</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Corinthia:wght@400;700&family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,600;0,9..144,700;1,9..144,300;1,9..144,400&family=Jost:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  
  <style>
    /* ==========================================================================
       FLAURA GLOBAL DESIGN SYSTEM — CENTRALISED DESIGN TOKENS
       ========================================================================== */
    :root {{
      /* Palette */
      --ink: #241a12;
      --ink-soft: #574636;
      --cream: #f6efe4;
      --paper: #fbf8f2;
      --wax: #fffcf7;
      --gold: #c7a45b;
      --gold-dark: #a8843c;
      --mocha: #a2825c;
      --marigold: #e2952b;
      --border-light: rgba(87, 70, 54, 0.12);
      --border-subtle: rgba(199, 164, 91, 0.25);
      --border-card: rgba(87, 70, 54, 0.08);

      /* Typography Stacks */
      --font-display: 'Fraunces', Georgia, serif;
      --font-body: 'Jost', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-script: 'Corinthia', cursive;

      /* Typography Scale */
      --text-xs: 0.75rem;     /* 12px */
      --text-sm: 0.8125rem;   /* 13px */
      --text-base: 0.9375rem; /* 15px */
      --text-md: 1.0625rem;   /* 17px */
      --text-lg: 1.25rem;     /* 20px */
      --text-xl: 1.5rem;      /* 24px */
      --text-2xl: 1.75rem;    /* 28px */
      --text-3xl: 2.25rem;    /* 36px */
      --text-4xl: 2.75rem;    /* 44px */
      --text-hero: 3.25rem;   /* 52px */

      /* Line Heights */
      --leading-tight: 1.15;
      --leading-snug: 1.3;
      --leading-normal: 1.6;
      --leading-relaxed: 1.75;

      /* Letter Spacing */
      --tracking-tight: -0.015em;
      --tracking-normal: 0;
      --tracking-wide: 0.04em;
      --tracking-wider: 0.08em;
      --tracking-widest: 0.14em;

      /* Spacing Scale (Desktop Default) */
      --gutter: 48px;
      --section-spacing: 110px;
      --content-max-width: 1320px;
      --grid-gap: 28px;

      /* Radius */
      --radius-sm: 4px;
      --radius-md: 8px;
      --radius-lg: 14px;
      --radius-pill: 9999px;

      /* Shadows */
      --shadow-sm: 0 2px 8px rgba(36, 26, 18, 0.04);
      --shadow-md: 0 8px 24px rgba(36, 26, 18, 0.07);
      --shadow-lg: 0 16px 40px rgba(36, 26, 18, 0.11);

      /* Motion */
      --transition-smooth: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
      --transition-hover: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease;
    }}

    /* Mobile Token Overrides */
    @media (max-width: 768px) {{
      :root {{
        --gutter: 20px;
        --section-spacing: 72px;
        --text-hero: 2.125rem; /* 34px */
        --text-3xl: 1.75rem;   /* 28px */
        --text-2xl: 1.375rem;  /* 22px */
        --grid-gap: 16px;
      }}
    }}

    /* Reset & Base */
    *, *::before, *::after {{
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }}

    html {{
      scroll-behavior: smooth;
      background-color: var(--wax);
      color: var(--ink);
      font-family: var(--font-body);
      font-size: 15px;
      line-height: var(--leading-normal);
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }}

    body {{
      overflow-x: hidden;
      width: 100%;
      min-height: 100vh;
      background: var(--wax);
      color: var(--ink);
    }}

    a {{
      color: inherit;
      text-decoration: none;
      transition: var(--transition-smooth);
    }}

    button {{
      font-family: var(--font-body);
      cursor: pointer;
      border: none;
      background: none;
      transition: var(--transition-smooth);
    }}

    img {{
      max-width: 100%;
      height: auto;
      display: block;
    }}

    .container {{
      width: 100%;
      max-width: var(--content-max-width);
      margin: 0 auto;
      padding: 0 var(--gutter);
    }}

    /* Reduced Motion */
    @media (prefers-reduced-motion: reduce) {{
      *, *::before, *::after {{
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }}
    }}

    /* ==========================================================================
       SECTION A: ANNOUNCEMENT UTILITY BAR
       ========================================================================== */
    .announcement-bar {{
      background: var(--ink);
      color: var(--wax);
      font-size: var(--text-xs);
      font-weight: 500;
      letter-spacing: var(--tracking-wider);
      text-transform: uppercase;
      padding: 10px 0;
      border-bottom: 1px solid rgba(255, 252, 247, 0.08);
      position: relative;
      z-index: 100;
    }}

    .announcement-content {{
      display: flex;
      justify-content: space-between;
      align-items: center;
    }}

    .announcement-text {{
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 0 auto;
      text-align: center;
    }}

    .announcement-pill {{
      background: var(--gold);
      color: var(--ink);
      font-size: 10px;
      padding: 3px 9px;
      border-radius: var(--radius-pill);
      font-weight: 700;
      letter-spacing: var(--tracking-wider);
      flex-shrink: 0;
    }}

    .announcement-contact {{
      display: flex;
      align-items: center;
      gap: 16px;
      font-size: 11px;
    }}

    .announcement-contact a {{
      color: var(--cream);
      display: flex;
      align-items: center;
      gap: 6px;
      letter-spacing: var(--tracking-wide);
    }}

    .announcement-contact a:hover {{
      color: var(--gold);
    }}

    @media (max-width: 900px) {{
      .announcement-contact {{
        display: none;
      }}
      .announcement-bar {{
        padding: 8px 0;
        font-size: 10.5px;
        line-height: 1.35;
      }}
      .announcement-text {{
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px;
      }}
    }}

    /* ==========================================================================
       SECTION B: PRIMARY HEADER & NAVIGATION (REFINED LOCKUP & ALIGNMENT)
       ========================================================================== */
    .header {{
      background: rgba(255, 252, 247, 0.97);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      position: sticky;
      top: 0;
      z-index: 99;
      border-bottom: 1px solid var(--border-light);
      transition: var(--transition-smooth);
    }}

    .header-inner {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 84px;
      gap: 24px;
      position: relative;
    }}

    /* Mobile hamburger button */
    .nav-toggle-btn {{
      display: none;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 5px;
      width: 40px;
      height: 40px;
      background: transparent;
      padding: 6px;
      cursor: pointer;
      border-radius: var(--radius-sm);
      transition: var(--transition-smooth);
    }}

    .nav-toggle-btn:hover {{
      background: rgba(87, 70, 54, 0.06);
    }}

    .nav-toggle-btn span {{
      display: block;
      width: 20px;
      height: 2px;
      background: var(--ink);
      border-radius: 2px;
      transition: var(--transition-smooth);
    }}

    /* Refined Logo Lockup: Proportions, Spacing & Vertical Alignment */
    .brand-logo-wrap {{
      display: inline-flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      flex-shrink: 0;
      padding: 4px 0;
    }}

    .brand-logo-img {{
      height: 44px;
      width: 44px;
      object-fit: contain;
      border-radius: 50%;
      display: block;
      flex-shrink: 0;
      filter: drop-shadow(0 1px 3px rgba(36, 26, 18, 0.08));
    }}

    .brand-logo-text {{
      display: flex;
      flex-direction: column;
      justify-content: center;
      line-height: 1;
    }}

    .brand-title {{
      font-family: var(--font-display);
      font-size: 22px;
      font-weight: 600;
      letter-spacing: 0.16em;
      color: var(--ink);
      line-height: 1.1;
      text-transform: uppercase;
    }}

    .brand-subtitle {{
      font-family: var(--font-body);
      font-size: 8.5px;
      letter-spacing: 0.32em;
      text-transform: uppercase;
      color: var(--mocha);
      font-weight: 500;
      margin-top: 4px;
      line-height: 1;
    }}

    /* Desktop Navigation Links */
    .desktop-nav {{
      display: flex;
      align-items: center;
      gap: 28px;
      height: 100%;
      margin: 0 auto 0 24px;
    }}

    @media (max-width: 1240px) and (min-width: 992px) {{
      .desktop-nav {{
        gap: 16px;
        margin: 0 auto 0 14px;
      }}
      .brand-title {{
        font-size: 19px;
      }}
      .brand-subtitle {{
        font-size: 8px;
      }}
      .header-order-cta {{
        padding: 9px 12px;
        font-size: 11px;
      }}
    }}

    .nav-item {{
      position: relative;
      height: 100%;
      display: flex;
      align-items: center;
    }}

    .nav-item.nav-item-has-mega {{
      position: static;
    }}

    .nav-link {{
      font-size: var(--text-sm);
      font-weight: 500;
      letter-spacing: var(--tracking-wider);
      text-transform: uppercase;
      color: var(--ink);
      padding: 10px 0;
      display: flex;
      align-items: center;
      gap: 6px;
      position: relative;
    }}

    .nav-link::after {{
      content: '';
      position: absolute;
      bottom: 22px;
      left: 0;
      width: 0%;
      height: 2px;
      background: var(--gold);
      transition: var(--transition-smooth);
    }}

    .nav-item:hover .nav-link::after,
    .nav-item.active .nav-link::after {{
      width: 100%;
    }}

    .nav-badge {{
      font-size: 9px;
      background: var(--gold);
      color: var(--ink);
      padding: 2px 6px;
      border-radius: var(--radius-pill);
      font-weight: 700;
    }}

    /* Mega Menu Dropdown (Smart Header-Aligned Positioning) */
    .mega-menu {{
      position: absolute;
      top: calc(100% - 4px);
      left: 0;
      width: 100%;
      max-width: 100%;
      background: var(--paper);
      border: 1px solid var(--border-light);
      box-shadow: 0 20px 48px rgba(36, 26, 18, 0.16), 0 4px 12px rgba(36, 26, 18, 0.08);
      border-radius: var(--radius-md);
      padding: 30px 34px 34px;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transform: translateY(10px);
      transition: opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1),
                  transform 0.22s cubic-bezier(0.16, 1, 0.3, 1),
                  visibility 0.22s;
      z-index: 1000;
      box-sizing: border-box;
    }}

    /* Invisible hover bridge to prevent flickering when moving cursor into menu */
    .mega-menu::before {{
      content: '';
      position: absolute;
      top: -14px;
      left: 0;
      right: 0;
      height: 14px;
    }}

    .nav-item:hover .mega-menu,
    .nav-item:focus-within .mega-menu,
    .mega-menu:hover {{
      opacity: 1;
      visibility: visible;
      pointer-events: auto;
      transform: translateY(0);
    }}

    .mega-grid {{
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr)) 250px;
      gap: 28px;
      align-items: start;
    }}

    .mega-col-title {{
      font-family: var(--font-display);
      font-size: 13.5px;
      font-weight: 600;
      color: var(--ink);
      margin-bottom: 14px;
      border-bottom: 1px solid var(--border-subtle);
      padding-bottom: 7px;
      letter-spacing: var(--tracking-wide);
    }}

    .mega-link-list {{
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 11px;
    }}

    .mega-link-list a {{
      font-size: 13px;
      color: var(--ink-soft);
      display: flex;
      justify-content: space-between;
      align-items: center;
      transition: var(--transition-smooth);
    }}

    .mega-link-list a:hover {{
      color: var(--gold-dark);
      transform: translateX(4px);
    }}

    .mega-item-count {{
      font-size: 10.5px;
      font-weight: 600;
      color: var(--mocha);
      padding: 1px 6px;
      border-radius: 10px;
      background: rgba(36, 26, 18, 0.05);
    }}

    .mega-featured-card {{
      background: var(--cream);
      border-radius: var(--radius-sm);
      overflow: hidden;
      border: 1px solid var(--border-card);
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: 0 4px 14px rgba(36, 26, 18, 0.05);
    }}

    .mega-featured-card img {{
      width: 100%;
      height: 130px;
      object-fit: cover;
      border-radius: var(--radius-sm);
    }}

    .mega-card-title {{
      font-family: var(--font-display);
      font-size: 13px;
      font-weight: 600;
      color: var(--ink);
      line-height: 1.25;
    }}

    .mega-card-text {{
      font-size: 11px;
      color: var(--ink-soft);
      line-height: var(--leading-snug);
    }}

    /* Header Actions */
    .header-actions {{
      display: flex;
      align-items: center;
      gap: 14px;
      flex-shrink: 0;
    }}

    .action-btn {{
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: var(--text-sm);
      font-weight: 500;
      color: var(--ink);
      padding: 8px 14px;
      border-radius: var(--radius-sm);
      position: relative;
    }}

    .action-btn:hover {{
      background: rgba(199, 164, 91, 0.12);
      color: var(--gold-dark);
    }}

    .cart-pill {{
      background: var(--ink);
      color: var(--wax);
      font-size: 11px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: var(--radius-pill);
      min-width: 20px;
      text-align: center;
    }}

    .header-order-cta {{
      background: var(--gold);
      color: var(--ink);
      font-weight: 600;
      padding: 10px 18px;
      border-radius: var(--radius-sm);
      font-size: var(--text-xs);
      letter-spacing: var(--tracking-wider);
      text-transform: uppercase;
      box-shadow: 0 2px 8px rgba(199, 164, 91, 0.32);
      display: flex;
      align-items: center;
      gap: 6px;
    }}

    .header-order-cta:hover {{
      background: var(--gold-dark);
      color: var(--wax);
      transform: translateY(-1px);
    }}

    /* Mobile & Tablet Header Refinement (Drawer at <=991px, Desktop Navigation at >=992px) */
    @media (max-width: 991px) {{
      .header-inner {{
        height: 72px;
      }}
      .desktop-nav {{
        display: none;
      }}
      .nav-toggle-btn {{
        display: flex;
      }}
      .header-order-cta {{
        display: none;
      }}
      .brand-title {{
        font-size: 19px;
      }}
      .brand-subtitle {{
        font-size: 7.5px;
        letter-spacing: 0.28em;
      }}
      .brand-logo-img {{
        height: 38px;
        width: 38px;
      }}
    }}

    @media (max-width: 480px) {{
      .header-inner {{
        height: 66px;
        padding: 0 4px;
      }}
      .brand-logo-wrap {{
        gap: 9px;
      }}
      .brand-title {{
        font-size: 17px;
        letter-spacing: 0.14em;
      }}
      .brand-subtitle {{
        font-size: 7px;
        letter-spacing: 0.24em;
      }}
      .brand-logo-img {{
        height: 34px;
        width: 34px;
      }}
      .action-btn {{
        padding: 6px 8px;
        font-size: 12px;
      }}
    }}

    /* ==========================================================================
       SECTION C: HERO SLIDER (REFINED TYPOGRAPHY & MEASURE)
       ========================================================================== */
    .hero-slider-wrap {{
      position: relative;
      width: 100%;
      height: 640px;
      overflow: hidden;
      background: var(--ink);
    }}

    @media (max-width: 768px) {{
      .hero-slider-wrap {{
        height: 560px;
      }}
    }}

    .slider-track {{
      display: flex;
      width: 300%;
      height: 100%;
      transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
    }}

    .hero-slide {{
      width: 33.333333%;
      height: 100%;
      position: relative;
      display: flex;
      align-items: center;
      background-size: cover;
      background-position: center;
      color: var(--wax);
    }}

    /* Enhanced contrast gradient overlay */
    .hero-slide::after {{
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(
        90deg,
        rgba(36, 26, 18, 0.90) 0%,
        rgba(36, 26, 18, 0.72) 42%,
        rgba(36, 26, 18, 0.38) 72%,
        rgba(36, 26, 18, 0.20) 100%
      );
      z-index: 1;
    }}

    @media (max-width: 768px) {{
      .hero-slide::after {{
        background: linear-gradient(
          180deg,
          rgba(36, 26, 18, 0.88) 0%,
          rgba(36, 26, 18, 0.74) 60%,
          rgba(36, 26, 18, 0.65) 100%
        );
      }}
    }}

    .hero-slide-content {{
      position: relative;
      z-index: 2;
      max-width: 680px;
      padding: 0 var(--gutter);
    }}

    /* Refined Eyebrow: Restrained script flourish */
    .hero-eyebrow {{
      font-family: var(--font-script);
      font-size: 32px;
      color: var(--gold);
      line-height: 1.1;
      margin-bottom: 6px;
      letter-spacing: 0.02em;
    }}

    /* Refined Primary Headline: Fraunces with seamless italic continuation */
    .hero-headline {{
      font-family: var(--font-display);
      font-size: 46px;
      font-weight: 300;
      line-height: 1.18;
      color: var(--wax);
      margin-bottom: 18px;
      letter-spacing: -0.015em;
    }}

    .hero-headline strong {{
      font-weight: 400;
      font-style: italic;
      color: var(--cream);
      display: inline;
    }}

    @media (max-width: 1024px) {{
      .hero-headline {{
        font-size: 38px;
        line-height: 1.2;
      }}
      .hero-eyebrow {{
        font-size: 28px;
      }}
    }}

    @media (max-width: 768px) {{
      .hero-slide-content {{
        max-width: 100%;
        padding: 0 20px;
      }}
      .hero-headline {{
        font-size: 30px;
        line-height: 1.22;
        margin-bottom: 14px;
      }}
      .hero-eyebrow {{
        font-size: 26px;
        margin-bottom: 4px;
      }}
    }}

    @media (max-width: 360px) {{
      .hero-headline {{
        font-size: 26px;
      }}
    }}

    /* Refined Description: Readable line length and clean Jost sans-serif */
    .hero-description {{
      font-family: var(--font-body);
      font-size: var(--text-base);
      line-height: var(--leading-relaxed);
      color: var(--cream);
      margin-bottom: 28px;
      max-width: 500px;
      font-weight: 300;
      opacity: 0.94;
    }}

    @media (max-width: 768px) {{
      .hero-description {{
        font-size: 13.5px;
        line-height: 1.55;
        margin-bottom: 22px;
        max-width: 100%;
      }}
    }}


    /* Buttons Base & Global Utility */
    .btn-gold {{
      background: var(--gold);
      color: var(--ink);
      font-family: var(--font-body);
      font-weight: 600;
      padding: 13px 28px;
      border-radius: var(--radius-sm);
      letter-spacing: var(--tracking-wider);
      text-transform: uppercase;
      font-size: var(--text-xs);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: 0 4px 16px rgba(199, 164, 91, 0.36);
      border: 1px solid var(--gold);
      cursor: pointer;
      transition: var(--transition-smooth);
      text-decoration: none;
    }}

    .btn-gold:hover {{
      background: var(--wax);
      color: var(--ink);
      border-color: var(--gold);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(199, 164, 91, 0.45);
    }}

    .btn-outline-wax {{
      border: 1px solid var(--cream);
      color: var(--cream);
      font-family: var(--font-body);
      font-weight: 500;
      padding: 12px 26px;
      border-radius: var(--radius-sm);
      letter-spacing: var(--tracking-wider);
      text-transform: uppercase;
      font-size: var(--text-xs);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      background: transparent;
      transition: var(--transition-smooth);
      text-decoration: none;
    }}

    .btn-outline-wax:hover {{
      background: rgba(255, 252, 247, 0.16);
      border-color: var(--gold);
      color: var(--gold);
      transform: translateY(-2px);
    }}

        .hero-btn-row {{
      display: flex;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
    }}

    @media (max-width: 480px) {{
      .hero-btn-row {{
        flex-direction: column;
        align-items: stretch;
        gap: 10px;
      }}
      .hero-btn-row .btn-gold,
      .hero-btn-row .btn-outline-wax {{
        width: 100%;
        text-align: center;
      }}
    }}

    /* Buttons Base & Global Utility */
    .btn-gold {{
      background: var(--gold);
      color: var(--ink);
      font-family: var(--font-body);
      font-weight: 600;
      padding: 13px 28px;
      border-radius: var(--radius-sm);
      letter-spacing: var(--tracking-wider);
      text-transform: uppercase;
      font-size: var(--text-xs);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      box-shadow: 0 4px 16px rgba(199, 164, 91, 0.36);
      border: 1px solid var(--gold);
      cursor: pointer;
      transition: var(--transition-smooth);
      text-decoration: none;
    }}

    .btn-gold:hover {{
      background: var(--wax);
      color: var(--ink);
      border-color: var(--gold);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(199, 164, 91, 0.45);
    }}

    .btn-outline-wax {{
      border: 1px solid var(--cream);
      color: var(--cream);
      font-family: var(--font-body);
      font-weight: 500;
      padding: 12px 26px;
      border-radius: var(--radius-sm);
      letter-spacing: var(--tracking-wider);
      text-transform: uppercase;
      font-size: var(--text-xs);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      background: transparent;
      transition: var(--transition-smooth);
      text-decoration: none;
    }}

    .btn-outline-wax:hover {{
      background: rgba(255, 252, 247, 0.16);
      border-color: var(--gold);
      color: var(--gold);
      transform: translateY(-2px);
    }}

        .hero-btn-row {{
        gap: 10px;
      }}
      .btn-gold, .btn-outline-wax {{
        padding: 11px 20px;
        font-size: 11px;
      }}
    }}

    /* Slider Controls */
    .slider-nav-arrows {{
      position: absolute;
      bottom: 36px;
      right: var(--gutter);
      z-index: 10;
      display: flex;
      align-items: center;
      gap: 12px;
    }}

    .arrow-btn {{
      width: 42px;
      height: 42px;
      border-radius: var(--radius-pill);
      border: 1px solid rgba(255, 252, 247, 0.3);
      color: var(--wax);
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(36, 26, 18, 0.4);
      backdrop-filter: blur(4px);
    }}

    .arrow-btn:hover {{
      background: var(--gold);
      border-color: var(--gold);
      color: var(--ink);
    }}

    .slider-dots {{
      position: absolute;
      bottom: 40px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 10;
      display: flex;
      gap: 10px;
    }}

    .dot {{
      width: 32px;
      height: 3px;
      background: rgba(255, 252, 247, 0.35);
      border-radius: 2px;
      cursor: pointer;
      transition: var(--transition-smooth);
    }}

    .dot.active {{
      background: var(--gold);
      width: 48px;
    }}

    /* ==========================================================================
       SECTION D: 3-PILLAR STUDIO VALUE PROPOSITION
       ========================================================================== */
    .value-props {{
      background: var(--paper);
      border-bottom: 1px solid var(--border-light);
      padding: 34px 0;
    }}

    .props-grid {{
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: var(--grid-gap);
    }}

    @media (max-width: 820px) {{
      .props-grid {{
        grid-template-columns: 1fr;
        gap: 18px;
      }}
    }}

    .prop-item {{
      display: flex;
      align-items: flex-start;
      gap: 16px;
      padding: 8px 12px;
    }}

    .prop-icon {{
      width: 42px;
      height: 42px;
      border-radius: var(--radius-pill);
      background: var(--cream);
      border: 1px solid var(--border-subtle);
      color: var(--gold-dark);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 19px;
      flex-shrink: 0;
    }}

    .prop-title {{
      font-family: var(--font-display);
      font-size: var(--text-base);
      font-weight: 600;
      color: var(--ink);
      margin-bottom: 4px;
    }}

    .prop-desc {{
      font-family: var(--font-body);
      font-size: var(--text-sm);
      color: var(--ink-soft);
      line-height: var(--leading-normal);
    }}

    /* ==========================================================================
       SHARED SECTION HEADERS
       ========================================================================== */
    .section-spacing {{
      padding: var(--section-spacing) 0;
    }}

    .section-header {{
      text-align: center;
      max-width: 660px;
      margin: 0 auto 48px auto;
    }}

    .section-kicker {{
      font-family: var(--font-script);
      font-size: 32px;
      color: var(--gold);
      line-height: 1;
      display: block;
      margin-bottom: 4px;
    }}

    .section-title {{
      font-family: var(--font-display);
      font-size: var(--text-3xl);
      font-weight: 400;
      color: var(--ink);
      letter-spacing: var(--tracking-tight);
      line-height: var(--leading-snug);
      text-transform: capitalize;
    }}

    .section-title strong {{
      font-weight: 600;
      color: var(--ink);
    }}

    .section-subtitle {{
      font-family: var(--font-body);
      font-size: var(--text-sm);
      color: var(--mocha);
      margin-top: 10px;
      line-height: var(--leading-normal);
      max-width: 580px;
      margin-left: auto;
      margin-right: auto;
    }}

    /* ==========================================================================
       SECTION E: CATEGORY DISCOVERY
       ========================================================================== */
    .categories-carousel-wrap {{
      position: relative;
      width: 100%;
    }}

    /* Desktop Asymmetric Editorial Grid */
    @media (min-width: 769px) {{
      .category-grid {{
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: var(--grid-gap);
      }}
      .category-card {{
        position: relative;
        height: 420px;
        border-radius: var(--radius-md);
        overflow: hidden;
        box-shadow: var(--shadow-sm);
        border: 1px solid var(--border-card);
        cursor: pointer;
        display: block;
        background: var(--ink);
        transition: var(--transition-hover);
      }}
      .category-card:hover {{
        transform: translateY(-4px);
        box-shadow: var(--shadow-md);
      }}
      .category-card:nth-child(1),
      .category-card:nth-child(5),
      .category-card:nth-child(9) {{
        height: 445px;
      }}
      .carousel-meta-row {{
        display: none;
      }}
    }}

    .category-card-img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 25%;
      transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
      opacity: 0.92;
    }}

    .category-card:hover .category-card-img {{
      transform: scale(1.05);
      opacity: 0.98;
    }}

    .category-overlay {{
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(36, 26, 18, 0) 0%, rgba(36, 26, 18, 0.04) 45%, rgba(36, 26, 18, 0.55) 75%, rgba(36, 26, 18, 0.88) 100%);
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 30px 24px;
      color: var(--wax);
      z-index: 2;
      transition: var(--transition-smooth);
    }}

    .category-card-name {{
      font-family: var(--font-display);
      font-size: var(--text-xl);
      font-weight: 500;
      line-height: var(--leading-tight);
      color: var(--wax);
      margin-bottom: 6px;
      letter-spacing: var(--tracking-tight);
    }}

    .category-card-tagline {{
      font-family: var(--font-body);
      font-size: var(--text-xs);
      color: var(--cream);
      opacity: 0.9;
      line-height: var(--leading-snug);
      font-weight: 300;
      max-width: 92%;
    }}

    .category-explore-link {{
      margin-top: 12px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      font-weight: 600;
      color: var(--gold);
      letter-spacing: var(--tracking-wider);
      text-transform: uppercase;
      transition: transform 0.3s ease, color 0.3s ease;
    }}

    .category-card:hover .category-explore-link {{
      color: var(--wax);
      transform: translateX(4px);
    }}

    /* Mobile Horizontal Carousel */
    @media (max-width: 768px) {{
      #categories .container {{
        padding-left: 0;
        padding-right: 0;
        overflow: hidden;
      }}
      #categories .section-header {{
        padding-left: var(--gutter);
        padding-right: var(--gutter);
        margin-bottom: 28px;
      }}
      .category-grid {{
        display: flex;
        overflow-x: auto;
        overflow-y: hidden;
        scroll-snap-type: x mandatory;
        -webkit-overflow-scrolling: touch;
        gap: 16px;
        padding: 4px var(--gutter) 24px var(--gutter);
        scrollbar-width: none;
      }}
      .category-grid::-webkit-scrollbar {{
        display: none;
      }}
      .category-card {{
        flex: 0 0 82%;
        width: 82%;
        max-width: 320px;
        height: 440px;
        scroll-snap-align: start;
        border-radius: var(--radius-md);
        overflow: hidden;
        position: relative;
        background: var(--ink);
        box-shadow: 0 10px 28px rgba(36, 26, 18, 0.12);
        border: 1px solid var(--border-card);
        touch-action: pan-x pan-y;
        user-select: none;
      }}
      .category-overlay {{
        padding: 22px 18px;
      }}
      .category-card-name {{
        font-size: var(--text-lg);
      }}
      .carousel-meta-row {{
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 var(--gutter);
        margin-top: 4px;
      }}
      .carousel-hint {{
        font-size: 11px;
        color: var(--mocha);
        letter-spacing: var(--tracking-wider);
        text-transform: uppercase;
      }}
      .carousel-counter {{
        font-size: 11px;
        color: var(--ink);
        font-weight: 700;
        letter-spacing: var(--tracking-wide);
      }}
    }}

    /* ==========================================================================
       SECTION F: SIGNATURE FEATURED COLLECTIONS
       ========================================================================== */
    .collections-section {{
      background: var(--paper);
      border-top: 1px solid var(--border-light);
      border-bottom: 1px solid var(--border-light);
    }}

    .collection-banner-wrap {{
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 40px;
      align-items: center;
      background: var(--wax);
      border: 1px solid var(--border-card);
      border-radius: var(--radius-lg);
      padding: 44px 48px;
      margin-bottom: 36px;
      box-shadow: var(--shadow-sm);
    }}

    .collection-banner-wrap:last-child {{
      margin-bottom: 0;
    }}

    .collection-banner-wrap.collection-banner-reverse {{
      grid-template-columns: 0.9fr 1.1fr;
    }}

    @media (max-width: 900px) {{
      .collection-banner-wrap,
      .collection-banner-wrap.collection-banner-reverse {{
        grid-template-columns: 1fr !important;
        padding: 20px;
        gap: 20px;
      }}
      .collection-media {{
        height: 260px;
      }}
      /* Ensure image is always on TOP on mobile, matching Card 1 */
      .collection-banner-wrap .collection-media {{
        order: 1;
      }}
      .collection-banner-wrap .collection-info {{
        order: 2;
      }}
    }}

    .collection-info {{
      display: flex;
      flex-direction: column;
    }}

    .collection-tag {{
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: var(--tracking-widest);
      text-transform: uppercase;
      color: var(--gold-dark);
      margin-bottom: 8px;
    }}

    .collection-heading {{
      font-family: var(--font-display);
      font-size: var(--text-2xl);
      font-weight: 400;
      line-height: var(--leading-tight);
      color: var(--ink);
      margin-bottom: 14px;
      letter-spacing: var(--tracking-tight);
    }}

    .collection-desc {{
      font-family: var(--font-body);
      font-size: var(--text-sm);
      line-height: var(--leading-relaxed);
      color: var(--ink-soft);
      margin-bottom: 22px;
    }}

    .collection-stats {{
      display: flex;
      gap: 28px;
      margin-bottom: 24px;
      border-top: 1px solid var(--border-light);
      padding-top: 16px;
    }}

    .stat-box {{
      display: flex;
      flex-direction: column;
    }}

    .stat-num {{
      font-family: var(--font-display);
      font-size: var(--text-lg);
      font-weight: 600;
      color: var(--ink);
    }}

    .stat-label {{
      font-family: var(--font-body);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: var(--tracking-wide);
      color: var(--mocha);
      margin-top: 2px;
    }}

    .collection-media {{
      position: relative;
      border-radius: var(--radius-md);
      overflow: hidden;
      height: 360px;
      box-shadow: var(--shadow-md);
    }}

    .collection-media img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
    }}

    /* ==========================================================================
       SECTION G: FULL PRODUCT CATALOGUE GRID
       ========================================================================== */
    /* ==========================================================================
       SECTION G: REFINED CATALOGUE CATEGORY NAVIGATION & TOOLBAR
       ========================================================================== */
    .catalogue-nav-wrap {{
      margin-bottom: 24px;
      position: relative;
    }}

    .catalogue-nav-header {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
    }}

    .catalogue-nav-label {{
      font-family: var(--font-body);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--mocha);
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }}

    .catalogue-nav-label::after {{
      content: '';
      display: inline-block;
      width: 24px;
      height: 1px;
      background: var(--gold-light);
    }}

    .filter-chips-scroll-wrap {{
      position: relative;
      margin: 0 -16px;
      padding: 4px 16px 8px;
      overflow-x: auto;
      overflow-y: hidden;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      -ms-overflow-style: none;
    }}

    .filter-chips-scroll-wrap::-webkit-scrollbar {{
      display: none;
    }}

    .filter-chips {{
      display: inline-flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
      min-width: 100%;
    }}

    .filter-chip {{
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 7px 15px;
      border-radius: var(--radius-pill);
      font-family: var(--font-body);
      font-size: var(--text-xs);
      font-weight: 500;
      letter-spacing: var(--tracking-wide);
      border: 1px solid var(--border-light);
      background: var(--wax);
      color: var(--ink);
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
      touch-action: manipulation;
      transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }}

    .filter-chip .chip-count {{
      font-size: 10px;
      font-weight: 600;
      opacity: 0.65;
      padding: 1px 5px;
      border-radius: 10px;
      background: rgba(36, 26, 18, 0.06);
      transition: background 0.22s, color 0.22s;
    }}

    .filter-chip:hover {{
      border-color: var(--gold);
      color: var(--ink);
      transform: translateY(-1px);
    }}

    .filter-chip.active {{
      background: var(--ink);
      color: var(--wax);
      border-color: var(--ink);
      box-shadow: 0 4px 12px rgba(36, 26, 18, 0.18);
    }}

    .filter-chip.active .chip-count {{
      background: rgba(255, 252, 247, 0.2);
      color: var(--wax);
      opacity: 1;
    }}

    /* Compact Sorting & Counter Toolbar */
    .catalogue-toolbar {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-top: 14px;
      padding: 10px 0 14px;
      border-top: 1px solid rgba(226, 217, 203, 0.7);
      border-bottom: 1px solid rgba(226, 217, 203, 0.7);
    }}

    .catalogue-count-info {{
      display: inline-flex;
      align-items: baseline;
      gap: 5px;
      font-family: var(--font-body);
    }}

    .catalogue-count-num {{
      font-family: var(--font-display);
      font-size: 17px;
      font-weight: 500;
      color: var(--ink);
      line-height: 1;
    }}

    .catalogue-count-label {{
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--ink-soft);
    }}

    .sort-control {{
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }}

    .sort-label {{
      font-family: var(--font-body);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--mocha);
    }}

    .sort-select-wrapper {{
      position: relative;
      display: inline-block;
    }}

    .sort-select {{
      appearance: none;
      -webkit-appearance: none;
      -moz-appearance: none;
      padding: 6px 26px 6px 12px;
      border-radius: var(--radius-pill);
      border: 1px solid var(--border-light);
      background: var(--wax) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath fill='none' stroke='%23241a12' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round' d='M1 1l4 4 4-4'/%3E%3C/svg%3E") no-right 10px center;
      background-repeat: no-repeat;
      background-position: calc(100% - 10px) center;
      background-size: 8px;
      font-family: var(--font-body);
      font-size: 12px;
      font-weight: 500;
      color: var(--ink);
      outline: none;
      cursor: pointer;
      transition: var(--transition-smooth);
    }}

    .sort-select:focus,
    .sort-select:hover {{
      border-color: var(--gold);
    }}

    @media (min-width: 900px) {{
      .catalogue-nav-wrap {{
        margin-bottom: 32px;
      }}
      .filter-chips-scroll-wrap {{
        margin: 0;
        padding: 4px 0 10px;
        overflow-x: visible;
      }}
      .filter-chips {{
        flex-wrap: wrap;
        white-space: normal;
      }}
      .catalogue-toolbar {{
        margin-top: 18px;
        padding: 12px 0 16px;
      }}
      .sort-select {{
        padding: 7px 30px 7px 14px;
        font-size: 13px;
      }}
    }}

    .product-grid {{
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: var(--grid-gap);
    }}

    @media (max-width: 1100px) {{
      .product-grid {{
        grid-template-columns: repeat(3, 1fr);
      }}
    }}

    @media (max-width: 768px) {{
      .product-grid {{
        grid-template-columns: repeat(2, 1fr);
        gap: 14px;
      }}
    }}

    .product-card {{
      background: var(--wax);
      border: 1px solid var(--border-card);
      border-radius: var(--radius-md);
      overflow: hidden;
      transition: var(--transition-hover);
      display: flex;
      flex-direction: column;
      position: relative;
    }}

    .product-card:hover {{
      transform: translateY(-4px);
      box-shadow: var(--shadow-md);
      border-color: var(--border-subtle);
    }}

    .product-thumb-wrap {{
      position: relative;
      width: 100%;
      padding-top: 100%;
      background: var(--paper);
      overflow: hidden;
      cursor: pointer;
    }}

    .product-thumb-img {{
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }}

    .product-card:hover .product-thumb-img {{
      transform: scale(1.05);
    }}

    .product-badge-wrap {{
      position: absolute;
      top: 10px;
      left: 10px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      z-index: 2;
    }}

    .badge-sale {{
      background: var(--marigold);
      color: var(--wax);
      font-size: 10px;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: var(--radius-sm);
      letter-spacing: var(--tracking-wide);
    }}

    .badge-cat {{
      background: rgba(36, 26, 18, 0.72);
      backdrop-filter: blur(4px);
      color: var(--wax);
      font-size: 9px;
      font-weight: 600;
      padding: 2px 7px;
      border-radius: var(--radius-sm);
      letter-spacing: var(--tracking-wide);
      text-transform: uppercase;
    }}

    .product-info {{
      padding: 16px;
      display: flex;
      flex-direction: column;
      flex-grow: 1;
    }}

    @media (max-width: 480px) {{
      .product-info {{
        padding: 12px;
      }}
    }}

    .product-name {{
      font-family: var(--font-display);
      font-size: var(--text-base);
      font-weight: 600;
      color: var(--ink);
      line-height: var(--leading-snug);
      margin-bottom: 6px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      min-height: 40px;
      cursor: pointer;
    }}

    .product-dimensions-note {{
      font-size: 11px;
      color: var(--mocha);
      margin-bottom: 10px;
      font-style: italic;
      line-height: 1.4;
    }}

    .product-price-row {{
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin-top: auto;
      margin-bottom: 12px;
    }}

    .price-current {{
      font-family: var(--font-body);
      font-size: var(--text-md);
      font-weight: 700;
      color: var(--ink);
    }}

    .price-original {{
      font-size: var(--text-xs);
      text-decoration: line-through;
      color: var(--mocha);
      opacity: 0.75;
    }}

    .product-actions {{
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 8px;
    }}

    .btn-quick-order {{
      background: var(--ink);
      color: var(--wax);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: var(--tracking-wider);
      text-transform: uppercase;
      padding: 9px 12px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }}

    .btn-quick-order:hover {{
      background: var(--gold-dark);
      color: var(--wax);
    }}

    .btn-add-cart {{
      background: var(--cream);
      border: 1px solid var(--border-light);
      color: var(--ink);
      padding: 9px 12px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
    }}

    .btn-add-cart:hover {{
      background: var(--gold);
      border-color: var(--gold);
    }}

    /* ==========================================================================
       SECTION H: EDITORIAL STORYTELLING
       ========================================================================= */
    .story-section {{
      background: var(--ink);
      color: var(--wax);
      padding: var(--section-spacing) 0;
      position: relative;
      overflow: hidden;
    }}

    .story-grid {{
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 60px;
      align-items: center;
    }}

    @media (max-width: 880px) {{
      .story-grid {{
        grid-template-columns: 1fr;
        gap: 36px;
      }}
    }}

    .story-text-col {{
      display: flex;
      flex-direction: column;
    }}

    .story-kicker {{
      font-family: var(--font-script);
      font-size: 38px;
      color: var(--gold);
      line-height: 1;
      margin-bottom: 8px;
    }}

    .story-headline {{
      font-family: var(--font-display);
      font-size: var(--text-3xl);
      font-weight: 300;
      line-height: var(--leading-tight);
      color: var(--wax);
      margin-bottom: 22px;
      letter-spacing: var(--tracking-tight);
    }}

    .story-headline strong {{
      font-weight: 600;
      font-style: italic;
      color: var(--cream);
    }}

    .story-body {{
      font-family: var(--font-body);
      font-size: var(--text-base);
      line-height: var(--leading-relaxed);
      color: var(--cream);
      opacity: 0.9;
      margin-bottom: 18px;
      font-weight: 300;
    }}

    .story-quote {{
      border-left: 2px solid var(--gold);
      padding-left: 18px;
      font-family: var(--font-display);
      font-style: italic;
      font-size: var(--text-md);
      color: var(--wax);
      margin: 20px 0;
      line-height: var(--leading-normal);
    }}

    .story-signature {{
      font-family: var(--font-body);
      font-size: 11px;
      letter-spacing: var(--tracking-widest);
      text-transform: uppercase;
      color: var(--gold);
      font-weight: 600;
      margin-top: 6px;
    }}

    .story-media-col {{
      position: relative;
    }}

    .story-media-frame {{
      border-radius: var(--radius-md);
      overflow: hidden;
      border: 1px solid rgba(199, 164, 91, 0.3);
      box-shadow: 0 20px 48px rgba(0, 0, 0, 0.4);
      height: 460px;
    }}

    .story-media-frame img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
    }}

    /* ==========================================================================
       SECTION I: FLAURA REELS (VERTICAL DISCOVERY - 9:16)
       ========================================================================== */
    .reels-section {{
      background: var(--paper);
    }}

    .reels-scroll {{
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }}

    @media (max-width: 960px) {{
      .reels-scroll {{
        grid-template-columns: repeat(2, 1fr);
      }}
    }}

    @media (max-width: 480px) {{
      .reels-scroll {{
        grid-template-columns: 1fr;
      }}
    }}

    .reel-card {{
      position: relative;
      aspect-ratio: 9 / 16;
      border-radius: var(--radius-md);
      overflow: hidden;
      background: var(--ink);
      box-shadow: var(--shadow-md);
      border: 1px solid var(--border-card);
      cursor: pointer;
    }}

    .reel-img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.88;
      transition: transform 0.6s ease;
    }}

    .reel-card:hover .reel-img {{
      transform: scale(1.05);
    }}

    .reel-overlay {{
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(36, 26, 18, 0.15) 0%, rgba(36, 26, 18, 0.18) 50%, rgba(36, 26, 18, 0.9) 100%);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 20px;
      color: var(--wax);
    }}

    .reel-tag {{
      align-self: flex-start;
      background: rgba(36, 26, 18, 0.65);
      backdrop-filter: blur(8px);
      padding: 4px 10px;
      border-radius: var(--radius-pill);
      font-size: 10px;
      font-weight: 600;
      letter-spacing: var(--tracking-wider);
      text-transform: uppercase;
      border: 1px solid rgba(255, 252, 247, 0.2);
    }}

    .reel-play-btn {{
      align-self: center;
      width: 46px;
      height: 46px;
      border-radius: var(--radius-pill);
      background: rgba(255, 252, 247, 0.25);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 252, 247, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--wax);
      font-size: 17px;
      transition: var(--transition-smooth);
    }}

    .reel-card:hover .reel-play-btn {{
      background: var(--gold);
      color: var(--ink);
      transform: scale(1.1);
    }}

    .reel-meta {{
      display: flex;
      flex-direction: column;
      gap: 3px;
    }}

    .reel-title {{
      font-family: var(--font-display);
      font-size: var(--text-base);
      font-weight: 600;
      color: var(--wax);
    }}

    .reel-caption {{
      font-family: var(--font-body);
      font-size: var(--text-xs);
      color: var(--cream);
      opacity: 0.88;
    }}

    /* ==========================================================================
       SECTION J: CUSTOMER TESTIMONIALS
       ========================================================================== */
    .testimonials-section {{
      background: var(--wax);
    }}

    .reviews-grid {{
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: var(--grid-gap);
    }}

    @media (max-width: 880px) {{
      .reviews-grid {{
        grid-template-columns: 1fr;
      }}
    }}

    .review-card {{
      background: var(--paper);
      border: 1px solid var(--border-card);
      border-radius: var(--radius-md);
      padding: 32px 26px;
      display: flex;
      flex-direction: column;
      box-shadow: var(--shadow-sm);
    }}

    .review-stars {{
      color: var(--gold);
      font-size: 14px;
      letter-spacing: 2px;
      margin-bottom: 12px;
    }}

    .review-quote {{
      font-family: var(--font-display);
      font-size: var(--text-base);
      font-style: italic;
      color: var(--ink);
      line-height: var(--leading-relaxed);
      margin-bottom: 20px;
      flex-grow: 1;
    }}

    .review-author {{
      display: flex;
      align-items: center;
      gap: 12px;
      border-top: 1px solid var(--border-light);
      padding-top: 14px;
    }}

    .author-avatar {{
      width: 38px;
      height: 38px;
      border-radius: var(--radius-pill);
      background: var(--cream);
      color: var(--gold-dark);
      font-weight: 700;
      font-size: 13px;
      display: flex;
      align-items: center;
      justify-content: center;
    }}

    .author-details {{
      display: flex;
      flex-direction: column;
    }}

    .author-name {{
      font-family: var(--font-body);
      font-weight: 600;
      font-size: var(--text-sm);
      color: var(--ink);
    }}

    .author-badge {{
      font-size: 11px;
      color: var(--mocha);
    }}

    /* ==========================================================================
       CART & POPUP MODALS
       ========================================================================== */
    .cart-drawer-overlay {{
      position: fixed;
      inset: 0;
      background: rgba(36, 26, 18, 0.6);
      backdrop-filter: blur(4px);
      z-index: 1000;
      opacity: 0;
      visibility: hidden;
      transition: var(--transition-smooth);
    }}

    .cart-drawer-overlay.open {{
      opacity: 1;
      visibility: visible;
    }}

    .cart-drawer {{
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      width: 100%;
      max-width: 420px;
      background: var(--wax);
      box-shadow: var(--shadow-lg);
      z-index: 1001;
      transform: translateX(100%);
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      display: flex;
      flex-direction: column;
    }}

    .cart-drawer.open {{
      transform: translateX(0);
    }}

    .cart-header {{
      padding: 22px 24px;
      border-bottom: 1px solid var(--border-light);
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--paper);
    }}

    .cart-title {{
      font-family: var(--font-display);
      font-size: var(--text-lg);
      font-weight: 600;
      color: var(--ink);
    }}

    .close-btn {{
      font-size: 22px;
      color: var(--ink-soft);
      cursor: pointer;
      line-height: 1;
    }}

    .cart-items-wrap {{
      flex-grow: 1;
      overflow-y: auto;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }}

    .cart-empty-state {{
      text-align: center;
      margin: auto 0;
      padding: 40px 20px;
    }}

    .cart-empty-state p {{
      color: var(--mocha);
      font-size: var(--text-sm);
      margin-top: 8px;
    }}

    .cart-item-row {{
      display: flex;
      gap: 14px;
      border-bottom: 1px solid var(--border-light);
      padding-bottom: 16px;
    }}

    .cart-item-img {{
      width: 68px;
      height: 68px;
      border-radius: var(--radius-sm);
      object-fit: cover;
      background: var(--paper);
    }}

    .cart-item-details {{
      flex-grow: 1;
      display: flex;
      flex-direction: column;
    }}

    .cart-item-title {{
      font-family: var(--font-display);
      font-size: 14px;
      font-weight: 600;
      color: var(--ink);
    }}

    .cart-item-price {{
      font-family: var(--font-body);
      font-size: var(--text-sm);
      font-weight: 700;
      color: var(--gold-dark);
      margin-top: 3px;
    }}

    .cart-item-actions {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 8px;
    }}

    .qty-stepper {{
      display: flex;
      align-items: center;
      border: 1px solid var(--border-light);
      border-radius: 4px;
    }}

    .qty-btn {{
      padding: 2px 8px;
      font-size: 14px;
      font-weight: 600;
      color: var(--ink);
    }}

    .qty-val {{
      padding: 0 8px;
      font-size: 12px;
      font-weight: 600;
    }}

    .remove-btn {{
      font-size: 11px;
      color: #b33927;
      text-decoration: underline;
      cursor: pointer;
    }}

    .cart-footer {{
      padding: 22px 24px;
      border-top: 1px solid var(--border-light);
      background: var(--paper);
    }}

    .cart-subtotal-row {{
      display: flex;
      justify-content: space-between;
      font-family: var(--font-body);
      font-size: var(--text-md);
      font-weight: 700;
      color: var(--ink);
      margin-bottom: 6px;
    }}

    .cart-delivery-note {{
      font-size: var(--text-xs);
      color: var(--mocha);
      margin-bottom: 16px;
      line-height: var(--leading-snug);
    }}

    .btn-checkout-whatsapp {{
      width: 100%;
      background: #25d366;
      color: #fff;
      font-weight: 700;
      font-size: var(--text-xs);
      letter-spacing: var(--tracking-wider);
      text-transform: uppercase;
      padding: 13px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      box-shadow: 0 4px 14px rgba(37, 211, 102, 0.32);
    }}

    .btn-checkout-whatsapp:hover {{
      background: #1da851;
      transform: translateY(-2px);
    }}

        /* ==========================================================================
       SECTION J: LUXURY PRODUCT DETAIL EXPERIENCE (EDITORIAL PDP)
       ========================================================================== */
    .pdp-modal-overlay {{
      position: fixed;
      inset: 0;
      background: rgba(26, 18, 12, 0.72);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      z-index: 2000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      opacity: 0;
      visibility: hidden;
      transition: opacity 0.32s cubic-bezier(0.16, 1, 0.3, 1), visibility 0.32s ease;
    }}

    .pdp-modal-overlay.open {{
      opacity: 1;
      visibility: visible;
    }}

    .pdp-modal {{
      background: var(--wax);
      width: 100%;
      max-width: 980px;
      height: 92vh;
      max-height: 860px;
      border-radius: var(--radius-lg);
      box-shadow: 0 28px 64px rgba(24, 16, 10, 0.38), 0 6px 18px rgba(24, 16, 10, 0.12);
      position: relative;
      border: 1px solid var(--border-light);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: pdpModalFadeIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }}

    @keyframes pdpModalFadeIn {{
      from {{
        opacity: 0;
        transform: translateY(24px) scale(0.98);
      }}
      to {{
        opacity: 1;
        transform: translateY(0) scale(1);
      }}
    }}

    /* Floating Close Button */
    .pdp-modal-close {{
      position: absolute;
      top: 18px;
      right: 18px;
      width: 40px;
      height: 40px;
      border-radius: var(--radius-pill);
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      border: 1px solid var(--border-light);
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--ink);
      z-index: 50;
      cursor: pointer;
      box-shadow: 0 4px 14px rgba(36, 26, 18, 0.12);
      transition: var(--transition-fast);
    }}

    .pdp-modal-close:hover {{
      background: var(--paper);
      transform: scale(1.06);
      color: var(--gold-accent);
    }}

    .pdp-modal-close svg {{
      width: 18px;
      height: 18px;
    }}

    /* Modal Layout Grid */
    .pdp-layout-grid {{
      display: grid;
      grid-template-columns: 1fr 1.05fr;
      height: 100%;
      overflow: hidden;
    }}

    /* Left: Media Gallery Column */
    .pdp-media-pane {{
      background: var(--paper);
      display: flex;
      flex-direction: column;
      border-right: 1px solid var(--border-light);
      position: relative;
      overflow: hidden;
    }}

    .pdp-main-stage {{
      position: relative;
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #F4EFE6;
      overflow: hidden;
      touch-action: pan-y pinch-zoom;
    }}

    .pdp-stage-img-wrap {{
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }}

    .pdp-main-img {{
      max-width: 90%;
      max-height: 85%;
      width: auto;
      height: auto;
      object-fit: contain;
      transition: transform 0.35s ease;
      cursor: zoom-in;
    }}

    .pdp-main-img.zoomed {{
      transform: scale(1.6);
      cursor: zoom-out;
    }}

    /* Swipe Arrows on Desktop/Tablet */
    .pdp-nav-arrow {{
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: 36px;
      height: 36px;
      border-radius: var(--radius-pill);
      background: rgba(255, 255, 255, 0.88);
      border: 1px solid var(--border-light);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--ink);
      z-index: 10;
      transition: var(--transition-fast);
      box-shadow: var(--shadow-sm);
    }}

    .pdp-nav-arrow:hover {{
      background: #FFFFFF;
      color: var(--gold-accent);
      transform: translateY(-50%) scale(1.08);
    }}

    .pdp-nav-prev {{ left: 14px; }}
    .pdp-nav-next {{ right: 14px; }}

    /* Video Play Badge */
    .pdp-video-indicator {{
      position: absolute;
      bottom: 16px;
      left: 16px;
      background: rgba(36, 26, 18, 0.82);
      color: #FAF7F1;
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.04em;
      padding: 6px 12px;
      border-radius: var(--radius-pill);
      display: flex;
      align-items: center;
      gap: 6px;
      backdrop-filter: blur(4px);
    }}

    /* Zoom Hint Badge */
    .pdp-zoom-badge {{
      position: absolute;
      top: 16px;
      left: 16px;
      background: rgba(255, 255, 255, 0.86);
      color: var(--mocha);
      font-size: 10px;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: var(--radius-pill);
      border: 1px solid var(--border-light);
      pointer-events: none;
    }}

    /* Thumbnail Strip & Dots */
    .pdp-gallery-footer {{
      padding: 12px 16px;
      background: var(--paper);
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-top: 1px solid var(--border-light);
      gap: 12px;
    }}

    .pdp-thumb-strip {{
      display: flex;
      align-items: center;
      gap: 10px;
      overflow-x: auto;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
      padding: 2px;
    }}
    .pdp-thumb-strip::-webkit-scrollbar {{ display: none; }}

    .pdp-thumb-item {{
      width: 48px;
      height: 48px;
      border-radius: var(--radius-sm);
      overflow: hidden;
      border: 2px solid transparent;
      cursor: pointer;
      opacity: 0.65;
      flex-shrink: 0;
      transition: var(--transition-fast);
      background: #FFFFFF;
    }}

    .pdp-thumb-item:hover,
    .pdp-thumb-item.active {{
      opacity: 1;
      border-color: var(--gold-accent);
      transform: translateY(-1px);
    }}

    .pdp-thumb-item img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
    }}

    .pdp-pagination-dots {{
      display: flex;
      align-items: center;
      gap: 6px;
    }}

    .pdp-dot {{
      width: 6px;
      height: 6px;
      border-radius: var(--radius-pill);
      background: rgba(87, 70, 54, 0.25);
      transition: var(--transition-fast);
    }}

    .pdp-dot.active {{
      width: 18px;
      background: var(--gold-accent);
    }}

    /* Right: Scrollable Product Details Pane */
    .pdp-scroll-pane {{
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow-y: auto;
      overscroll-behavior: contain;
      background: var(--wax);
    }}

    .pdp-info-content {{
      padding: 36px 40px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }}

    /* Header Hierarchy */
    .pdp-meta-top {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 8px;
    }}

    .pdp-category-pill {{
      font-size: 11px;
      letter-spacing: var(--tracking-widest);
      text-transform: uppercase;
      color: var(--mocha);
      font-weight: 700;
      background: rgba(184, 142, 74, 0.12);
      padding: 4px 12px;
      border-radius: var(--radius-pill);
      display: inline-block;
    }}

    .pdp-stock-status {{
      font-size: 11px;
      color: #3B7A57;
      font-weight: 600;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }}

    .pdp-stock-dot {{
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #3B7A57;
    }}

    .pdp-editorial-title {{
      font-family: var(--font-display);
      font-size: 1.875rem; /* 30px */
      font-weight: 600;
      color: var(--ink);
      line-height: 1.25;
      margin-bottom: 14px;
      letter-spacing: -0.015em;
    }}

    /* Price Section */
    .pdp-pricing-card {{
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px 16px;
      background: rgba(244, 239, 230, 0.6);
      border-radius: var(--radius-md);
      border: 1px solid var(--border-light);
      margin-bottom: 22px;
    }}

    .pdp-price-hero {{
      font-family: var(--font-body);
      font-size: 1.875rem;
      font-weight: 700;
      color: var(--ink);
    }}

    .pdp-original-strike {{
      font-size: 1.125rem;
      text-decoration: line-through;
      color: var(--mocha);
      font-weight: 500;
    }}

    .pdp-discount-pill {{
      font-size: 11.5px;
      font-weight: 700;
      color: #9E2A2B;
      background: rgba(158, 42, 43, 0.1);
      padding: 4px 10px;
      border-radius: var(--radius-pill);
      letter-spacing: 0.02em;
    }}

    /* Editorial Story / Description */
    .pdp-story-block {{
      margin-bottom: 24px;
    }}

    .pdp-section-caption {{
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: var(--tracking-wider);
      color: var(--mocha);
      margin-bottom: 8px;
    }}

    .pdp-story-desc {{
      font-family: var(--font-body);
      font-size: 13.5px;
      line-height: 1.68;
      color: var(--ink-soft);
    }}

    /* Product Options (Variants, Scents, Qty) */
    .pdp-options-container {{
      background: #FFFFFF;
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      padding: 16px 20px;
      margin-bottom: 24px;
      box-shadow: 0 2px 8px rgba(36, 26, 18, 0.04);
    }}

    .pdp-option-group {{
      margin-bottom: 14px;
    }}
    .pdp-option-group:last-child {{ margin-bottom: 0; }}

    .pdp-option-title {{
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: var(--tracking-wider);
      color: var(--mocha);
      margin-bottom: 8px;
      display: flex;
      justify-content: space-between;
    }}

    .pdp-option-chips {{
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }}

    .pdp-option-chip {{
      font-size: 12px;
      font-weight: 600;
      padding: 6px 14px;
      border-radius: var(--radius-pill);
      border: 1px solid var(--border-light);
      background: var(--paper);
      color: var(--ink);
      cursor: pointer;
      transition: var(--transition-fast);
    }}

    .pdp-option-chip.selected {{
      background: var(--ink);
      color: #FAF7F1;
      border-color: var(--ink);
    }}

    .pdp-qty-row {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 12px;
      border-top: 1px solid var(--border-light);
    }}

    .pdp-qty-stepper {{
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--border-light);
      border-radius: var(--radius-pill);
      background: var(--paper);
      overflow: hidden;
    }}

    .pdp-qty-btn {{
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
      font-size: 15px;
      color: var(--ink);
      cursor: pointer;
      transition: var(--transition-fast);
    }}

    .pdp-qty-btn:hover {{
      background: rgba(184, 142, 74, 0.15);
      color: var(--gold-accent);
    }}

    .pdp-qty-number {{
      width: 34px;
      text-align: center;
      font-size: 13px;
      font-weight: 700;
      color: var(--ink);
    }}

    /* Structured Specifications Table */
    .pdp-specs-card {{
      margin-bottom: 24px;
    }}

    .pdp-specs-list {{
      display: flex;
      flex-direction: column;
      border: 1px solid var(--border-light);
      border-radius: var(--radius-md);
      overflow: hidden;
      background: #FFFFFF;
    }}

    .pdp-spec-row {{
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 10px 16px;
      border-bottom: 1px solid rgba(87, 70, 54, 0.07);
      font-size: 12.5px;
    }}
    .pdp-spec-row:last-child {{ border-bottom: none; }}

    .pdp-spec-key {{
      color: var(--mocha);
      font-weight: 500;
      width: 38%;
      flex-shrink: 0;
    }}

    .pdp-spec-val {{
      color: var(--ink);
      font-weight: 600;
      text-align: right;
      flex: 1;
    }}

    /* Accordion / Tabbed Extras (Care, Shipping, Studio Ethics) */
    .pdp-accordion-group {{
      margin-bottom: 28px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }}

    .pdp-accordion-item {{
      border: 1px solid var(--border-light);
      border-radius: var(--radius-sm);
      background: var(--paper);
      overflow: hidden;
    }}

    .pdp-accordion-trigger {{
      width: 100%;
      text-align: left;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      background: transparent;
      border: none;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--ink);
      cursor: pointer;
    }}

    .pdp-accordion-trigger svg {{
      width: 14px;
      height: 14px;
      transition: transform 0.25s ease;
    }}

    .pdp-accordion-item.open .pdp-accordion-trigger svg {{
      transform: rotate(180deg);
    }}

    .pdp-accordion-body {{
      padding: 0 16px 14px;
      font-size: 12px;
      line-height: 1.6;
      color: var(--ink-soft);
      display: none;
    }}

    .pdp-accordion-item.open .pdp-accordion-body {{
      display: block;
    }}

    /* Customer UGC & Verified Studio Reels preview */
    .pdp-ugc-banner {{
      background: linear-gradient(135deg, rgba(184, 142, 74, 0.08) 0%, rgba(244, 239, 230, 0.6) 100%);
      border: 1px dashed var(--gold-accent);
      border-radius: var(--radius-md);
      padding: 14px 16px;
      margin-bottom: 24px;
      display: flex;
      align-items: center;
      gap: 12px;
    }}

    .pdp-ugc-icon {{
      font-size: 20px;
    }}

    .pdp-ugc-text {{
      font-size: 11.5px;
      line-height: 1.45;
      color: var(--ink);
    }}

    .pdp-ugc-text strong {{
      color: var(--gold-dark);
    }}

    /* Sticky Footer Action Bar (CTA) */
    .pdp-sticky-bar {{
      position: sticky;
      bottom: 0;
      background: var(--paper);
      border-top: 1px solid var(--border-light);
      padding: 16px 40px;
      display: flex;
      gap: 12px;
      align-items: center;
      z-index: 40;
      box-shadow: 0 -8px 24px rgba(36, 26, 18, 0.08);
    }}

    .pdp-primary-cta {{
      flex: 1;
      height: 48px;
      background: #25D366 !important; /* WhatsApp Official Luxury Green */
      color: #FFFFFF !important;
      font-size: 14px;
      font-weight: 600;
      letter-spacing: 0.03em;
      border: none;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      transition: var(--transition-fast);
      box-shadow: 0 4px 14px rgba(37, 211, 102, 0.28);
    }}

    .pdp-primary-cta svg {{
      stroke: #FFFFFF !important;
      fill: none;
    }}

    .pdp-primary-cta:hover {{
      background: #20BD5A !important;
      transform: translateY(-1px);
    }}

    .pdp-primary-cta:hover {{
      background: var(--gold-dark);
      transform: translateY(-1px);
    }}

    .pdp-secondary-cta {{
      height: 48px;
      padding: 0 22px;
      background: transparent;
      border: 1.5px solid var(--ink);
      color: var(--ink);
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.03em;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      cursor: pointer;
      transition: var(--transition-fast);
    }}

    .pdp-secondary-cta:hover {{
      background: var(--ink);
      color: #FAF7F1;
    }}

    /* Mobile Responsive Adaptation */
    @media (max-width: 768px) {{
      .pdp-modal-overlay {{
        padding: 0;
        align-items: flex-end; /* Bottom sheet appearance on mobile */
      }}

      .pdp-modal {{
        max-width: 100%;
        width: 100%;
        height: 94vh;
        max-height: 94vh;
        border-radius: 20px 20px 0 0;
        border-bottom: none;
      }}

      .pdp-layout-grid {{
        grid-template-columns: 1fr;
        height: 100%;
        overflow-y: auto;
      }}

      .pdp-media-pane {{
        border-right: none;
        border-bottom: 1px solid var(--border-light);
        height: 380px;
        flex-shrink: 0;
      }}

      .pdp-main-stage {{
        height: 310px;
      }}

      .pdp-scroll-pane {{
        overflow-y: visible;
        height: auto;
      }}

      .pdp-info-content {{
        padding: 24px 20px 20px;
      }}

      .pdp-editorial-title {{
        font-size: 1.5rem;
      }}

      .pdp-sticky-bar {{
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        padding: 12px 18px calc(12px + env(safe-area-inset-bottom, 0px));
        background: rgba(250, 247, 241, 0.98);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
      }}

      /* Extra spacing at bottom so content isn't obscured by fixed bar */
      .pdp-scroll-pane::after {{
        content: "";
        display: block;
        height: 80px;
      }}

      .pdp-modal-close {{
        top: 12px;
        right: 12px;
        width: 36px;
        height: 36px;
      }}
    }}

    @media (max-width: 480px) {{
      .pdp-media-pane {{
        height: 330px;
      }}
      .pdp-main-stage {{
        height: 270px;
      }}
      .pdp-price-hero {{
        font-size: 1.5rem;
      }}
      .pdp-spec-key {{
        width: 44%;
      }}
    }}

    /* ==========================================================================
       MOBILE DRAWER & DOCK
       ========================================================================== */
    .mobile-drawer-overlay {{
      position: fixed;
      inset: 0;
      background: rgba(36, 26, 18, 0.6);
      backdrop-filter: blur(4px);
      z-index: 1000;
      opacity: 0;
      visibility: hidden;
      transition: var(--transition-smooth);
    }}

    .mobile-drawer-overlay.open {{
      opacity: 1;
      visibility: visible;
    }}

    .mobile-drawer {{
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      width: 82%;
      max-width: 320px;
      background: var(--wax);
      box-shadow: var(--shadow-lg);
      z-index: 1001;
      transform: translateX(-100%);
      transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      display: flex;
      flex-direction: column;
      padding: 24px;
      overflow-y: auto;
    }}

    .mobile-drawer.open {{
      transform: translateX(0);
    }}

    .mobile-drawer-header {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 28px;
      border-bottom: 1px solid var(--border-light);
      padding-bottom: 16px;
    }}

    .mobile-menu-links {{
      display: flex;
      flex-direction: column;
      gap: 16px;
    }}

    .mobile-menu-link {{
      font-family: var(--font-display);
      font-size: var(--text-md);
      font-weight: 500;
      color: var(--ink);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }}

    /* ==========================================================================
       SECTION J: REFINED MOBILE FIXED LUXURY BOTTOM NAVIGATION
       ========================================================================== */
    .mobile-dock {{
      display: none;
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      width: 100%;
      background: #FAF7F1;
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border-top: 1px solid rgba(226, 217, 203, 0.85);
      z-index: 95;
      padding: 6px 8px calc(6px + env(safe-area-inset-bottom, 0px));
      box-shadow: 0 -4px 20px rgba(36, 26, 18, 0.07);
    }}

    @media (max-width: 768px) {{
      .mobile-dock {{
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        align-items: center;
      }}
      body {{
        padding-bottom: calc(66px + env(safe-area-inset-bottom, 0px));
      }}
    }}

    .dock-btn {{
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      padding: 4px 0;
      width: 100%;
      background: transparent;
      border: none;
      outline: none;
      color: var(--ink-soft);
      text-decoration: none;
      cursor: pointer;
      position: relative;
      touch-action: manipulation;
      transition: color 0.22s cubic-bezier(0.16, 1, 0.3, 1), transform 0.18s ease;
      -webkit-tap-highlight-color: transparent;
    }}

    .dock-btn:active {{
      transform: scale(0.94);
    }}

    .dock-icon-wrap {{
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
    }}

    .dock-svg {{
      width: 22px;
      height: 22px;
      stroke: currentColor;
      transition: stroke 0.22s, transform 0.22s;
    }}

    .dock-label {{
      font-family: var(--font-body);
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.04em;
      line-height: 1;
      white-space: nowrap;
      color: inherit;
      transition: color 0.22s;
    }}

    /* Inactive State */
    .dock-btn {{
      color: var(--ink-soft);
    }}

    /* Active State */
    .dock-btn.active {{
      color: var(--gold);
    }}

    .dock-btn.active .dock-svg {{
      stroke: var(--gold);
      stroke-width: 2.1;
    }}

    .dock-btn.active .dock-label {{
      font-weight: 600;
      color: var(--gold);
    }}

    /* Bag Count Badge */
    .dock-badge {{
      display: none;
      position: absolute;
      top: -3px;
      right: -8px;
      min-width: 16px;
      height: 16px;
      padding: 0 4px;
      border-radius: 8px;
      background: var(--ink);
      color: var(--wax);
      font-family: var(--font-body);
      font-size: 9px;
      font-weight: 700;
      line-height: 16px;
      text-align: center;
      border: 1.5px solid #FAF7F1;
      box-shadow: 0 2px 6px rgba(36, 26, 18, 0.25);
    }}

    .dock-badge.visible {{
      display: block;
    }}

    /* ==========================================================================
       SECTION K: COMPREHENSIVE 4-COLUMN FOOTER
       ========================================================================== */
    .footer {{
      background: var(--ink);
      color: var(--wax);
      border-top: 1px solid rgba(255, 252, 247, 0.08);
      padding: 80px 0 32px 0;
    }}

    .footer-grid {{
      display: grid;
      grid-template-columns: 1.35fr 1fr 1fr 1.2fr;
      gap: 48px;
      margin-bottom: 56px;
    }}

    @media (max-width: 990px) {{
      .footer-grid {{
        grid-template-columns: 1fr 1fr;
        gap: 34px;
      }}
    }}

    @media (max-width: 580px) {{
      .footer-grid {{
        grid-template-columns: 1fr;
        gap: 32px;
      }}
    }}

    .footer-col-title {{
      font-family: var(--font-display);
      font-size: var(--text-base);
      font-weight: 600;
      color: var(--wax);
      letter-spacing: var(--tracking-wide);
      margin-bottom: 18px;
      border-bottom: 1px solid rgba(199, 164, 91, 0.28);
      padding-bottom: 8px;
    }}

    .footer-about-text {{
      font-family: var(--font-body);
      font-size: var(--text-xs);
      line-height: var(--leading-relaxed);
      color: var(--cream);
      opacity: 0.85;
      margin-bottom: 18px;
    }}

    .footer-links {{
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }}

    .footer-links a {{
      font-size: var(--text-xs);
      color: var(--cream);
      opacity: 0.85;
      transition: var(--transition-smooth);
    }}

    .footer-links a:hover {{
      color: var(--gold);
      opacity: 1;
      transform: translateX(4px);
    }}

    .newsletter-form {{
      display: flex;
      flex-direction: column;
      gap: 10px;
    }}

    .newsletter-input {{
      padding: 11px 14px;
      background: rgba(255, 252, 247, 0.06);
      border: 1px solid rgba(255, 252, 247, 0.15);
      border-radius: var(--radius-sm);
      color: var(--wax);
      font-family: var(--font-body);
      font-size: var(--text-xs);
      outline: none;
    }}

    .newsletter-input:focus {{
      border-color: var(--gold);
    }}

    .newsletter-btn {{
      background: var(--gold);
      color: var(--ink);
      font-weight: 600;
      font-size: 11px;
      letter-spacing: var(--tracking-wider);
      text-transform: uppercase;
      padding: 11px;
      border-radius: var(--radius-sm);
    }}

    .newsletter-btn:hover {{
      background: var(--wax);
    }}

    .footer-bottom {{
      border-top: 1px solid rgba(255, 252, 247, 0.09);
      padding-top: 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      font-size: 11px;
      color: var(--cream);
      opacity: 0.72;
    }}

    .footer-notice {{
      font-size: 11px;
      color: var(--gold);
    }}
  </style>
</head>
<body>

  <!-- ANNOUNCEMENT BAR -->
  <div class="announcement-bar">
    <div class="container announcement-content">
      <div class="announcement-text">
        <span class="announcement-pill">Free Shipping</span>
        <span>Complimentary delivery across India on orders above ₹999 • Hand-poured Botanical Soy Wax</span>
      </div>
      <div class="announcement-contact">
        <a href="https://wa.me/919999217589?text=Hello%20Flaura,%20I%20have%20an%20inquiry%20regarding%20handcrafted%20candles" target="_blank" rel="noopener">
          <span>WhatsApp Concierge: +91 99992 17589</span>
        </a>
      </div>
    </div>
  </div>

  <!-- HEADER -->
  <header class="header">
    <div class="container header-inner">
      <button class="nav-toggle-btn" id="mobileMenuOpenBtn" aria-label="Open Navigation Menu">
        <span></span>
        <span></span>
        <span></span>
      </button>

      <a href="#hero" class="brand-logo-wrap">
        {"<img src='" + logo_data + "' alt='Flaura Scented Candles Logo' class='brand-logo-img'>" if logo_data else ""}
        <div class="brand-logo-text">
          <span class="brand-title">Flaura</span>
          <span class="brand-subtitle">Scented Candles</span>
        </div>
      </a>

      <nav class="desktop-nav">
        <div class="nav-item nav-item-has-mega">
          <a href="#categories" class="nav-link">Shop Categories <span class="nav-badge">9</span></a>
          <div class="mega-menu">
            <div class="mega-grid">
              <div>
                <div class="mega-col-title">Signature Vessels</div>
                <ul class="mega-link-list">
                  <li><a href="#catalogue" onclick="filterCategory('Ceramic Candles')">Ceramic Candles <span class="mega-item-count">23</span></a></li>
                  <li><a href="#catalogue" onclick="filterCategory('Jar Candles')">Jar Candles <span class="mega-item-count">13</span></a></li>
                  <li><a href="#catalogue" onclick="filterCategory('Urli Candles')">Urli Candles <span class="mega-item-count">3</span></a></li>
                </ul>
              </div>
              <div>
                <div class="mega-col-title">Artistic Shapes</div>
                <ul class="mega-link-list">
                  <li><a href="#catalogue" onclick="filterCategory('Wax Sculptures')">Wax Sculptures <span class="mega-item-count">12</span></a></li>
                  <li><a href="#catalogue" onclick="filterCategory('Bouquets')">Bouquets <span class="mega-item-count">11</span></a></li>
                  <li><a href="#catalogue" onclick="filterCategory('Cake Candles')">Cake Candles <span class="mega-item-count">3</span></a></li>
                </ul>
              </div>
              <div>
                <div class="mega-col-title">Ambient Accents</div>
                <ul class="mega-link-list">
                  <li><a href="#catalogue" onclick="filterCategory('Tea Lights')">Tea Lights <span class="mega-item-count">2</span></a></li>
                  <li><a href="#catalogue" onclick="filterCategory('Wax Sachets')">Wax Sachets <span class="mega-item-count">2</span></a></li>
                  <li><a href="#catalogue" onclick="filterCategory('Pillar Candles')">Pillar Candles <span class="mega-item-count">1</span></a></li>
                </ul>
              </div>
              <div>
                <div class="mega-col-title">Featured Curations</div>
                <ul class="mega-link-list">
                  <li><a href="#collections">Ceramic Collection <span class="mega-item-count">24</span></a></li>
                  <li><a href="#collections">Love Hamper Sets <span class="mega-item-count">3</span></a></li>
                  <li><a href="#catalogue" onclick="filterCategory('ALL')">All 70 Creations</a></li>
                </ul>
              </div>
              <div class="mega-featured-card">
                <img src="{cat_b64.get('Ceramic Candles', '')}" alt="Signature Ceramic Candle">
                <div class="mega-card-title">Handmade Pottery Vessels</div>
                <div class="mega-card-text">Every ceramic jar is individually thrown and kiln-fired, designed for perpetual heirloom reuse.</div>
              </div>
            </div>
          </div>
        </div>
        <div class="nav-item">
          <a href="#collections" class="nav-link">Collections</a>
        </div>
        <div class="nav-item">
          <a href="#catalogue" class="nav-link">All Products</a>
        </div>
        <div class="nav-item">
          <a href="#story" class="nav-link">Studio Philosophy</a>
        </div>
        <div class="nav-item">
          <a href="#reels" class="nav-link">Flaura Reels</a>
        </div>
      </nav>

      <div class="header-actions">
        <button class="action-btn" id="cartOpenBtn" aria-label="View Shopping Bag">
          <span>Bag</span>
          <span class="cart-pill" id="cartBadgeCount">0</span>
        </button>
        <a href="https://wa.me/919999217589?text=Hello%20Flaura,%20I%20would%20like%20to%20order%20handcrafted%20candles" target="_blank" rel="noopener" class="header-order-cta">
          <span>WhatsApp Concierge</span>
        </a>
      </div>
    </div>
  </header>

  <!-- HERO SLIDER -->
  <section class="hero-slider-wrap" id="hero">
    <div class="slider-track" id="heroSliderTrack">
      <div class="hero-slide" style="background-image: url('{cat_b64.get('Ceramic Candles', '')}');">
        <div class="hero-slide-content">
          <div class="hero-eyebrow">Artisanal Pottery Sanctuary</div>
          <h1 class="hero-headline">Handmade Ceramic Vessels <strong>Poured With Pure Soy</strong></h1>
          <p class="hero-description">Discover 23 kiln-fired ceramic vessels cast in natural stoneware. Designed to bring tranquil olfactory ritual to your living sanctuary and live forever as heirloom vessels.</p>
          <div class="hero-btn-row">
            <a href="#catalogue" onclick="filterCategory('Ceramic Candles')" class="btn-gold">Explore Ceramic Vessels</a>
            <a href="#story" class="btn-outline-wax">Our Studio Craft</a>
          </div>
        </div>
      </div>
      <div class="hero-slide" style="background-image: url('{cat_b64.get('Bouquets', '')}');">
        <div class="hero-slide-content">
          <div class="hero-eyebrow">Everlasting Botanical Blooms</div>
          <h2 class="hero-headline">Hand-Carved Floral Bouquets <strong>That Never Wither</strong></h2>
          <p class="hero-description">Sculpted botanical petals delicately hand-poured in premium botanical soy wax. Eleven intricate bloom arrangements infusing ambient fragrance into your sacred interior.</p>
          <div class="hero-btn-row">
            <a href="#catalogue" onclick="filterCategory('Bouquets')" class="btn-gold">Discover Bouquets</a>
            <a href="#collections" class="btn-outline-wax">View Love Hampers</a>
          </div>
        </div>
      </div>
      <div class="hero-slide" style="background-image: url('{cat_b64.get('Wax Sculptures', '')}');">
        <div class="hero-slide-content">
          <div class="hero-eyebrow">Geometric Contemporary Form</div>
          <h2 class="hero-headline">Sculptural Wax Art <strong>For The Modern Sanctuary</strong></h2>
          <p class="hero-description">Twelve geometric and figural wax sculptures designed as conversation-starting art pieces before releasing their warm botanical flame.</p>
          <div class="hero-btn-row">
            <a href="#catalogue" onclick="filterCategory('Wax Sculptures')" class="btn-gold">Shop Wax Sculptures</a>
            <a href="#catalogue" onclick="filterCategory('ALL')" class="btn-outline-wax">Complete 70 Creations</a>
          </div>
        </div>
      </div>
    </div>

    <div class="slider-nav-arrows">
      <button class="arrow-btn" id="prevHeroSlide" aria-label="Previous Slide">‹</button>
      <button class="arrow-btn" id="nextHeroSlide" aria-label="Next Slide">›</button>
    </div>

    <div class="slider-dots">
      <div class="dot active" onclick="goToHeroSlide(0)"></div>
      <div class="dot" onclick="goToHeroSlide(1)"></div>
      <div class="dot" onclick="goToHeroSlide(2)"></div>
    </div>
  </section>

  <!-- 3-PILLAR VALUE BAR -->
  <section class="value-props">
    <div class="container">
      <div class="props-grid">
        <div class="prop-item">
          <div class="prop-icon">🌿</div>
          <div>
            <div class="prop-title">100% Botanical Soy Wax</div>
            <div class="prop-desc">Pure, clean-burning soy wax free from paraffin, phthalates, and toxic additives. Clean flame with zero black soot.</div>
          </div>
        </div>
        <div class="prop-item">
          <div class="prop-icon">🏺</div>
          <div>
            <div class="prop-title">Kiln-Fired Reusable Vessels</div>
            <div class="prop-desc">Every handcrafted stoneware and ceramic jar is created for endless repurposing as planters, pencil holders, or tea ware.</div>
          </div>
        </div>
        <div class="prop-item">
          <div class="prop-icon">💬</div>
          <div>
            <div class="prop-title">Direct WhatsApp Concierge</div>
            <div class="prop-desc">Personalized gifting consultation, custom scent recommendations, and secure assisted checkout directly via WhatsApp.</div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- NINE CATEGORIES DISCOVERY -->
  <section class="section-spacing" id="categories">
    <div class="container">
      <div class="section-header">
        <span class="section-kicker">Curated Olfactory Realms</span>
        <h2 class="section-title">Explore Our <strong>Nine Candle Categories</strong></h2>
        <p class="section-subtitle">Every form has been thoughtfully developed to cultivate peace, atmosphere, and sensory delight in your sanctuary.</p>
      </div>

      <div class="categories-carousel-wrap">
        <div class="category-grid" id="categoryCarousel" role="region" aria-label="Product Categories Carousel" tabindex="0">
"""

    for cat in categories:
        img_src = cat_b64.get(cat["name"], "")
        html_content += f"""
          <div class="category-card" role="group" aria-label="{cat['name']}" onclick="filterCategory('{cat['name']}'); document.getElementById('catalogue').scrollIntoView({{behavior:'smooth'}});">
            <img src="{img_src}" alt="{cat['name']}" class="category-card-img" loading="lazy">
            <div class="category-overlay">
              <h3 class="category-card-name">{cat['name']}</h3>
              <p class="category-card-tagline">{cat['tagline']}</p>
              <span class="category-explore-link">Explore Collection &rarr;</span>
            </div>
          </div>
"""

    html_content += f"""
        </div>
        <div class="carousel-meta-row">
          <span class="carousel-hint">&larr; Swipe to explore &rarr;</span>
          <span class="carousel-counter" id="categoryCarouselCounter">1 / 9</span>
        </div>
      </div>
    </div>
  </section>

  <!-- FEATURED COLLECTIONS -->
  <section class="section-spacing collections-section" id="collections">
    <div class="container">
      <div class="section-header">
        <span class="section-kicker">Signature Collections</span>
        <h2 class="section-title">Heirloom Pottery & <strong>Curated Hampers</strong></h2>
        <p class="section-subtitle">Explore our most requested specialty curations, crafted with extraordinary attention to tactile texture.</p>
      </div>

      <div class="collection-banner-wrap">
        <div class="collection-info">
          <span class="collection-tag">✦ Studio Signature Curation</span>
          <h3 class="collection-heading">The Ceramic Collection (24 Creations)</h3>
          <p class="collection-desc">Handcrafted stoneware pots shaped on the potter's wheel and fired in small batches. Once your soy candle finishes burning, cleanse gently with warm water to enjoy as a timeless interior planter or espresso vessel.</p>
          <div class="collection-stats">
            <div class="stat-box">
              <span class="stat-num">24</span>
              <span class="stat-label">Live Creations</span>
            </div>
            <div class="stat-box">
              <span class="stat-num">100%</span>
              <span class="stat-label">Stoneware Ceramic</span>
            </div>
            <div class="stat-box">
              <span class="stat-num">₹299</span>
              <span class="stat-label">Starting From</span>
            </div>
          </div>
          <div>
            <button class="btn-gold" onclick="filterCategory('Ceramic Candles'); document.getElementById('catalogue').scrollIntoView({{behavior:'smooth'}});">View Ceramic Creations</button>
          </div>
        </div>
        <div class="collection-media">
          <img src="{cat_b64.get('Ceramic Candles', '')}" alt="The Ceramic Collection">
        </div>
      </div>

      <div class="collection-banner-wrap collection-banner-reverse">
        <div class="collection-media">
          <img src="{cat_b64.get('Bouquets', '')}" alt="Love Hamper Gift Sets">
        </div>
        <div class="collection-info">
          <span class="collection-tag">✦ Celebratory Gifting</span>
          <h3 class="collection-heading">The Love Hamper Sets (3 Curations)</h3>
          <p class="collection-desc">A romantic pairing of botanical bloom bouquets, sculptural wax figures, and fragrant wardrobe sachets. Packaged in luxury gold-embossed presentation boxes, ready to enchant your recipient.</p>
          <div class="collection-stats">
            <div class="stat-box">
              <span class="stat-num">3</span>
              <span class="stat-label">Curated Sets</span>
            </div>
            <div class="stat-box">
              <span class="stat-num">Bespoke</span>
              <span class="stat-label">Gift Packaging</span>
            </div>
            <div class="stat-box">
              <span class="stat-num">Assisted</span>
              <span class="stat-label">WhatsApp Ordering</span>
            </div>
          </div>
          <div>
            <button class="btn-gold" onclick="filterCategory('Bouquets'); document.getElementById('catalogue').scrollIntoView({{behavior:'smooth'}});">Discover Gift Hampers</button>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- FULL 70-PRODUCT CATALOGUE GRID -->
  <section class="section-spacing" id="catalogue">
    <div class="container">
      <div class="section-header">
        <span class="section-kicker">The Complete Atelier</span>
        <h2 class="section-title">All 70 <strong>Hand-Poured Creations</strong></h2>
        <p class="section-subtitle">Dimensions are displayed only where verified product data is available. Select any item to view fragrance notes and order directly via WhatsApp.</p>
      </div>

      <div class="catalogue-nav-wrap">
        <div class="catalogue-nav-header">
          <span class="catalogue-nav-label">Browse Categories</span>
        </div>
        
        <div class="filter-chips-scroll-wrap">
          <div class="filter-chips" role="tablist" aria-label="Product Categories">
            <button class="filter-chip active" role="tab" aria-selected="true" onclick="filterCategory('ALL')">All Products <span class="chip-count">70</span></button>
            <button class="filter-chip" role="tab" aria-selected="false" onclick="filterCategory('Ceramic Candles')">Ceramic <span class="chip-count">23</span></button>
            <button class="filter-chip" role="tab" aria-selected="false" onclick="filterCategory('Jar Candles')">Jar Candles <span class="chip-count">13</span></button>
            <button class="filter-chip" role="tab" aria-selected="false" onclick="filterCategory('Wax Sculptures')">Sculptures <span class="chip-count">12</span></button>
            <button class="filter-chip" role="tab" aria-selected="false" onclick="filterCategory('Bouquets')">Bouquets <span class="chip-count">11</span></button>
            <button class="filter-chip" role="tab" aria-selected="false" onclick="filterCategory('Cake Candles')">Cakes <span class="chip-count">3</span></button>
            <button class="filter-chip" role="tab" aria-selected="false" onclick="filterCategory('Urli Candles')">Urli <span class="chip-count">3</span></button>
            <button class="filter-chip" role="tab" aria-selected="false" onclick="filterCategory('Tea Lights')">Tea Lights <span class="chip-count">2</span></button>
            <button class="filter-chip" role="tab" aria-selected="false" onclick="filterCategory('Wax Sachets')">Sachets <span class="chip-count">2</span></button>
            <button class="filter-chip" role="tab" aria-selected="false" onclick="filterCategory('Pillar Candles')">Pillars <span class="chip-count">1</span></button>
          </div>
        </div>

        <div class="catalogue-toolbar">
          <div class="catalogue-count-info">
            <span class="catalogue-count-num" id="catalogueProductCount">70</span>
            <span class="catalogue-count-label">Creations Available</span>
          </div>
          <div class="sort-control">
            <label for="sortSelect" class="sort-label">Sort</label>
            <div class="sort-select-wrapper">
              <select id="sortSelect" class="sort-select" onchange="sortProducts(this.value)">
                <option value="featured">Featured Curations</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Product Name (A-Z)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div class="product-grid" id="productGridContainer">
        <!-- Rendered dynamically -->
      </div>
    </div>
  </section>

  <!-- EDITORIAL BRAND STORYTELLING -->
  <section class="story-section" id="story">
    <div class="container">
      <div class="story-grid">
        <div class="story-text-col">
          <span class="story-kicker">Sanctuary In Every Flame</span>
          <h2 class="story-headline">The Art of Slow Living <strong>& Hand-Poured Rituals</strong></h2>
          <p class="story-body">In an era of relentless speed, Flaura was born from a desire to reclaim stillness. We believe that lighting a candle is not merely introducing light into a room, but consecrating a moment of calm, contemplation, and sensual beauty.</p>
          <div class="story-quote">
            "We pour each candle by hand in conscious small batches, balancing pure botanical soy wax with bespoke fragrance notes designed to linger softly without overpowering your sanctuary."
          </div>
          <p class="story-body">From our textured ceramic vessels to our hand-carved botanical bouquets, every creation reflects our studio's commitment to clean ingredients, honest craftsmanship, and perpetual reuse.</p>
          <div class="story-signature">Flaura Candle Studio • Crafted in India</div>
        </div>
        <div class="story-media-col">
          <div class="story-media-frame">
            <img src="{cat_b64.get('Ceramic Candles', '')}" alt="Flaura Studio Candle Pouring">
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- FLAURA REELS (VERTICAL DISCOVERY - 9:16) -->
  <section class="section-spacing reels-section" id="reels">
    <div class="container">
      <div class="section-header">
        <span class="section-kicker">Behind The Flame</span>
        <h2 class="section-title">Flaura Reels: <strong>Studio Moments</strong></h2>
        <p class="section-subtitle">Experience the sensory rhythm of our pouring room, wick trimming rituals, and warm evening glows.</p>
      </div>

      <div class="reels-scroll">
        <div class="reel-card">
          <img src="{cat_b64.get('Ceramic Candles', '')}" alt="Ceramic Pouring Reel" class="reel-img">
          <div class="reel-overlay">
            <span class="reel-tag">Studio Process</span>
            <div class="reel-play-btn">▶</div>
            <div class="reel-meta">
              <div class="reel-title">Pouring Liquid Gold</div>
              <div class="reel-caption">Hand-pouring pure soy into wheel-thrown ceramic pots.</div>
            </div>
          </div>
        </div>
        <div class="reel-card">
          <img src="{cat_b64.get('Bouquets', '')}" alt="Bouquet Candle Reel" class="reel-img">
          <div class="reel-overlay">
            <span class="reel-tag">Artisan Floral</span>
            <div class="reel-play-btn">▶</div>
            <div class="reel-meta">
              <div class="reel-title">Carving Botanical Petals</div>
              <div class="reel-caption">Intricate petal sculpture in fragrant botanic wax.</div>
            </div>
          </div>
        </div>
        <div class="reel-card">
          <img src="{cat_b64.get('Wax Sculptures', '')}" alt="Sculpture Flame Reel" class="reel-img">
          <div class="reel-overlay">
            <span class="reel-tag">Ambient Glow</span>
            <div class="reel-play-btn">▶</div>
            <div class="reel-meta">
              <div class="reel-title">Evening Light Ritual</div>
              <div class="reel-caption">Watching the geometric wax silhouette dissolve softly.</div>
            </div>
          </div>
        </div>
        <div class="reel-card">
          <img src="{cat_b64.get('Jar Candles', '')}" alt="Jar Candle Reel" class="reel-img">
          <div class="reel-overlay">
            <span class="reel-tag">Aromatherapy</span>
            <div class="reel-play-btn">▶</div>
            <div class="reel-meta">
              <div class="reel-title">Rose & Oud Diffusion</div>
              <div class="reel-caption">Subtle floral fragrance notes filling our reading nook.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- CUSTOMER STORIES & TESTIMONIALS -->
  <section class="section-spacing testimonials-section">
    <div class="container">
      <div class="section-header">
        <span class="section-kicker">Sanctuary Voices</span>
        <h2 class="section-title">Client Stories & <strong>Verified Reviews</strong></h2>
        <p class="section-subtitle">Read how our candles transform quiet living spaces across the country.</p>
      </div>

      <div class="reviews-grid">
        <div class="review-card">
          <div class="review-stars">★★★★★</div>
          <p class="review-quote">"The ceramic candle pot is genuinely a work of art. The scent of lavender and amber is subtle and never gives me a headache like synthetic paraffin candles do. After it finished, I planted a little succulent in it!"</p>
          <div class="review-author">
            <div class="author-avatar">AK</div>
            <div class="author-details">
              <span class="author-name">Ananya K.</span>
              <span class="author-badge">Verified Buyer • Mumbai</span>
            </div>
          </div>
        </div>

        <div class="review-card">
          <div class="review-stars">★★★★★</div>
          <p class="review-quote">"I ordered the Love Hamper bouquet for my sister's wedding anniversary. The detailing on the wax rose petals left everyone speechless. The WhatsApp ordering experience was so fast and courteous."</p>
          <div class="review-author">
            <div class="author-avatar">RD</div>
            <div class="author-details">
              <span class="author-name">Rohan D.</span>
              <span class="author-badge">Verified Buyer • New Delhi</span>
            </div>
          </div>
        </div>

        <div class="review-card">
          <div class="review-stars">★★★★★</div>
          <p class="review-quote">"The bubble cube candle and jar candles are stunning on my coffee table. The burn is incredibly clean and even. Flaura has completely replaced my store-bought imported candles."</p>
          <div class="review-author">
            <div class="author-avatar">SM</div>
            <div class="author-details">
              <span class="author-name">Simran M.</span>
              <span class="author-badge">Verified Buyer • Bengaluru</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- CART SLIDEOVER & WHATSAPP PAYLOAD -->
  <div class="cart-drawer-overlay" id="cartOverlay"></div>
  <div class="cart-drawer" id="cartDrawer">
    <div class="cart-header">
      <div class="cart-title">Your Sanctuary Bag</div>
      <button class="close-btn" id="cartCloseBtn" aria-label="Close Bag">✕</button>
    </div>
    <div class="cart-items-wrap" id="cartItemsList"></div>
    <div class="cart-footer">
      <div class="cart-subtotal-row">
        <span>Subtotal</span>
        <span id="cartSubtotalVal">₹0</span>
      </div>
      <p class="cart-delivery-note">Complimentary delivery unlocked on orders above ₹999. Final assisted checkout conducted seamlessly on WhatsApp.</p>
      <button class="btn-checkout-whatsapp" id="whatsappCheckoutBtn" onclick="checkoutOnWhatsApp()">
        <span>Complete Order on WhatsApp</span>
      </button>
    </div>
  </div>

  <!-- PRODUCT DETAIL LUXURY EDITORIAL MODAL -->
  <div class="pdp-modal-overlay" id="pdpOverlay" role="dialog" aria-modal="true" aria-labelledby="pdpModalTitle">
    <div class="pdp-modal">
      <button class="pdp-modal-close" id="pdpCloseBtn" aria-label="Close Product View">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>

      <div class="pdp-layout-grid">
        <!-- LEFT: Editorial Media Gallery -->
        <div class="pdp-media-pane">
          <div class="pdp-main-stage" id="pdpMainStage">
            <span class="pdp-zoom-badge" id="pdpZoomBadge">Tap to Zoom</span>
            <div class="pdp-stage-img-wrap" id="pdpStageWrap">
              <img src="" alt="" id="pdpModalImg" class="pdp-main-img" loading="eager">
            </div>

            <!-- Swipe Nav Controls -->
            <button class="pdp-nav-arrow pdp-nav-prev" id="pdpGalleryPrev" aria-label="Previous Image">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>
            <button class="pdp-nav-arrow pdp-nav-next" id="pdpGalleryNext" aria-label="Next Image">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>

            <!-- Video/Demo Badge if available -->
            <div class="pdp-video-indicator" id="pdpVideoIndicator" style="display:none;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              <span>Watch Studio Pouring</span>
            </div>
          </div>

          <!-- Gallery Thumbnails & Pagination Dots -->
          <div class="pdp-gallery-footer">
            <div class="pdp-thumb-strip" id="pdpThumbStrip"></div>
            <div class="pdp-pagination-dots" id="pdpPaginationDots"></div>
          </div>
        </div>

        <!-- RIGHT: Product Narrative & Actions -->
        <div class="pdp-scroll-pane">
          <div class="pdp-info-content">
            <!-- Category and Inventory Status -->
            <div class="pdp-meta-top">
              <span class="pdp-category-pill" id="pdpModalCategory">Category</span>
              <span class="pdp-stock-status">
                <span class="pdp-stock-dot"></span>
                In Stock & Hand-Poured
              </span>
            </div>

            <!-- Product Title -->
            <h2 class="pdp-editorial-title" id="pdpModalTitle">Product Name</h2>

            <!-- Pricing Section -->
            <div class="pdp-pricing-card">
              <span class="pdp-price-hero" id="pdpModalPrice">₹0</span>
              <span class="pdp-original-strike" id="pdpModalOriginalPrice"></span>
              <span class="pdp-discount-pill" id="pdpModalDiscountTag" style="display:none;"></span>
            </div>

            <!-- Editorial Description -->
            <div class="pdp-story-block">
              <div class="pdp-section-caption">Editorial Narrative</div>
              <p class="pdp-story-desc" id="pdpModalDesc">Mindfully hand-poured in artisanal small batches using pure botanical soy wax.</p>
            </div>

            <!-- Product Options (Fragrance, Personalization & Qty) -->
            <div class="pdp-options-container">
              <!-- Scent / Aroma Selection -->
              <div class="pdp-option-group" id="pdpScentOptionGroup">
                <div class="pdp-option-title">
                  <span>Selected Fragrance</span>
                  <span id="pdpCurrentScentLabel" style="color:var(--ink); font-weight:600;">French Lavender</span>
                </div>
                <div class="pdp-option-chips" id="pdpScentChips">
                  <button type="button" class="pdp-option-chip selected" onclick="selectPdpScent('French Lavender')">French Lavender</button>
                  <button type="button" class="pdp-option-chip" onclick="selectPdpScent('Vanilla Bean')">Vanilla Bean</button>
                  <button type="button" class="pdp-option-chip" onclick="selectPdpScent('Cedarwood Amber')">Cedarwood Amber</button>
                  <button type="button" class="pdp-option-chip" onclick="selectPdpScent('Unscented Natural')">Unscented Natural</button>
                </div>
              </div>

              <!-- Quantity Selector -->
              <div class="pdp-qty-row">
                <div class="pdp-option-title" style="margin-bottom:0;">Order Quantity</div>
                <div class="pdp-qty-stepper">
                  <button type="button" class="pdp-qty-btn" id="pdpQtyMinus" aria-label="Decrease Quantity">-</button>
                  <span class="pdp-qty-number" id="pdpQtyVal">1</span>
                  <button type="button" class="pdp-qty-btn" id="pdpQtyPlus" aria-label="Increase Quantity">+</button>
                </div>
              </div>
            </div>

            <!-- Product Specifications Card -->
            <div class="pdp-specs-card">
              <div class="pdp-section-caption">Specifications & Craft Profile</div>
              <div class="pdp-specs-list">
                <div class="pdp-spec-row" id="pdpWeightRow">
                  <span class="pdp-spec-key">Wax Weight</span>
                  <span class="pdp-spec-val" id="pdpModalWeight">Standard Studio Batch</span>
                </div>
                <div class="pdp-spec-row" id="pdpDimRow">
                  <span class="pdp-spec-key">Dimensions</span>
                  <span class="pdp-spec-val" id="pdpModalDim">Hand-poured artisan proportions</span>
                </div>
                <div class="pdp-spec-row">
                  <span class="pdp-spec-key">Wax Type</span>
                  <span class="pdp-spec-val">100% Non-Toxic Botanical Soy Wax</span>
                </div>
                <div class="pdp-spec-row">
                  <span class="pdp-spec-key">Wick System</span>
                  <span class="pdp-spec-val">Lead-Free Organic Cotton Wick</span>
                </div>
                <div class="pdp-spec-row" id="pdpPersonalizationRow">
                  <span class="pdp-spec-key">Bespoke Gift Note</span>
                  <span class="pdp-spec-val" id="pdpModalPersonalization">Complimentary on Request</span>
                </div>
              </div>
            </div>

            <!-- Customer Stories & Studio UGC Badge -->
            <div class="pdp-ugc-banner">
              <span class="pdp-ugc-icon">✦</span>
              <div class="pdp-ugc-text">
                <strong>Handcrafted by Flaura Studio:</strong> Each creation is hand-poured in small numbered batches. Watch real pouring stories in our <a href="#reels" onclick="closePdpModal();" style="color:var(--gold-dark); text-decoration:underline; font-weight:600;">Flaura Reels</a>.
              </div>
            </div>

            <!-- Accordions: Care & Shipping -->
            <div class="pdp-accordion-group">
              <div class="pdp-accordion-item open" id="pdpAccCare">
                <button type="button" class="pdp-accordion-trigger" onclick="togglePdpAccordion('pdpAccCare')">
                  <span>Candle Care & Burn Ritual</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </button>
                <div class="pdp-accordion-body">
                  Trim wick to 1/4 inch before each burn. Allow full melt pool to reach vessel edge during the first burn (2-3 hours) to prevent tunneling. Never leave unattended or near drafts.
                </div>
              </div>

              <div class="pdp-accordion-item" id="pdpAccShip">
                <button type="button" class="pdp-accordion-trigger" onclick="togglePdpAccordion('pdpAccShip')">
                  <span>Complimentary Shipping & Packaging</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </button>
                <div class="pdp-accordion-body">
                  All orders above ₹999 qualify for complimentary insured pan-India delivery. Securely cushioned in eco-conscious shock-absorbent luxury gift packaging.
                </div>
              </div>
            </div>
          </div>

          <!-- Sticky CTA Footer Bar -->
          <div class="pdp-sticky-bar">
            <button type="button" class="pdp-primary-cta" id="pdpModalOrderBtn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
              </svg>
              <span>Order on WhatsApp</span>
            </button>
            <button type="button" class="pdp-secondary-cta" id="pdpModalAddBagBtn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
              <span>Add To Bag</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- MOBILE DRAWER -->
  <div class="mobile-drawer-overlay" id="mobileDrawerOverlay"></div>
  <div class="mobile-drawer" id="mobileDrawer">
    <div class="mobile-drawer-header">
      <div class="brand-title" style="font-size:20px;">Flaura</div>
      <button class="close-btn" id="mobileMenuCloseBtn">✕</button>
    </div>
    <div class="mobile-menu-links">
      <a href="#hero" class="mobile-menu-link" onclick="closeMobileMenu()">Home</a>
      <a href="#categories" class="mobile-menu-link" onclick="closeMobileMenu()">Shop by Category (9)</a>
      <a href="#collections" class="mobile-menu-link" onclick="closeMobileMenu()">Collections</a>
      <a href="#catalogue" class="mobile-menu-link" onclick="closeMobileMenu()">All 70 Candles</a>
      <a href="#story" class="mobile-menu-link" onclick="closeMobileMenu()">Studio Story</a>
      <a href="#reels" class="mobile-menu-link" onclick="closeMobileMenu()">Flaura Reels</a>
      <div style="margin-top:20px; padding-top:20px; border-top:1px solid var(--border-light);">
        <a href="https://wa.me/919999217589?text=Hello%20Flaura,%20I%20have%20an%20inquiry" target="_blank" class="btn-gold" style="width:100%; justify-content:center;">WhatsApp Concierge</a>
      </div>
    </div>
  </div>

  <!-- MOBILE STICKY LUXURY BOTTOM NAVIGATION -->
  <nav class="mobile-dock" aria-label="Mobile Navigation">
    <a href="#hero" class="dock-btn active" id="dockBtnHome" aria-label="Home">
      <span class="dock-icon-wrap">
        <svg class="dock-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
      </span>
      <span class="dock-label">Home</span>
    </a>

    <a href="#catalogue" class="dock-btn" id="dockBtnShop" aria-label="Shop">
      <span class="dock-icon-wrap">
        <svg class="dock-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 9l2-5h14l2 5"/>
          <path d="M21 9v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9"/>
          <path d="M3 9h18"/>
          <path d="M9 22V12h6v10"/>
        </svg>
      </span>
      <span class="dock-label">Shop</span>
    </a>

    <button class="dock-btn" id="dockBtnBag" onclick="openCart()" aria-label="Bag">
      <span class="dock-icon-wrap">
        <svg class="dock-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 0 1-8 0"/>
        </svg>
        <span class="dock-badge" id="mobileDockCartCount">0</span>
      </span>
      <span class="dock-label">Bag</span>
    </button>

    <a href="https://wa.me/919999217589?text=Hello%20Flaura,%20I%20would%20like%20to%20order" target="_blank" rel="noopener" class="dock-btn" id="dockBtnConcierge" aria-label="Concierge">
      <span class="dock-icon-wrap">
        <svg class="dock-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24m4.54 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43-.15-.01-.31-.01-.48-.01-.17 0-.44.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.13.17 1.75 2.68 4.25 3.75.59.26 1.06.41 1.42.52.6.19 1.14.16 1.57.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.07-.1-.23-.17-.48-.29z"/>
        </svg>
      </span>
      <span class="dock-label">Concierge</span>
    </a>
  </nav>

  <!-- FOOTER -->
  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="footer-col-title">Flaura Scented Candles</div>
          <p class="footer-about-text">Handcrafted luxury botanical soy wax sanctuary. Mindfully hand-poured in artisanal small batches across India. Designed to elevate daily contemplation through pure flame and evocative scent.</p>
          <div class="footer-notice">Official Storefront • Release 1 Concierge</div>
        </div>

        <div>
          <div class="footer-col-title">Categories</div>
          <ul class="footer-links">
            <li><a href="#catalogue" onclick="filterCategory('Ceramic Candles')">Ceramic Candles (23)</a></li>
            <li><a href="#catalogue" onclick="filterCategory('Jar Candles')">Jar Candles (13)</a></li>
            <li><a href="#catalogue" onclick="filterCategory('Wax Sculptures')">Wax Sculptures (12)</a></li>
            <li><a href="#catalogue" onclick="filterCategory('Bouquets')">Floral Bouquets (11)</a></li>
            <li><a href="#catalogue" onclick="filterCategory('Cake Candles')">Cake Candles (3)</a></li>
            <li><a href="#catalogue" onclick="filterCategory('Urli Candles')">Urli Candles (3)</a></li>
          </ul>
        </div>

        <div>
          <div class="footer-col-title">Client Care & Concierge</div>
          <ul class="footer-links">
            <li><a href="https://wa.me/919999217589" target="_blank">Direct WhatsApp: +91 99992 17589</a></li>
            <li><a href="#story">Studio Ethics & Pure Soy</a></li>
            <li><a href="#catalogue">Dimensions & Sizing Verification</a></li>
            <li><a href="#hero">Nationwide Shipping (Free &gt; ₹999)</a></li>
            <li><a href="https://wa.me/919999217589?text=Custom%20Gifting%20Inquiry" target="_blank">Corporate & Wedding Gifting</a></li>
          </ul>
        </div>

        <div>
          <div class="footer-col-title">Sanctuary Circle</div>
          <p class="footer-about-text">Receive quiet notes on newly poured limited batches, seasonal fragrances, and studio events.</p>
          <form class="newsletter-form" onsubmit="event.preventDefault(); alert('Thank you for subscribing to Flaura Sanctuary Circle.');">
            <input type="email" placeholder="Your email address" class="newsletter-input" required>
            <button type="submit" class="newsletter-btn">Join Circle</button>
          </form>
        </div>
      </div>

      <div class="footer-bottom">
        <div>© 2026 Flaura Scented Candles. All rights reserved. Hand-poured with love in India.</div>
        <div>Dimensions are displayed only where verified product data is available.</div>
      </div>
    </div>
  </footer>

  <!-- SCRIPT -->
  <script>
    const ALL_PRODUCTS = {products_json};
    const PRODUCT_IMAGES = {prod_b64_json};
    const CATEGORY_IMAGES = {cat_b64_json};
    const PRODUCT_GALLERIES = {gallery_b64_json};

    let currentCategory = 'ALL';
    let currentSort = 'featured';
    let cart = [];

    document.addEventListener('DOMContentLoaded', () => {{
      renderProducts();
      initHeroSlider();
      initCart();
      initPdpSystem();
      initMobileMenu();
      initCategoryCarousel();
      initMobileDockNav();
    }});

    let currentSlide = 0;
    const totalSlides = 3;
    let slideInterval;

    function goToHeroSlide(index) {{
      currentSlide = (index + totalSlides) % totalSlides;
      const track = document.getElementById('heroSliderTrack');
      if (track) {{
        track.style.transform = `translateX(-${{currentSlide * 33.333333}}%)`;
      }}
      const dots = document.querySelectorAll('.slider-dots .dot');
      dots.forEach((dot, idx) => {{
        dot.classList.toggle('active', idx === currentSlide);
      }});
    }}

    function initHeroSlider() {{
      const prevBtn = document.getElementById('prevHeroSlide');
      const nextBtn = document.getElementById('nextHeroSlide');
      if (prevBtn) prevBtn.addEventListener('click', () => goToHeroSlide(currentSlide - 1));
      if (nextBtn) nextBtn.addEventListener('click', () => goToHeroSlide(currentSlide + 1));
      slideInterval = setInterval(() => goToHeroSlide(currentSlide + 1), 6000);
    }}

    
    function initCategoryCarousel() {{
      const carousel = document.getElementById('categoryCarousel');
      const counter = document.getElementById('categoryCarouselCounter');
      if (!carousel) return;

      carousel.addEventListener('scroll', () => {{
        const firstCard = carousel.querySelector('.category-card');
        const cardWidth = firstCard ? firstCard.offsetWidth : 300;
        const scrollPos = carousel.scrollLeft;
        const activeIdx = Math.round(scrollPos / (cardWidth + 16)) + 1;
        const total = 9;
        if (counter) {{
          counter.innerText = `${{Math.min(Math.max(activeIdx, 1), total)}} / ${{total}}`;
        }}
      }}, {{ passive: true }});

      carousel.addEventListener('keydown', (e) => {{
        const firstCard = carousel.querySelector('.category-card');
        const cardWidth = firstCard ? firstCard.offsetWidth : 300;
        if (e.key === 'ArrowRight') {{
          carousel.scrollBy({{ left: cardWidth + 16, behavior: 'smooth' }});
        }} else if (e.key === 'ArrowLeft') {{
          carousel.scrollBy({{ left: -(cardWidth + 16), behavior: 'smooth' }});
        }}
      }});
    }}

    function filterCategory(cat) {{
      currentCategory = cat;
      const chips = document.querySelectorAll('.filter-chip');
      chips.forEach(chip => {{
        const text = chip.innerText.toLowerCase();
        const isActive = (cat === 'ALL' && text.includes('all')) || 
                         (cat !== 'ALL' && text.includes(cat.toLowerCase().split(' ')[0]));
        if (isActive) {{
          chip.classList.add('active');
          chip.setAttribute('aria-selected', 'true');
          // Smooth scroll active chip into view inside scroll container
          const scrollWrap = chip.closest('.filter-chips-scroll-wrap');
          if (scrollWrap) {{
            const chipLeft = chip.offsetLeft;
            const chipWidth = chip.offsetWidth;
            const wrapWidth = scrollWrap.offsetWidth;
            scrollWrap.scrollTo({{
              left: chipLeft - (wrapWidth / 2) + (chipWidth / 2),
              behavior: 'smooth'
            }});
          }}
        }} else {{
          chip.classList.remove('active');
          chip.setAttribute('aria-selected', 'false');
        }}
      }});
      renderProducts();
    }}

    function sortProducts(criteria) {{
      currentSort = criteria;
      renderProducts();
    }}

    function renderProducts() {{
      const container = document.getElementById('productGridContainer');
      if (!container) return;

      let filtered = ALL_PRODUCTS.filter(p => {{
        if (currentCategory === 'ALL') return true;
        return p.category === currentCategory;
      }});


      const countEl = document.getElementById('catalogueProductCount');
      if (countEl) {{
        countEl.textContent = filtered.length;
      }}
      if (currentSort === 'price-low') {{
        filtered.sort((a, b) => a.price - b.price);
      }} else if (currentSort === 'price-high') {{
        filtered.sort((a, b) => b.price - a.price);
      }} else if (currentSort === 'name') {{
        filtered.sort((a, b) => a.name.localeCompare(b.name));
      }}

      let html = '';
      filtered.forEach(p => {{
        const imgSrc = PRODUCT_IMAGES[p.id] || CATEGORY_IMAGES[p.category] || '';
        const saleBadge = p.discount_tag ? `<span class="badge-sale">${{p.discount_tag}}</span>` : '';
        const origPrice = p.original_price > p.price ? `<span class="price-original">₹${{p.original_price}}</span>` : '';
        
        let dimText = 'Dimensions are displayed only where verified product data is available.';
        if (p.dimensions && p.dimensions.trim() !== '' && p.dimensions !== 'NOT_APPLICABLE') {{
          dimText = `Verified size: ${{p.dimensions}}`;
        }}

        html += `
          <div class="product-card" data-id="${{p.id}}">
            <div class="product-thumb-wrap" onclick="openPdpModal('${{p.id}}')">
              <img src="${{imgSrc}}" alt="${{p.name}}" class="product-thumb-img" loading="lazy">
              <div class="product-badge-wrap">
                ${{saleBadge}}
                <span class="badge-cat">${{p.category}}</span>
              </div>
            </div>
            <div class="product-info">
              <h4 class="product-name" onclick="openPdpModal('${{p.id}}')">${{p.name}}</h4>
              <p class="product-dimensions-note">${{dimText}}</p>
              <div class="product-price-row">
                <span class="price-current">₹${{p.price}}</span>
                ${{origPrice}}
              </div>
              <div class="product-actions">
                <button class="btn-quick-order" onclick="directOrder('${{p.id}}')">WhatsApp</button>
                <button class="btn-add-cart" onclick="addToCart('${{p.id}}')" title="Add to Bag">🛍️</button>
              </div>
            </div>
          </div>
        `;
      }});

      container.innerHTML = html;
    }}

        // ==========================================================================
    // LUXURY PDP INTERACTION SYSTEM (GALLERY, OPTIONS, ZOOM & WHATSAPP)
    // ==========================================================================
    let currentPdpProduct = null;
    let currentGalleryImages = [];
    let currentGalleryIndex = 0;
    let currentPdpQty = 1;
    let currentPdpScent = 'French Lavender';

    function selectPdpScent(scent) {{
      currentPdpScent = scent;
      const label = document.getElementById('pdpCurrentScentLabel');
      if (label) label.innerText = scent;
      const chips = document.querySelectorAll('#pdpScentChips .pdp-option-chip');
      chips.forEach(c => {{
        if (c.innerText.trim() === scent) {{
          c.classList.add('selected');
        }} else {{
          c.classList.remove('selected');
        }}
      }});
    }}

    function togglePdpAccordion(id) {{
      const el = document.getElementById(id);
      if (el) el.classList.toggle('open');
    }}

    function setGalleryImage(index) {{
      if (!currentGalleryImages || currentGalleryImages.length === 0) return;
      if (index < 0) index = currentGalleryImages.length - 1;
      if (index >= currentGalleryImages.length) index = 0;
      currentGalleryIndex = index;

      const mainImg = document.getElementById('pdpModalImg');
      if (mainImg) {{
        mainImg.classList.remove('zoomed');
        mainImg.src = currentGalleryImages[currentGalleryIndex];
      }}

      // Update thumbnails
      const thumbs = document.querySelectorAll('.pdp-thumb-item');
      thumbs.forEach((th, idx) => {{
        if (idx === currentGalleryIndex) {{
          th.classList.add('active');
          th.scrollIntoView({{ behavior: 'smooth', block: 'nearest', inline: 'center' }});
        }} else {{
          th.classList.remove('active');
        }}
      }});

      // Update dots
      const dots = document.querySelectorAll('.pdp-dot');
      dots.forEach((dot, idx) => {{
        if (idx === currentGalleryIndex) {{
          dot.classList.add('active');
        }} else {{
          dot.classList.remove('active');
        }}
      }});
    }}

    function openPdpModal(id) {{
      const p = ALL_PRODUCTS.find(item => item.id === id);
      if (!p) return;
      currentPdpProduct = p;
      currentPdpQty = 1;

      // Populate text details
      document.getElementById('pdpModalCategory').innerText = p.category || 'Luxury Soy';
      document.getElementById('pdpModalTitle').innerText = p.name;
      document.getElementById('pdpModalPrice').innerText = `₹${{p.price}}`;

      const origEl = document.getElementById('pdpModalOriginalPrice');
      const discountEl = document.getElementById('pdpModalDiscountTag');
      if (p.original_price > p.price) {{
        origEl.innerText = `₹${{p.original_price}}`;
        origEl.style.display = 'inline';
        const percent = Math.round(((p.original_price - p.price) / p.original_price) * 100);
        discountEl.innerText = `Save ${{percent}}%`;
        discountEl.style.display = 'inline-block';
      }} else {{
        origEl.style.display = 'none';
        discountEl.style.display = 'none';
      }}

      document.getElementById('pdpModalDesc').innerText = p.description || 'Mindfully hand-poured in artisanal small batches using pure botanical soy wax.';
      document.getElementById('pdpModalWeight').innerText = p.weight_grams ? `${{p.weight_grams}} grams` : 'Standard Studio Batch (approx 120-160g)';

      const dimRow = document.getElementById('pdpDimRow');
      const dimVal = document.getElementById('pdpModalDim');
      if (p.dimensions && p.dimensions.trim() !== '' && p.dimensions !== 'NOT_APPLICABLE') {{
        dimVal.innerText = p.dimensions;
        dimRow.style.display = 'flex';
      }} else {{
        dimVal.innerText = 'Handcrafted artisan proportions';
        dimRow.style.display = 'flex';
      }}

      const personalVal = document.getElementById('pdpModalPersonalization');
      if (personalVal) {{
        personalVal.innerText = p.personalization === 'TRUE' ? 'Available upon request (Complimentary)' : 'Standard Studio Finish';
      }}

      // Quantity reset
      const qtyVal = document.getElementById('pdpQtyVal');
      if (qtyVal) qtyVal.innerText = '1';

      // Setup Gallery Images
      const primary = PRODUCT_IMAGES[p.id] || CATEGORY_IMAGES[p.category] || '';
      let gallery = PRODUCT_GALLERIES[p.id] || [];
      if (!gallery || gallery.length === 0) {{
        gallery = primary ? [primary] : [];
      }}
      currentGalleryImages = gallery;
      currentGalleryIndex = 0;

      // Build Thumbnails and Dots
      const thumbStrip = document.getElementById('pdpThumbStrip');
      const dotsContainer = document.getElementById('pdpPaginationDots');
      thumbStrip.innerHTML = '';
      dotsContainer.innerHTML = '';

      const prevBtn = document.getElementById('pdpGalleryPrev');
      const nextBtn = document.getElementById('pdpGalleryNext');

      if (currentGalleryImages.length > 1) {{
        prevBtn.style.display = 'flex';
        nextBtn.style.display = 'flex';

        currentGalleryImages.forEach((imgSrc, idx) => {{
          // Thumbnail
          const thumb = document.createElement('div');
          thumb.className = `pdp-thumb-item ${{idx === 0 ? 'active' : ''}}`;
          thumb.innerHTML = `<img src="${{imgSrc}}" alt="${{p.name}} preview ${{idx+1}}">`;
          thumb.onclick = () => setGalleryImage(idx);
          thumbStrip.appendChild(thumb);

          // Dot
          const dot = document.createElement('span');
          dot.className = `pdp-dot ${{idx === 0 ? 'active' : ''}}`;
          dot.onclick = () => setGalleryImage(idx);
          dotsContainer.appendChild(dot);
        }});
      }} else {{
        prevBtn.style.display = 'none';
        nextBtn.style.display = 'none';
      }}

      setGalleryImage(0);

      // Buttons Binding
      const orderBtn = document.getElementById('pdpModalOrderBtn');
      orderBtn.onclick = () => {{
        const text = encodeURIComponent(`Hello Flaura! I would like to order:
• Product: ${{p.name}} (ID: ${{p.id}})
• Quantity: ${{currentPdpQty}}
• Scent: ${{currentPdpScent}}
• Unit Price: ₹${{p.price}} (Total: ₹${{p.price * currentPdpQty}})
• Category: ${{p.category}}

Please confirm availability and dispatch timeline.`);
        window.open(`https://wa.me/919999217589?text=${{text}}`, '_blank');
      }};

      const addBagBtn = document.getElementById('pdpModalAddBagBtn');
      addBagBtn.onclick = () => {{
        for (let i = 0; i < currentPdpQty; i++) {{
          addToCart(p.id);
        }}
        closePdpModal();
      }};

      // Open Modal & lock background scroll
      document.getElementById('pdpOverlay').classList.add('open');
      document.body.style.overflow = 'hidden';
    }}

    function closePdpModal() {{
      const overlay = document.getElementById('pdpOverlay');
      if (overlay) overlay.classList.remove('open');
      document.body.style.overflow = '';
      const mainImg = document.getElementById('pdpModalImg');
      if (mainImg) mainImg.classList.remove('zoomed');
    }}

    // Initialize PDP Listeners on load
    function initPdpSystem() {{
      const closeBtn = document.getElementById('pdpCloseBtn');
      const overlay = document.getElementById('pdpOverlay');
      if (closeBtn) closeBtn.addEventListener('click', closePdpModal);
      if (overlay) {{
        overlay.addEventListener('click', (e) => {{
          if (e.target.id === 'pdpOverlay') closePdpModal();
        }});
      }}

      // Prev / Next gallery
      const prevBtn = document.getElementById('pdpGalleryPrev');
      const nextBtn = document.getElementById('pdpGalleryNext');
      if (prevBtn) prevBtn.addEventListener('click', (e) => {{ e.stopPropagation(); setGalleryImage(currentGalleryIndex - 1); }});
      if (nextBtn) nextBtn.addEventListener('click', (e) => {{ e.stopPropagation(); setGalleryImage(currentGalleryIndex + 1); }});

      // Image Zoom toggle
      const mainImg = document.getElementById('pdpModalImg');
      if (mainImg) {{
        mainImg.addEventListener('click', () => {{
          mainImg.classList.toggle('zoomed');
        }});
      }}

      // Quantity stepper
      const qtyMinus = document.getElementById('pdpQtyMinus');
      const qtyPlus = document.getElementById('pdpQtyPlus');
      const qtyVal = document.getElementById('pdpQtyVal');
      if (qtyMinus && qtyPlus && qtyVal) {{
        qtyMinus.addEventListener('click', () => {{
          if (currentPdpQty > 1) {{
            currentPdpQty -= 1;
            qtyVal.innerText = currentPdpQty;
          }}
        }});
        qtyPlus.addEventListener('click', () => {{
          if (currentPdpQty < 20) {{
            currentPdpQty += 1;
            qtyVal.innerText = currentPdpQty;
          }}
        }});
      }}

      // Mobile Touch Swipe on Main Stage
      const stage = document.getElementById('pdpMainStage');
      if (stage) {{
        let touchStartX = 0;
        let touchEndX = 0;
        stage.addEventListener('touchstart', (e) => {{
          touchStartX = e.changedTouches[0].screenX;
        }}, {{ passive: true }});
        stage.addEventListener('touchend', (e) => {{
          touchEndX = e.changedTouches[0].screenX;
          const diff = touchEndX - touchStartX;
          if (Math.abs(diff) > 40) {{
            if (diff < 0) {{
              setGalleryImage(currentGalleryIndex + 1); // swipe left -> next
            }} else {{
              setGalleryImage(currentGalleryIndex - 1); // swipe right -> prev
            }}
          }}
        }}, {{ passive: true }});
      }}

      // Keyboard Esc to close & Arrow keys for gallery
      window.addEventListener('keydown', (e) => {{
        if (!document.getElementById('pdpOverlay').classList.contains('open')) return;
        if (e.key === 'Escape') closePdpModal();
        if (e.key === 'ArrowLeft') setGalleryImage(currentGalleryIndex - 1);
        if (e.key === 'ArrowRight') setGalleryImage(currentGalleryIndex + 1);
      }});
    }}

    function initCart() {{
      document.getElementById('cartOpenBtn').addEventListener('click', openCart);
      document.getElementById('cartCloseBtn').addEventListener('click', closeCart);
      document.getElementById('cartOverlay').addEventListener('click', closeCart);
    }}

    function openCart() {{
      document.getElementById('cartDrawer').classList.add('open');
      document.getElementById('cartOverlay').classList.add('open');
      renderCart();
    }}

    function closeCart() {{
      document.getElementById('cartDrawer').classList.remove('open');
      document.getElementById('cartOverlay').classList.remove('open');
    }}

    function addToCart(id) {{
      const p = ALL_PRODUCTS.find(item => item.id === id);
      if (!p) return;

      const existing = cart.find(item => item.id === id);
      if (existing) {{
        existing.qty += 1;
      }} else {{
        cart.push({{ ...p, qty: 1 }});
      }}
      updateCartBadge();
      openCart();
    }}

    function updateQty(id, delta) {{
      const item = cart.find(i => i.id === id);
      if (!item) return;
      item.qty += delta;
      if (item.qty <= 0) {{
        cart = cart.filter(i => i.id !== id);
      }}
      updateCartBadge();
      renderCart();
    }}

    function updateCartBadge() {{
      const count = cart.reduce((sum, item) => sum + item.qty, 0);
      const topBadge = document.getElementById('cartBadgeCount');
      if (topBadge) topBadge.innerText = count;
      const dockCount = document.getElementById('mobileDockCartCount');
      if (dockCount) {{
        dockCount.innerText = count;
        if (count > 0) {{
          dockCount.classList.add('visible');
        }} else {{
          dockCount.classList.remove('visible');
        }}
      }}
    }}

    function renderCart() {{
      const list = document.getElementById('cartItemsList');
      if (cart.length === 0) {{
        list.innerHTML = `
          <div class="cart-empty-state">
            <span style="font-size:36px;">🕯️</span>
            <p>Your sanctuary bag is empty.</p>
            <p style="font-size:12px; color:var(--mocha);">Select any creation from our 70 hand-poured candles to begin.</p>
          </div>
        `;
        document.getElementById('cartSubtotalVal').innerText = '₹0';
        return;
      }}

      let subtotal = 0;
      let html = '';
      cart.forEach(item => {{
        subtotal += item.price * item.qty;
        const imgSrc = PRODUCT_IMAGES[item.id] || CATEGORY_IMAGES[item.category] || '';
        html += `
          <div class="cart-item-row">
            <img src="${{imgSrc}}" alt="${{item.name}}" class="cart-item-img">
            <div class="cart-item-details">
              <div class="cart-item-title">${{item.name}}</div>
              <div class="cart-item-price">₹${{item.price}}</div>
              <div class="cart-item-actions">
                <div class="qty-stepper">
                  <button class="qty-btn" onclick="updateQty('${{item.id}}', -1)">-</button>
                  <span class="qty-val">${{item.qty}}</span>
                  <button class="qty-btn" onclick="updateQty('${{item.id}}', 1)">+</button>
                </div>
                <button class="remove-btn" onclick="updateQty('${{item.id}}', -${{item.qty}})">Remove</button>
              </div>
            </div>
          </div>
        `;
      }});

      list.innerHTML = html;
      document.getElementById('cartSubtotalVal').innerText = `₹${{subtotal}}`;
    }}

    function directOrder(id) {{
      const p = ALL_PRODUCTS.find(item => item.id === id);
      if (!p) return;
      const text = encodeURIComponent(`Hello Flaura! I would like to order:\\n\\n• Product: ${{p.name}} (ID: ${{p.id}})\\n• Price: ₹${{p.price}}\\n• Category: ${{p.category}}\\n\\nPlease confirm delivery availability.`);
      window.open(`https://wa.me/919999217589?text=${{text}}`, '_blank');
    }}

    function checkoutOnWhatsApp() {{
      if (cart.length === 0) return;
      let msg = 'Hello Flaura Studio! I would like to order the following items from the sanctuary storefront:\\n\\n';
      let subtotal = 0;
      cart.forEach((item, idx) => {{
        subtotal += item.price * item.qty;
        msg += `${{idx + 1}}. ${{item.name}} x ${{item.qty}} — ₹${{item.price * item.qty}}\\n`;
      }});
      msg += `\\nSubtotal: ₹${{subtotal}}\\n`;
      msg += (subtotal >= 999) ? 'Free Shipping Applied!\\n' : 'Shipping: As applicable\\n';
      msg += '\\nPlease provide payment details and estimated dispatch timeline.';

      window.open(`https://wa.me/919999217589?text=${{encodeURIComponent(msg)}}`, '_blank');
    }}

    function initMobileMenu() {{
      const openBtn = document.getElementById('mobileMenuOpenBtn');
      const closeBtn = document.getElementById('mobileMenuCloseBtn');
      const overlay = document.getElementById('mobileDrawerOverlay');
      if (openBtn) openBtn.addEventListener('click', openMobileMenu);
      if (closeBtn) closeBtn.addEventListener('click', closeMobileMenu);
      if (overlay) overlay.addEventListener('click', closeMobileMenu);
    }}

    function openMobileMenu() {{
      document.getElementById('mobileDrawer').classList.add('open');
      document.getElementById('mobileDrawerOverlay').classList.add('open');
    }}

    function closeMobileMenu() {{
      document.getElementById('mobileDrawer').classList.remove('open');
      document.getElementById('mobileDrawerOverlay').classList.remove('open');
    }}
  
    // Mobile Bottom Nav Active State Management
    function initMobileDockNav() {{
      const dockBtns = document.querySelectorAll('.dock-btn');
      dockBtns.forEach(btn => {{
        btn.addEventListener('click', () => {{
          if (btn.id === 'dockBtnConcierge') return; // WhatsApp opens external
          dockBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
        }});
      }});

      // Update active on scroll between hero and catalogue
      window.addEventListener('scroll', () => {{
        const catalogueEl = document.getElementById('catalogue');
        if (!catalogueEl) return;
        const rect = catalogueEl.getBoundingClientRect();
        const homeBtn = document.getElementById('dockBtnHome');
        const shopBtn = document.getElementById('dockBtnShop');
        if (!homeBtn || !shopBtn) return;
        if (rect.top <= window.innerHeight * 0.4 && rect.bottom >= 100) {{
          homeBtn.classList.remove('active');
          shopBtn.classList.add('active');
        }} else if (window.scrollY < 300) {{
          shopBtn.classList.remove('active');
          homeBtn.classList.add('active');
        }}
      }}, {{ passive: true }});
    }}
</script>
</body>
</html>
"""

    with open(OUTPUT_HTML_1, "w", encoding="utf-8") as f:
        f.write(html_content)
        
    with open(OUTPUT_HTML_2, "w", encoding="utf-8") as f:
        f.write(html_content)

    print(f"Successfully generated:")
    print(f"1. {OUTPUT_HTML_1} ({os.path.getsize(OUTPUT_HTML_1)/1024:.2f} KB)")
    print(f"2. {OUTPUT_HTML_2} ({os.path.getsize(OUTPUT_HTML_2)/1024:.2f} KB)")

if __name__ == "__main__":
    build_storefront()
