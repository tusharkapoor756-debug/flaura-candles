import os
import json
import base64
import mimetypes

# Ensure standard MIME types are registered
mimetypes.add_type('image/webp', '.webp')
mimetypes.add_type('image/avif', '.avif')
mimetypes.add_type('image/jpeg', '.jpg')
mimetypes.add_type('image/jpeg', '.jpeg')
mimetypes.add_type('image/png', '.png')

def get_mime_type_from_bytes(data):
    """
    Inspects actual magic bytes (file signature) to accurately determine image MIME type.
    Never relies solely on file extensions.
    """
    if len(data) >= 3 and data[:3] == b'\xff\xd8\xff':
        return 'image/jpeg'
    if len(data) >= 8 and data[:8] == b'\x89PNG\r\n\x1a\n':
        return 'image/png'
    if len(data) >= 12 and data[:4] == b'RIFF' and data[8:12] == b'WEBP':
        return 'image/webp'
    if len(data) >= 12 and data[4:8] == b'ftyp' and data[8:12] in (b'avif', b'avis'):
        return 'image/avif'
    return 'application/octet-stream'

def run():
    base_dir = r'C:\Users\Tushar kapoor\Desktop\FLAURA-PROJECT'
    img_dir = os.path.join(base_dir, '02-PRODUCT-IMAGES')
    logo_path = os.path.join(base_dir, '01-BRAND-ASSETS', 'Logo', 'flaura_logo.png')
    showcase_path = os.path.join(base_dir, '08-PROJECT-DOCUMENTATION', 'PHASE-3-DESIGN-CONCEPTS', 'verified_showcase_data.json')
    output_html_path = os.path.join(base_dir, '08-PROJECT-DOCUMENTATION', 'PHASE-3-DESIGN-CONCEPTS', 'CLIENT-VISUAL-PRESENTATION.html')

    with open(showcase_path, 'r', encoding='utf-8') as f:
        showcase = json.load(f)

    def encode_img(rel_path):
        p = os.path.join(img_dir, rel_path)
        if os.path.exists(p):
            with open(p, 'rb') as f:
                data = f.read()
            mime = get_mime_type_from_bytes(data)
            return f'data:{mime};base64,' + base64.b64encode(data).decode('ascii')
        return ''

    img_map = {}
    for item in showcase:
        if item['image']:
            img_map[item['id']] = encode_img(item['image'])

    logo_b64 = ''
    if os.path.exists(logo_path):
        with open(logo_path, 'rb') as f:
            logo_data = f.read()
            logo_mime = get_mime_type_from_bytes(logo_data)
            logo_b64 = f'data:{logo_mime};base64,' + base64.b64encode(logo_data).decode('ascii')

    bubble_tray = next((item for item in showcase if item['name'] == 'Bubble Tray'), showcase[3])
    bouquet = next((item for item in showcase if item['name'] == 'Floral Soy Candle in Reusable Ceramic Bowl'), showcase[4])
    sculpture = next((item for item in showcase if item['name'] == 'Bubble Candle'), showcase[2])
    jar = next((item for item in showcase if item['name'] == 'Daisy Jar Candle'), showcase[6])
    cake = next((item for item in showcase if item['name'] == 'Birthday Cake Candle'), showcase[1])
    tea_light = next((item for item in showcase if item['name'] == 'Acrylic T Light Candle (Set of 10)'), showcase[0])
    urli = next((item for item in showcase if item['name'] == 'Flower Urli'), showcase[5])
    sachet = next((item for item in showcase if item['name'] == 'Soy Wax Scented Sachets'), showcase[7])
    pillar = next((item for item in showcase if item['name'] == 'Twisted Rope Pillar candle'), showcase[8])

    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Flaura Scented Candles — Executive Visual Design Presentation</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&family=Jost:ital,wght@0,300..700;1,300..700&display=swap" rel="stylesheet">
  <style>
    :root {{
      --ink: #241a12;
      --cream: #f6efe4;
      --paper: #fbf8f2;
      --wax: #fffcf7;
      --gold: #c7a45b;
      --gold-light: #dfc892;
      --mocha: #a2825c;
      --marigold: #e2952b;
      --border: rgba(36, 26, 18, 0.12);
      --border-dark: rgba(36, 26, 18, 0.22);
      --shadow-sm: 0 2px 8px rgba(36, 26, 18, 0.06);
      --shadow-md: 0 8px 24px rgba(36, 26, 18, 0.08);
      --shadow-lg: 0 16px 48px rgba(36, 26, 18, 0.12);
      --radius-sm: 6px;
      --radius-md: 12px;
      --radius-lg: 20px;
    }}

    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{
      font-family: 'Jost', sans-serif;
      background-color: var(--paper);
      color: var(--ink);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }}

    h1, h2, h3, h4, .serif {{ font-family: 'Fraunces', serif; font-weight: 500; }}

    /* Layout & Navigation */
    .app-container {{
      display: flex;
      min-height: 100vh;
    }}

    .sidebar {{
      width: 320px;
      background: var(--ink);
      color: var(--cream);
      padding: 32px 24px;
      position: fixed;
      top: 0;
      bottom: 0;
      overflow-y: auto;
      z-index: 100;
      box-shadow: var(--shadow-lg);
    }}

    .sidebar-brand {{
      display: flex;
      align-items: center;
      gap: 14px;
      padding-bottom: 24px;
      border-bottom: 1px solid rgba(246, 239, 228, 0.15);
      margin-bottom: 28px;
    }}

    .sidebar-logo {{
      width: 44px;
      height: 44px;
      object-fit: contain;
      border-radius: 50%;
      background: var(--cream);
      padding: 4px;
    }}

    .sidebar-title {{
      font-size: 1.25rem;
      color: var(--cream);
      letter-spacing: 0.5px;
    }}

    .sidebar-sub {{
      font-size: 0.75rem;
      color: var(--gold);
      text-transform: uppercase;
      letter-spacing: 1px;
      font-weight: 600;
    }}

    .nav-section-title {{
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: rgba(246, 239, 228, 0.5);
      margin: 20px 0 10px 12px;
      font-weight: 600;
    }}

    .nav-item {{
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      color: rgba(246, 239, 228, 0.85);
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 400;
      transition: all 0.2s ease;
      cursor: pointer;
      margin-bottom: 4px;
    }}

    .nav-item:hover, .nav-item.active {{
      background: rgba(199, 164, 91, 0.18);
      color: var(--gold-light);
      transform: translateX(4px);
    }}

    .nav-item.active {{
      font-weight: 600;
      border-left: 3px solid var(--gold);
    }}

    .main-content {{
      margin-left: 320px;
      flex: 1;
      padding: 48px 56px;
      max-width: 1360px;
    }}

    /* Presentation Notice Box */
    .pres-notice-bar {{
      background: #fdf6ea;
      border: 1px solid #fae2b8;
      border-radius: var(--radius-md);
      padding: 16px 20px;
      margin-bottom: 32px;
      display: flex;
      align-items: flex-start;
      gap: 14px;
      font-size: 0.88rem;
      color: #784804;
    }}

    .pres-notice-icon {{
      font-size: 1.3rem;
      line-height: 1;
    }}

    /* Presentation Header */
    .pres-header {{
      background: linear-gradient(135deg, var(--ink) 0%, #3a2b1f 100%);
      color: var(--cream);
      padding: 48px;
      border-radius: var(--radius-lg);
      margin-bottom: 48px;
      position: relative;
      overflow: hidden;
      box-shadow: var(--shadow-md);
    }}

    .pres-header::after {{
      content: '';
      position: absolute;
      top: -50%;
      right: -10%;
      width: 400px;
      height: 400px;
      background: radial-gradient(circle, rgba(199, 164, 91, 0.15) 0%, transparent 70%);
      border-radius: 50%;
    }}

    .pres-badge {{
      display: inline-block;
      padding: 6px 14px;
      background: rgba(199, 164, 91, 0.2);
      border: 1px solid var(--gold);
      border-radius: 50px;
      color: var(--gold);
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 1px;
      text-transform: uppercase;
      margin-bottom: 16px;
    }}

    .pres-title {{
      font-size: 2.8rem;
      line-height: 1.15;
      margin-bottom: 16px;
      color: var(--wax);
    }}

    .pres-desc {{
      font-size: 1.15rem;
      color: rgba(246, 239, 228, 0.9);
      max-width: 860px;
      line-height: 1.7;
    }}

    /* Screen Concept Card */
    .concept-card {{
      background: var(--wax);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      padding: 40px;
      margin-bottom: 56px;
      box-shadow: var(--shadow-sm);
      scroll-margin-top: 32px;
    }}

    .concept-header {{
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--border);
    }}

    .concept-tag {{
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-weight: 700;
      color: var(--mocha);
      margin-bottom: 6px;
    }}

    .concept-title {{
      font-size: 2rem;
      color: var(--ink);
    }}

    .concept-pills {{
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }}

    .concept-pill {{
      padding: 6px 14px;
      border-radius: 50px;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.5px;
    }}

    .pill-confirmed {{
      background: #eef6ec;
      color: #2b6e22;
      border: 1px solid #c2e2ba;
    }}

    .pill-proposed {{
      background: #fdf6ea;
      color: #9c620c;
      border: 1px solid #fae2b8;
    }}

    .pill-sample {{
      background: #f1f5f9;
      color: #475569;
      border: 1px solid #cbd5e1;
    }}

    /* Structured Explanation Grid (4 Sections per Screen) */
    .biz-grid-4 {{
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 16px;
      margin-bottom: 28px;
    }}

    .biz-card-item {{
      padding: 18px 20px;
      border-radius: var(--radius-md);
      font-size: 0.92rem;
      line-height: 1.55;
    }}

    .biz-card-see {{
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      color: #1e293b;
    }}

    .biz-card-problem {{
      background: #fff5f5;
      border: 1px solid #fed7d7;
      color: #742a2a;
    }}

    .biz-card-benefit {{
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      color: #14532d;
    }}

    .biz-card-approval {{
      background: #fdfaf3;
      border: 1px solid #fae2b8;
      color: #7c4a03;
    }}

    .biz-card-item h4 {{
      font-size: 0.82rem;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 700;
    }}

    .biz-card-see h4 {{ color: #0f172a; }}
    .biz-card-problem h4 {{ color: #9b2c2c; }}
    .biz-card-benefit h4 {{ color: #166534; }}
    .biz-card-approval h4 {{ color: #9a5b04; }}

    /* Mockup Frame Container */
    .mockup-frame {{
      background: var(--paper);
      border: 1px solid var(--border-dark);
      border-radius: var(--radius-md);
      overflow: hidden;
      box-shadow: var(--shadow-md);
      position: relative;
    }}

    .sample-watermark {{
      position: absolute;
      top: 14px;
      right: 18px;
      background: rgba(36, 26, 18, 0.85);
      color: #dfc892;
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      z-index: 20;
    }}

    .frame-bar {{
      background: #eee8de;
      padding: 12px 18px;
      display: flex;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid var(--border);
    }}

    .window-dots {{
      display: flex;
      gap: 6px;
    }}

    .window-dots span {{
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #d6cdbd;
    }}

    .url-bar {{
      flex: 1;
      background: white;
      padding: 5px 14px;
      border-radius: 20px;
      font-size: 0.75rem;
      color: #756a5e;
      border: 1px solid var(--border);
      text-align: center;
      letter-spacing: 0.3px;
    }}

    /* STOREFRONT UI SIMULATION STYLES */
    .ui-storefront {{
      background: var(--wax);
      color: var(--ink);
    }}

    /* Top Announcement Bar */
    .ui-announcement {{
      background: var(--ink);
      color: var(--gold-light);
      padding: 8px 16px;
      font-size: 0.75rem;
      text-align: center;
      letter-spacing: 0.5px;
      font-weight: 500;
    }}

    .ui-tag-pill {{
      display: inline-block;
      font-size: 0.65rem;
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: 600;
      text-transform: uppercase;
      margin-left: 6px;
    }}

    .tag-prop {{
      background: rgba(199, 164, 91, 0.25);
      color: var(--gold-light);
    }}

    /* Header Nav */
    .ui-header {{
      padding: 16px 32px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid var(--border);
      background: var(--wax);
    }}

    .ui-brand {{
      display: flex;
      align-items: center;
      gap: 10px;
    }}

    .ui-logo {{
      width: 34px;
      height: 34px;
      border-radius: 50%;
    }}

    .ui-brand-text {{
      font-family: 'Fraunces', serif;
      font-size: 1.3rem;
      letter-spacing: 0.5px;
      font-weight: 600;
    }}

    .ui-nav-links {{
      display: flex;
      gap: 28px;
      list-style: none;
      font-size: 0.85rem;
      font-weight: 500;
    }}

    .ui-nav-links a {{
      color: var(--ink);
      text-decoration: none;
    }}

    .ui-nav-links a.active {{
      color: var(--gold);
      border-bottom: 2px solid var(--gold);
      padding-bottom: 4px;
    }}

    .ui-header-actions {{
      display: flex;
      align-items: center;
      gap: 16px;
    }}

    .btn-cart {{
      background: var(--ink);
      color: var(--cream);
      border: none;
      padding: 8px 16px;
      border-radius: 50px;
      font-size: 0.8rem;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
    }}

    .cart-badge {{
      background: var(--gold);
      color: var(--ink);
      padding: 2px 7px;
      border-radius: 10px;
      font-weight: 700;
      font-size: 0.7rem;
    }}

    /* Hero Section */
    .ui-hero {{
      padding: 56px 40px;
      background: linear-gradient(135deg, var(--cream) 0%, #efe5d6 100%);
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 40px;
      align-items: center;
    }}

    .ui-hero-eyebrow {{
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: var(--mocha);
      font-weight: 600;
      margin-bottom: 12px;
    }}

    .ui-hero-title {{
      font-size: 2.6rem;
      line-height: 1.15;
      margin-bottom: 18px;
      color: var(--ink);
    }}

    .ui-hero-sub {{
      font-size: 1rem;
      color: #635345;
      margin-bottom: 28px;
      max-width: 480px;
      line-height: 1.6;
    }}

    .btn-hero-wa {{
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: #1e7e34;
      color: white;
      padding: 14px 28px;
      border-radius: 50px;
      font-weight: 600;
      font-size: 0.95rem;
      text-decoration: none;
      box-shadow: 0 4px 14px rgba(30, 126, 52, 0.25);
    }}

    .btn-hero-shop {{
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: transparent;
      color: var(--ink);
      border: 1px solid var(--ink);
      padding: 14px 24px;
      border-radius: 50px;
      font-weight: 500;
      font-size: 0.95rem;
      margin-left: 12px;
      text-decoration: none;
    }}

    .ui-hero-card {{
      background: white;
      padding: 16px;
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-md);
      text-align: center;
    }}

    .ui-hero-img {{
      width: 100%;
      height: 320px;
      object-fit: cover;
      border-radius: var(--radius-sm);
      margin-bottom: 14px;
    }}

    /* Product Grid */
    .ui-grid-section {{
      padding: 48px 36px;
    }}

    .ui-section-header {{
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-bottom: 28px;
    }}

    .ui-section-title {{
      font-size: 1.8rem;
    }}

    .ui-section-subtitle {{
      color: #7a6a5a;
      font-size: 0.9rem;
    }}

    .ui-cards-grid {{
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 24px;
    }}

    .ui-card {{
      background: white;
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }}

    .ui-card:hover {{
      transform: translateY(-4px);
      box-shadow: var(--shadow-md);
    }}

    .ui-card-img-wrap {{
      position: relative;
      height: 220px;
      overflow: hidden;
      background: var(--paper);
    }}

    .ui-card-img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
    }}

    .ui-badge-discount {{
      position: absolute;
      top: 10px;
      left: 10px;
      background: var(--ink);
      color: var(--gold-light);
      font-size: 0.65rem;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 4px;
      letter-spacing: 0.5px;
    }}

    .ui-card-body {{
      padding: 16px;
      flex: 1;
      display: flex;
      flex-direction: column;
    }}

    .ui-card-cat {{
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--mocha);
      font-weight: 600;
      margin-bottom: 4px;
    }}

    .ui-card-title {{
      font-size: 1rem;
      font-weight: 600;
      margin-bottom: 8px;
      line-height: 1.3;
    }}

    .ui-card-price-row {{
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin-top: auto;
      margin-bottom: 14px;
    }}

    .ui-price {{
      font-weight: 700;
      font-size: 1.15rem;
      color: var(--ink);
    }}

    .ui-mrp {{
      font-size: 0.85rem;
      color: #9c8e7e;
      text-decoration: line-through;
    }}

    .btn-card-wa {{
      width: 100%;
      background: #f0f7f1;
      color: #1e7e34;
      border: 1px solid #c3e6cb;
      padding: 9px;
      border-radius: var(--radius-sm);
      font-weight: 600;
      font-size: 0.8rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      text-decoration: none;
    }}

    .btn-card-wa:hover {{
      background: #1e7e34;
      color: white;
    }}

    /* Product Detail Page View */
    .ui-pdp-layout {{
      display: grid;
      grid-template-columns: 1fr 1.1fr;
      gap: 48px;
      padding: 48px 36px;
    }}

    .ui-pdp-gallery {{
      display: flex;
      flex-direction: column;
      gap: 16px;
    }}

    .ui-pdp-main-img {{
      width: 100%;
      height: 480px;
      object-fit: cover;
      border-radius: var(--radius-md);
      border: 1px solid var(--border);
    }}

    .ui-pdp-thumbs {{
      display: flex;
      gap: 12px;
    }}

    .ui-thumb {{
      width: 80px;
      height: 80px;
      border-radius: var(--radius-sm);
      object-fit: cover;
      border: 2px solid var(--border);
      cursor: pointer;
    }}

    .ui-thumb.active {{
      border-color: var(--gold);
    }}

    .ui-pdp-info {{
      display: flex;
      flex-direction: column;
    }}

    .ui-pdp-title {{
      font-size: 2.2rem;
      margin-bottom: 8px;
      line-height: 1.2;
    }}

    .ui-pdp-price-box {{
      display: flex;
      align-items: baseline;
      gap: 12px;
      margin: 16px 0 24px;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--border);
    }}

    .ui-pdp-price {{
      font-size: 1.8rem;
      font-weight: 700;
      color: var(--ink);
    }}

    .ui-pdp-tax {{
      font-size: 0.75rem;
      color: #8c7e6e;
    }}

    .ui-form-group {{
      margin-bottom: 20px;
    }}

    .ui-form-label {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.85rem;
      font-weight: 600;
      margin-bottom: 8px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }}

    .ui-scent-selector {{
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }}

    .scent-pill {{
      padding: 8px 14px;
      border-radius: 30px;
      border: 1px solid var(--border-dark);
      background: white;
      font-size: 0.85rem;
      cursor: pointer;
    }}

    .scent-pill.active {{
      background: var(--ink);
      color: var(--cream);
      border-color: var(--ink);
    }}

    .ui-pdp-btn-wa {{
      background: #1e7e34;
      color: white;
      border: none;
      padding: 16px 32px;
      border-radius: var(--radius-sm);
      font-size: 1.05rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      cursor: pointer;
      margin-top: 16px;
      box-shadow: 0 4px 16px rgba(30, 126, 52, 0.25);
    }}

    .ui-pdp-specs {{
      margin-top: 32px;
      border-top: 1px solid var(--border);
      padding-top: 24px;
    }}

    .spec-row {{
      display: flex;
      padding: 8px 0;
      border-bottom: 1px dashed var(--border);
      font-size: 0.9rem;
    }}

    .spec-label {{
      width: 140px;
      font-weight: 600;
      color: var(--mocha);
    }}

    /* Cart & WhatsApp Flow */
    .flow-diagram {{
      display: flex;
      align-items: stretch;
      gap: 16px;
      margin: 32px 0;
      overflow-x: auto;
      padding-bottom: 12px;
    }}

    .flow-step {{
      flex: 1;
      min-width: 220px;
      background: white;
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      padding: 20px;
      position: relative;
    }}

    .step-num {{
      display: inline-block;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: var(--ink);
      color: var(--gold-light);
      text-align: center;
      line-height: 26px;
      font-size: 0.75rem;
      font-weight: 700;
      margin-bottom: 12px;
    }}

    .step-title {{
      font-size: 1rem;
      font-weight: 600;
      margin-bottom: 6px;
    }}

    .step-desc {{
      font-size: 0.8rem;
      color: #6d5e50;
      line-height: 1.4;
    }}

    .wa-bubble {{
      background: #e7fedb;
      border: 1px solid #c2e2ba;
      border-radius: 12px 12px 12px 0;
      padding: 14px;
      font-family: monospace;
      font-size: 0.8rem;
      color: #14532d;
      margin-top: 12px;
      line-height: 1.5;
    }}

    /* Mobile Frame */
    .mobile-wrapper {{
      display: flex;
      justify-content: center;
      padding: 40px 0;
    }}

    .mobile-device {{
      width: 380px;
      height: 760px;
      background: #000;
      border-radius: 44px;
      padding: 12px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      position: relative;
    }}

    .mobile-screen {{
      width: 100%;
      height: 100%;
      background: var(--paper);
      border-radius: 34px;
      overflow-y: auto;
      position: relative;
      display: flex;
      flex-direction: column;
    }}

    .mobile-notch {{
      width: 130px;
      height: 22px;
      background: #000;
      position: absolute;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      border-bottom-left-radius: 12px;
      border-bottom-right-radius: 12px;
      z-index: 100;
    }}

    .mobile-appbar {{
      padding: 28px 16px 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: var(--wax);
      border-bottom: 1px solid var(--border);
    }}

    .mobile-bottom-bar {{
      position: sticky;
      bottom: 0;
      left: 0;
      right: 0;
      background: white;
      border-top: 1px solid var(--border);
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      padding: 8px 4px;
      text-align: center;
      font-size: 0.65rem;
      font-weight: 500;
      box-shadow: 0 -4px 12px rgba(0,0,0,0.05);
      z-index: 50;
    }}

    .bottom-tab {{
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      color: var(--ink);
      text-decoration: none;
    }}

    .bottom-tab.active {{
      color: var(--gold);
      font-weight: 700;
    }}

    /* Admin Panel Mockups */
    .ui-admin {{
      background: #f8fafc;
      color: #0f172a;
      display: flex;
      min-height: 540px;
    }}

    .admin-nav {{
      width: 220px;
      background: #1e293b;
      color: #cbd5e1;
      padding: 20px 14px;
    }}

    .admin-nav-item {{
      padding: 10px 12px;
      border-radius: 6px;
      font-size: 0.85rem;
      display: flex;
      align-items: center;
      gap: 10px;
      color: #94a3b8;
      cursor: pointer;
      margin-bottom: 4px;
    }}

    .admin-nav-item.active {{
      background: #334155;
      color: white;
      font-weight: 600;
    }}

    .admin-body {{
      flex: 1;
      padding: 28px;
      overflow-x: auto;
    }}

    .kpi-row {{
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 24px;
    }}

    .kpi-card {{
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 18px;
    }}

    .kpi-label {{
      font-size: 0.75rem;
      color: #64748b;
      text-transform: uppercase;
      font-weight: 600;
      margin-bottom: 6px;
    }}

    .kpi-val {{
      font-size: 1.6rem;
      font-weight: 700;
      color: #0f172a;
    }}

    .admin-table {{
      width: 100%;
      border-collapse: collapse;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      font-size: 0.85rem;
      overflow: hidden;
    }}

    .admin-table th {{
      background: #f1f5f9;
      text-align: left;
      padding: 12px 16px;
      font-weight: 600;
      color: #475569;
      border-bottom: 1px solid #e2e8f0;
    }}

    .admin-table td {{
      padding: 12px 16px;
      border-bottom: 1px solid #f1f5f9;
      vertical-align: middle;
    }}

    .status-badge {{
      display: inline-block;
      padding: 3px 8px;
      border-radius: 12px;
      font-size: 0.7rem;
      font-weight: 600;
    }}

    .status-paid {{ background: #dcfce7; color: #15803d; }}
    .status-unpaid {{ background: #fef3c7; color: #b45309; }}
    .status-unfulfilled {{ background: #f1f5f9; color: #475569; }}
    .status-in-progress {{ background: #e0f2fe; color: #0369a1; }}
    .status-dispatched {{ background: #ede9fe; color: #6d28d9; }}
    .status-active {{ background: #dcfce7; color: #15803d; }}

    /* Responsive Presentation */
    @media (max-width: 1024px) {{
      .sidebar {{ display: none; }}
      .main-content {{ margin-left: 0; padding: 24px; }}
      .biz-grid-4 {{ grid-template-columns: 1fr; }}
      .ui-cards-grid {{ grid-template-columns: repeat(2, 1fr); }}
      .ui-pdp-layout {{ grid-template-columns: 1fr; }}
    }}
  </style>
</head>
<body>

<div class="app-container">
  <!-- SIDEBAR NAVIGATION FOR CLIENT REVIEW -->
  <aside class="sidebar">
    <div class="sidebar-brand">
      <img src="{logo_b64}" alt="Flaura Logo" class="sidebar-logo">
      <div>
        <h2 class="sidebar-title">Flaura Studio</h2>
        <span class="sidebar-sub">Design Proposal</span>
      </div>
    </div>

    <div class="nav-section-title">Storefront Concepts</div>
    <a href="#concept-homepage" class="nav-item active">
      <span>🏛️</span> 1. Homepage Showcase
    </a>
    <a href="#concept-catalog" class="nav-item">
      <span>🕯️</span> 2. Category & Collection Browse
    </a>
    <a href="#concept-pdp" class="nav-item">
      <span>✨</span> 3. Product Detail Page (PDP)
    </a>
    <a href="#concept-journey" class="nav-item">
      <span>💬</span> 4. WhatsApp Order Journey
    </a>
    <a href="#concept-mobile" class="nav-item">
      <span>📱</span> 5. Mobile Touch Experience
    </a>

    <div class="nav-section-title">Back-Office Operations</div>
    <a href="#concept-admin-dash" class="nav-item">
      <span>📊</span> 6. Admin Dashboard (Sample)
    </a>
    <a href="#concept-admin-products" class="nav-item">
      <span>🏷️</span> 7. Product Catalogue Manager
    </a>
    <a href="#concept-admin-orders" class="nav-item">
      <span>📦</span> 8. Order & Fulfillment Tracker
    </a>

    <div class="nav-section-title">Strategic Alignment</div>
    <a href="#concept-summary" class="nav-item">
      <span>📋</span> Design Alignment & Gate
    </a>
  </aside>

  <!-- MAIN PRESENTATION BODY -->
  <main class="main-content">

    <!-- CLIENT TRANSPARENCY NOTICE -->
    <div class="pres-notice-bar">
      <span class="pres-notice-icon">ℹ️</span>
      <div>
        <strong>Visual Design Proposal Notice:</strong> This document presents visual design concepts and layout proposals for client discussion. It is <strong>not a functioning website</strong>, and <strong>no changes have been made to the live website or production database</strong>. Release 1 customer ordering is strictly <strong>WhatsApp-only</strong>. All figures in dashboard mockups represent illustrative sample data.
      </div>
    </div>

    <!-- HERO PRESENTATION HEADER -->
    <header class="pres-header">
      <div class="pres-badge">Phase 3 — Visual Design Proposal</div>
      <h1 class="pres-title">Flaura Scented Candles Digital Boutique Concept</h1>
      <p class="pres-desc">
        A visual design presentation prepared for brand owner <strong>Priya Chugh</strong>. 
        This presentation illustrates how structured category navigation, authentic product photography, 
        and an assisted WhatsApp ordering workflow can enhance the customer shopping experience.
      </p>
    </header>

    <!-- SCREEN 1: HOMEPAGE -->
    <section id="concept-homepage" class="concept-card">
      <div class="concept-header">
        <div>
          <div class="concept-tag">Screen 1 of 8</div>
          <h2 class="concept-title">Proposed Homepage Showcase</h2>
        </div>
        <div class="concept-pills">
          <span class="concept-pill pill-confirmed">Release 1 Core Concept</span>
          <span class="concept-pill pill-proposed">Proposed Visual Layout</span>
        </div>
      </div>

      <!-- 4-PART BUSINESS EXPLANATION -->
      <div class="biz-grid-4">
        <div class="biz-card-item biz-card-see">
          <h4>👁️ What Will the Customer See?</h4>
          A warm, inviting storefront with clear brand photography, direct links to candle categories, curated featured products, and an explicit <em>"Order on WhatsApp"</em> contact button.
        </div>
        <div class="biz-card-item biz-card-problem">
          <h4>⚠️ Potential Challenge & Client Alignment Question</h4>
          <em>Website Observation & Discussion:</em> During discovery, the public store presented products without structured category filtering alongside an "Under Maintenance" notice. <em>Discussion Question:</em> Does Priya find that visitors currently ask for catalogue assistance or find navigation difficult without category pages?
        </div>
        <div class="biz-card-item biz-card-benefit">
          <h4>💡 Proposed Business Value</h4>
          Surfaces verified candle creations clearly, communicates studio craft, and guides customers into direct WhatsApp conversations with complete item details.
        </div>
        <div class="biz-card-item biz-card-approval">
          <h4>✍️ Client Decisions to Approve</h4>
          1. Exact wording for top announcement banner (Slide currently OFF by default).<br>
          2. Selection of products to highlight on the homepage showcase.
        </div>
      </div>

      <!-- DESKTOP HOMEPAGE MOCKUP -->
      <div class="mockup-frame">
        <div class="frame-bar">
          <div class="window-dots"><span></span><span></span><span></span></div>
          <div class="url-bar">https://flaurascentedcandles.in/</div>
        </div>
        <div class="ui-storefront">
          <div class="ui-announcement">
            Direct studio inquiries and orders on WhatsApp: +91 99992 17589 <span class="ui-tag-pill tag-prop">Proposed Notice</span>
          </div>
          <div class="ui-header">
            <div class="ui-brand">
              <img src="{logo_b64}" class="ui-logo" alt="Logo">
              <span class="ui-brand-text">Flaura</span>
            </div>
            <ul class="ui-nav-links">
              <li><a href="#" class="active">Home</a></li>
              <li><a href="#">Shop Candles ▾</a></li>
              <li><a href="#">Collections ▾</a></li>
              <li><a href="#">Our Story <span style="font-size: 0.65rem; color: #a2825c;">(Proposed)</span></a></li>
              <li><a href="#">The Journal <span style="font-size: 0.65rem; color: #a2825c;">(Proposed)</span></a></li>
              <li><a href="#">Contact</a></li>
            </ul>
            <div class="ui-header-actions">
              <span style="font-size: 0.9rem; cursor: pointer;">🔍</span>
              <button class="btn-cart">
                <span>Cart</span>
                <span class="cart-badge">2</span>
              </button>
            </div>
          </div>

          <!-- Hero Banner -->
          <div class="ui-hero">
            <div>
              <div class="ui-hero-eyebrow">Artisanal Candle Studio</div>
              <h1 class="ui-hero-title">Lighting Spaces with Studio Craft</h1>
              <p class="ui-hero-sub">
                Handcrafted scented candles poured in small batches in India. Explore decorative vessels, sculpted forms, and floral creations.
              </p>
              <div>
                <a href="https://wa.me/919999217589" class="btn-hero-wa">
                  <span>💬</span> Order on WhatsApp
                </a>
                <a href="#concept-catalog" class="btn-hero-shop">Explore Catalogue</a>
              </div>
            </div>
            <div class="ui-hero-card">
              <img src="{img_map.get(bubble_tray['id'], '')}" class="ui-hero-img" alt="Bubble Tray Candle">
              <div style="font-family: 'Fraunces', serif; font-size: 1.1rem; font-weight: 600;">The Ceramic Bubble Tray</div>
              <div style="font-size: 0.85rem; color: #887869; margin-top: 4px;">Ceramic Candles · ₹162</div>
            </div>
          </div>

          <!-- Curated Grid Section -->
          <div class="ui-grid-section">
            <div class="ui-section-header">
              <div>
                <h3 class="ui-section-title">Featured Studio Creations</h3>
                <p class="ui-section-subtitle">Verified authentic products from the Flaura catalogue</p>
              </div>
              <a href="#" style="color: var(--ink); font-weight: 600; font-size: 0.85rem;">View All 70 Candles →</a>
            </div>

            <div class="ui-cards-grid">
              <div class="ui-card">
                <div class="ui-card-img-wrap">
                  <span class="ui-badge-discount">{bubble_tray['discount']}</span>
                  <img src="{img_map.get(bubble_tray['id'], '')}" class="ui-card-img" alt="{bubble_tray['name']}">
                </div>
                <div class="ui-card-body">
                  <span class="ui-card-cat">{bubble_tray['category']}</span>
                  <h4 class="ui-card-title">{bubble_tray['name']}</h4>
                  <div class="ui-card-price-row">
                    <span class="ui-price">₹{bubble_tray['price']}</span>
                    <span class="ui-mrp">₹{bubble_tray['original_price']}</span>
                  </div>
                  <a href="#" class="btn-card-wa">💬 Order on WhatsApp</a>
                </div>
              </div>

              <div class="ui-card">
                <div class="ui-card-img-wrap">
                  <span class="ui-badge-discount">{bouquet['discount']}</span>
                  <img src="{img_map.get(bouquet['id'], '')}" class="ui-card-img" alt="{bouquet['name']}">
                </div>
                <div class="ui-card-body">
                  <span class="ui-card-cat">{bouquet['category']}</span>
                  <h4 class="ui-card-title">{bouquet['name']}</h4>
                  <div class="ui-card-price-row">
                    <span class="ui-price">₹{bouquet['price']}</span>
                    <span class="ui-mrp">₹{bouquet['original_price']}</span>
                  </div>
                  <a href="#" class="btn-card-wa">💬 Order on WhatsApp</a>
                </div>
              </div>

              <div class="ui-card">
                <div class="ui-card-img-wrap">
                  <span class="ui-badge-discount">{sculpture['discount']}</span>
                  <img src="{img_map.get(sculpture['id'], '')}" class="ui-card-img" alt="{sculpture['name']}">
                </div>
                <div class="ui-card-body">
                  <span class="ui-card-cat">{sculpture['category']}</span>
                  <h4 class="ui-card-title">{sculpture['name']}</h4>
                  <div class="ui-card-price-row">
                    <span class="ui-price">₹{sculpture['price']}</span>
                    <span class="ui-mrp">₹{sculpture['original_price']}</span>
                  </div>
                  <a href="#" class="btn-card-wa">💬 Order on WhatsApp</a>
                </div>
              </div>

              <div class="ui-card">
                <div class="ui-card-img-wrap">
                  <span class="ui-badge-discount">{jar['discount']}</span>
                  <img src="{img_map.get(jar['id'], '')}" class="ui-card-img" alt="{jar['name']}">
                </div>
                <div class="ui-card-body">
                  <span class="ui-card-cat">{jar['category']}</span>
                  <h4 class="ui-card-title">{jar['name']}</h4>
                  <div class="ui-card-price-row">
                    <span class="ui-price">₹{jar['price']}</span>
                    <span class="ui-mrp">₹{jar['original_price']}</span>
                  </div>
                  <a href="#" class="btn-card-wa">💬 Order on WhatsApp</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SCREEN 2: CATEGORY & COLLECTION CATALOG -->
    <section id="concept-catalog" class="concept-card">
      <div class="concept-header">
        <div>
          <div class="concept-tag">Screen 2 of 8</div>
          <h2 class="concept-title">Proposed Category & Collection Browsing</h2>
        </div>
        <div class="concept-pills">
          <span class="concept-pill pill-confirmed">9 Verified Categories + 2 Collections</span>
          <span class="concept-pill pill-proposed">Proposed Filter Layout</span>
        </div>
      </div>

      <!-- 4-PART BUSINESS EXPLANATION -->
      <div class="biz-grid-4">
        <div class="biz-card-item biz-card-see">
          <h4>👁️ What Will the Customer See?</h4>
          Dedicated pages for each of the 9 categories and 2 collections, displaying verified item counts, high-quality images, verified prices, discount tags, and sorting options.
        </div>
        <div class="biz-card-item biz-card-problem">
          <h4>⚠️ Potential Challenge & Client Alignment Question</h4>
          <em>Navigation Usability Question:</em> If shoppers must scroll through an unorganized 70-product feed, they may abandon searches for specific styles (such as ceramic bowls vs tea lights). <em>Discussion Question:</em> Does Priya receive repetitive customer inquiries seeking specific styles that structured category pages would resolve?
        </div>
        <div class="biz-card-item biz-card-benefit">
          <h4>💡 Proposed Business Value</h4>
          Enables shoppers to easily locate what they want and discover related candles in the same category or collection, supporting better product discoverability.
        </div>
        <div class="biz-card-item biz-card-approval">
          <h4>✍️ Client Decisions to Approve</h4>
          1. Approval of category descriptions and banner introductions.<br>
          2. Confirmation of sub-groupings (e.g. filtering trays vs bowls within Ceramic Candles).
        </div>
      </div>

      <!-- MOCKUP FRAME -->
      <div class="mockup-frame">
        <div class="frame-bar">
          <div class="window-dots"><span></span><span></span><span></span></div>
          <div class="url-bar">https://flaurascentedcandles.in/category/ceramic-candles</div>
        </div>
        <div class="ui-storefront">
          <div class="ui-header">
            <div class="ui-brand">
              <img src="{logo_b64}" class="ui-logo" alt="Logo">
              <span class="ui-brand-text">Flaura</span>
            </div>
            <ul class="ui-nav-links">
              <li><a href="#">Home</a></li>
              <li><a href="#" class="active">Shop Candles ▾</a></li>
              <li><a href="#">Collections ▾</a></li>
              <li><a href="#">Our Story</a></li>
              <li><a href="#">The Journal</a></li>
              <li><a href="#">Contact</a></li>
            </ul>
            <div class="ui-header-actions">
              <button class="btn-cart"><span>Cart</span><span class="cart-badge">1</span></button>
            </div>
          </div>

          <div style="padding: 32px 36px 16px; background: var(--cream);">
            <div style="font-size: 0.8rem; color: var(--mocha); text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">
              Home / Categories / Ceramic Candles
            </div>
            <h1 style="font-size: 2.2rem; margin: 6px 0;">Ceramic Candles (23 Verified Products)</h1>
            <p style="color: #635345; max-width: 600px; font-size: 0.95rem;">
              Artisanal candles poured into ceramic bowls, trays, and vessels. Explore handcrafted designs from the Flaura studio.
            </p>
            <div style="display: flex; gap: 10px; margin-top: 20px; overflow-x: auto;">
              <span class="scent-pill active">All Ceramic (23)</span>
              <span class="scent-pill">Trays & Platters <span style="font-size: 0.7rem; color: var(--mocha);">(Proposed)</span></span>
              <span class="scent-pill">Bowls <span style="font-size: 0.7rem; color: var(--mocha);">(Proposed)</span></span>
              <span class="scent-pill">Sort: Price Low to High ▾ <span style="font-size: 0.7rem; color: var(--mocha);">(Proposed)</span></span>
            </div>
          </div>

          <div class="ui-grid-section">
            <div class="ui-cards-grid">
              <div class="ui-card">
                <div class="ui-card-img-wrap">
                  <span class="ui-badge-discount">{bubble_tray['discount']}</span>
                  <img src="{img_map.get(bubble_tray['id'], '')}" class="ui-card-img" alt="{bubble_tray['name']}">
                </div>
                <div class="ui-card-body">
                  <span class="ui-card-cat">{bubble_tray['category']}</span>
                  <h4 class="ui-card-title">{bubble_tray['name']}</h4>
                  <div class="ui-card-price-row">
                    <span class="ui-price">₹{bubble_tray['price']}</span>
                    <span class="ui-mrp">₹{bubble_tray['original_price']}</span>
                  </div>
                  <a href="#" class="btn-card-wa">💬 Order on WhatsApp</a>
                </div>
              </div>

              <div class="ui-card">
                <div class="ui-card-img-wrap">
                  <span class="ui-badge-discount">Save 35%</span>
                  <img src="{img_map.get(showcase[9]['id'], '')}" class="ui-card-img" alt="{showcase[9]['name']}">
                </div>
                <div class="ui-card-body">
                  <span class="ui-card-cat">{showcase[9]['category']}</span>
                  <h4 class="ui-card-title">{showcase[9]['name']}</h4>
                  <div class="ui-card-price-row">
                    <span class="ui-price">₹{showcase[9]['price']}</span>
                    <span class="ui-mrp">₹{showcase[9]['original_price']}</span>
                  </div>
                  <a href="#" class="btn-card-wa">💬 Order on WhatsApp</a>
                </div>
              </div>

              <div class="ui-card">
                <div class="ui-card-img-wrap">
                  <span class="ui-badge-discount">{showcase[10]['discount']}</span>
                  <img src="{img_map.get(showcase[10]['id'], '')}" class="ui-card-img" alt="{showcase[10]['name']}">
                </div>
                <div class="ui-card-body">
                  <span class="ui-card-cat">{showcase[10]['category']}</span>
                  <h4 class="ui-card-title">{showcase[10]['name']}</h4>
                  <div class="ui-card-price-row">
                    <span class="ui-price">₹{showcase[10]['price']}</span>
                    <span class="ui-mrp">₹{showcase[10]['original_price']}</span>
                  </div>
                  <a href="#" class="btn-card-wa">💬 Order on WhatsApp</a>
                </div>
              </div>

              <div class="ui-card">
                <div class="ui-card-img-wrap">
                  <span class="ui-badge-discount">Save 25%</span>
                  <img src="{img_map.get(showcase[14]['id'], '')}" class="ui-card-img" alt="{showcase[14]['name']}">
                </div>
                <div class="ui-card-body">
                  <span class="ui-card-cat">{showcase[14]['category']}</span>
                  <h4 class="ui-card-title">{showcase[14]['name']}</h4>
                  <div class="ui-card-price-row">
                    <span class="ui-price">₹{showcase[14]['price']}</span>
                    <span class="ui-mrp">₹{showcase[14]['original_price']}</span>
                  </div>
                  <a href="#" class="btn-card-wa">💬 Order on WhatsApp</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SCREEN 3: PRODUCT DETAIL PAGE (PDP) -->
    <section id="concept-pdp" class="concept-card">
      <div class="concept-header">
        <div>
          <div class="concept-tag">Screen 3 of 8</div>
          <h2 class="concept-title">Proposed Product Detail Page Layout</h2>
        </div>
        <div class="concept-pills">
          <span class="concept-pill pill-confirmed">Sourced Photos & Data</span>
          <span class="concept-pill pill-proposed">Proposed Options</span>
        </div>
      </div>

      <!-- 4-PART BUSINESS EXPLANATION -->
      <div class="biz-grid-4">
        <div class="biz-card-item biz-card-see">
          <h4>👁️ What Will the Customer See?</h4>
          Clear multi-angle photos of the candle, dimensions (displayed only where verified product data is available), verified price, MRP discount, proposed fragrance selector, proposed gift card note, and an immediate WhatsApp order button.
        </div>
        <div class="biz-card-item biz-card-problem">
          <h4>⚠️ Potential Challenge & Client Alignment Question</h4>
          <em>Image Access & Variant Selection:</em> The earlier audit identified 65 inaccessible secondary image references, which were excluded from this showcase. If a PDP lacks clear dimensions, scents, and gifting options, shoppers must inquire manually. <em>Discussion Question:</em> Would providing scent selection and gift notes upfront reduce Priya's chat clarification time?
        </div>
        <div class="biz-card-item biz-card-benefit">
          <h4>💡 Proposed Business Value</h4>
          Shoppers can review product dimensions and select their preferences upfront, reducing the need for repetitive back-and-forth messaging.
        </div>
        <div class="biz-card-item biz-card-approval">
          <h4>✍️ Client Decisions to Approve</h4>
          1. Confirmation of fragrance list for this candle (12 options proposed).<br>
          2. Confirmation of made-to-order dispatch window (2–4 business days proposed).<br>
          3. Approval of gift personalization feature (+₹0 proposed).
        </div>
      </div>

      <!-- MOCKUP FRAME -->
      <div class="mockup-frame">
        <div class="frame-bar">
          <div class="window-dots"><span></span><span></span><span></span></div>
          <div class="url-bar">https://flaurascentedcandles.in/products/bubble-tray</div>
        </div>
        <div class="ui-storefront">
          <div class="ui-pdp-layout">
            <!-- Media Gallery -->
            <div class="ui-pdp-gallery">
              <img src="{img_map.get(bubble_tray['id'], '')}" class="ui-pdp-main-img" alt="{bubble_tray['name']}">
              <div class="ui-pdp-thumbs">
                <img src="{img_map.get(bubble_tray['id'], '')}" class="ui-thumb active" alt="Thumb 1">
                <img src="{img_map.get(showcase[9]['id'], '')}" class="ui-thumb" alt="Thumb 2">
              </div>
            </div>

            <!-- Buying Box -->
            <div class="ui-pdp-info">
              <div style="font-size: 0.8rem; text-transform: uppercase; letter-spacing: 1.5px; color: var(--mocha); font-weight: 600;">
                {bubble_tray['category']} · <span style="color: #2b6e22;">● Handcrafted Candle</span>
              </div>
              <h1 class="ui-pdp-title">{bubble_tray['name']}</h1>
              
              <div class="ui-pdp-price-box">
                <span class="ui-pdp-price">₹{bubble_tray['price']}</span>
                <span class="ui-mrp" style="font-size: 1.1rem;">₹{bubble_tray['original_price']}</span>
                <span class="ui-badge-discount">{bubble_tray['discount']}</span>
                <span class="ui-pdp-tax">(Inclusive of all taxes)</span>
              </div>

              <!-- Fragrance Selector (Proposed) -->
              <div class="ui-form-group">
                <label class="ui-form-label">
                  <span>Select Fragrance</span>
                  <span style="font-size: 0.7rem; color: #9c620c; font-weight: 600;">[PROPOSED FEATURE — CLIENT APPROVAL REQUIRED]</span>
                </label>
                <div class="ui-scent-selector">
                  <span class="scent-pill active">Lavender</span>
                  <span class="scent-pill">Vanilla</span>
                  <span class="scent-pill">Sandalwood</span>
                  <span class="scent-pill">Ocean Bliss</span>
                  <span class="scent-pill">Rose</span>
                  <span class="scent-pill">Coffee</span>
                </div>
              </div>

              <!-- Personalization Box (Proposed) -->
              <div class="ui-form-group" style="background: var(--paper); padding: 14px; border-radius: var(--radius-sm); border: 1px dashed var(--border-dark);">
                <label class="ui-form-label" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; cursor: pointer;">
                  <span><input type="checkbox" checked style="accent-color: var(--ink);"> Add Handwritten Gift Card Note</span>
                  <span style="font-size: 0.7rem; color: #9c620c; font-weight: 600;">[PROPOSED]</span>
                </label>
                <input type="text" value="Happy Birthday! Wishing you warmth and joy." style="width: 100%; padding: 8px 12px; border: 1px solid var(--border); border-radius: 4px; font-size: 0.85rem;">
              </div>

              <!-- WhatsApp Order Action -->
              <a href="#" class="ui-pdp-btn-wa">
                <span style="font-size: 1.3rem;">💬</span>
                <span>Order on WhatsApp</span>
              </a>
              <div style="font-size: 0.75rem; color: #7a6e60; text-align: center; margin-top: 8px;">
                Connects directly with Flaura studio · Private bank payment instructions shared upon order confirmation
              </div>

              <!-- Specifications Accordion -->
              <div class="ui-pdp-specs">
                <div class="spec-row">
                  <span class="spec-label">Dimensions:</span>
                  <span>{bubble_tray['dimensions']} (Verified)</span>
                </div>
                <div class="spec-row">
                  <span class="spec-label">Wax Composition:</span>
                  <span>Soy Wax [Existing Website Claim]</span>
                </div>
                <div class="spec-row">
                  <span class="spec-label">Vessel Material:</span>
                  <span>Ceramic Pottery (Verified)</span>
                </div>
                <div class="spec-row">
                  <span class="spec-label">Dispatch Lead Time:</span>
                  <span>2–4 business days [Proposed — Client Approval Required]</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SCREEN 4: SHOPPING & WHATSAPP JOURNEY -->
    <section id="concept-journey" class="concept-card">
      <div class="concept-header">
        <div>
          <div class="concept-tag">Screen 4 of 8</div>
          <h2 class="concept-title">Shopping & Assisted WhatsApp Ordering Flow</h2>
        </div>
        <div class="concept-pills">
          <span class="concept-pill pill-confirmed">Release 1 Confirmed Workflow</span>
          <span class="concept-pill pill-proposed">Cart Drawer Proposed</span>
        </div>
      </div>

      <!-- 4-PART BUSINESS EXPLANATION -->
      <div class="biz-grid-4">
        <div class="biz-card-item biz-card-see">
          <h4>👁️ What Will the Customer See?</h4>
          A proposed slide-over cart drawer summarizing items, followed by automatic generation of a structured WhatsApp message with the exact candle names, scents, and prices.
        </div>
        <div class="biz-card-item biz-card-problem">
          <h4>⚠️ Potential Challenge & Client Alignment Question</h4>
          <em>Order Intake Flow:</em> If customers initiate WhatsApp conversations without pre-filled cart or variant details, order intake requires manual typing and pricing confirmation. <em>Discussion Question:</em> Would receiving pre-structured order messages on WhatsApp simplify Priya's order confirmation workflow?
        </div>
        <div class="biz-card-item biz-card-benefit">
          <h4>💡 Proposed Business Value</h4>
          Pre-packages item details into the WhatsApp message payload so the studio receives clear, organized orders that are straightforward to confirm.
        </div>
        <div class="biz-card-item biz-card-approval">
          <h4>✍️ Client Decisions to Approve</h4>
          1. Approval of proposed Cart Drawer multi-item order feature.<br>
          2. Approval of exact greeting text generated in the WhatsApp message payload.
        </div>
      </div>

      <!-- STEP-BY-STEP JOURNEY FLOW -->
      <div class="flow-diagram">
        <div class="flow-step">
          <div class="step-num">1</div>
          <h4 class="step-title">Cart Drawer Review <span style="font-size: 0.7rem; color: #9c620c;">(Proposed)</span></h4>
          <p class="step-desc">Shopper selects items on the website. The slide-over cart drawer summarizes items, selected scent, and total.</p>
          <div style="margin-top: 10px; padding: 8px; background: #fdfaf6; border-radius: 6px; font-size: 0.75rem;">
            <strong>1x Bubble Tray (₹162)</strong><br>
            Scent: Lavender<br>
            <strong>1x Daisy Jar (₹300)</strong><br>
            Total: ₹462
          </div>
        </div>

        <div class="flow-step">
          <div class="step-num">2</div>
          <h4 class="step-title">WhatsApp Click</h4>
          <p class="step-desc">Customer clicks "Order on WhatsApp". WhatsApp opens with an organized order manifest ready to send.</p>
          <div class="wa-bubble">
            Hello Flaura! 🕯️<br>
            I'd like to place an order:<br>
            • 1x Bubble Tray (₹162) [Scent: Lavender]<br>
            • 1x Daisy Jar Candle (₹300) [Scent: Vanilla]<br>
            Custom Note: Happy Birthday!<br>
            Total: ₹462<br>
            Please share payment details.
          </div>
        </div>

        <div class="flow-step">
          <div class="step-num">3</div>
          <h4 class="step-title">Studio Confirmation</h4>
          <p class="step-desc">Priya reviews current stock, confirms delivery address, and shares private bank payment instructions.</p>
          <div style="margin-top: 10px; font-size: 0.75rem; color: #1e7e34;">
            ✓ Studio checks candle availability<br>
            ✓ Confirms recipient address & pin code<br>
            ✓ Shares verified bank UPI ID privately
          </div>
        </div>

        <div class="flow-step">
          <div class="step-num">4</div>
          <h4 class="step-title">Bank Credit Check</h4>
          <p class="step-desc">Customer transfers payment. Priya verifies actual bank credit before updating order to PAID and pouring wax.</p>
          <div style="margin-top: 10px; font-size: 0.75rem; color: #0284c7;">
            ✓ Manual order logged in Admin<br>
            ✓ Bank statement confirmed<br>
            ✓ Dispatched with courier tracking
          </div>
        </div>
      </div>
    </section>

    <!-- SCREEN 5: MOBILE EXPERIENCE -->
    <section id="concept-mobile" class="concept-card">
      <div class="concept-header">
        <div>
          <div class="concept-tag">Screen 5 of 8</div>
          <h2 class="concept-title">Proposed Mobile Website Experience</h2>
        </div>
        <div class="concept-pills">
          <span class="concept-pill pill-confirmed">Release 1 Concept</span>
          <span class="concept-pill pill-proposed">Bottom Dock Proposed</span>
        </div>
      </div>

      <!-- 4-PART BUSINESS EXPLANATION -->
      <div class="biz-grid-4">
        <div class="biz-card-item biz-card-see">
          <h4>👁️ What Will the Customer See?</h4>
          A clean mobile layout with legible typography, touch-friendly product cards, and a permanent bottom dock with direct access to Home, Shop, Hampers, and WhatsApp.
        </div>
        <div class="biz-card-item biz-card-problem">
          <h4>⚠️ Potential Challenge & Client Alignment Question</h4>
          <em>Mobile Experience Question:</em> If mobile visitors encounter compact typography or tight click zones, browsing ease may be compromised. <em>Discussion Question:</em> Does Priya observe that the majority of customer inquiries originate on mobile phones where a dedicated bottom dock would improve usability?
        </div>
        <div class="biz-card-item biz-card-benefit">
          <h4>💡 Proposed Business Value</h4>
          Provides a responsive, touch-friendly interface designed for phone screens, enabling smooth category browsing and quick WhatsApp contact.
        </div>
        <div class="biz-card-item biz-card-approval">
          <h4>✍️ Client Decisions to Approve</h4>
          1. Approval of proposed 4-item bottom navigation dock.<br>
          2. Selection of quick-access links in the mobile drawer menu.
        </div>
      </div>

      <!-- REALISTIC MOBILE DEVICE MOCKUP -->
      <div class="mobile-wrapper">
        <div class="mobile-device">
          <div class="mobile-screen">
            <div class="mobile-notch"></div>
            
            <!-- Mobile App Bar -->
            <div class="mobile-appbar">
              <span style="font-size: 1.2rem; cursor: pointer;">☰</span>
              <div style="display: flex; align-items: center; gap: 6px;">
                <img src="{logo_b64}" style="width: 24px; height: 24px; border-radius: 50%;" alt="Logo">
                <span style="font-family: 'Fraunces', serif; font-weight: 700; font-size: 1.1rem;">Flaura</span>
              </div>
              <span style="font-size: 1.1rem; cursor: pointer;">🛍️</span>
            </div>

            <!-- Mobile Body Content -->
            <div style="padding: 16px; flex: 1;">
              <div style="background: var(--cream); border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 20px;">
                <div style="font-size: 0.7rem; text-transform: uppercase; color: var(--mocha); font-weight: 700;">Handcrafted Candles</div>
                <h3 style="font-size: 1.4rem; margin: 6px 0;">Artisanal Candle Studio</h3>
                <p style="font-size: 0.8rem; color: #6d5e50; margin-bottom: 14px;">Handcrafted scented candles poured in small batches</p>
                <a href="#" style="display: inline-block; background: #1e7e34; color: white; padding: 10px 20px; border-radius: 20px; font-size: 0.8rem; font-weight: 600; text-decoration: none;">
                  💬 Order on WhatsApp
                </a>
              </div>

              <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 12px;">
                <h4 style="font-size: 1.1rem;">Featured Candles</h4>
                <span style="font-size: 0.75rem; color: var(--mocha);">All 70 →</span>
              </div>

              <!-- Mobile Product Card 1 -->
              <div style="display: flex; gap: 12px; background: white; padding: 10px; border-radius: 10px; border: 1px solid var(--border); margin-bottom: 12px;">
                <img src="{img_map.get(bubble_tray['id'], '')}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 6px;" alt="{bubble_tray['name']}">
                <div style="flex: 1;">
                  <div style="font-size: 0.65rem; color: var(--mocha); font-weight: 700;">CERAMIC CANDLES</div>
                  <div style="font-size: 0.9rem; font-weight: 600;">{bubble_tray['name']}</div>
                  <div style="font-weight: 700; color: var(--ink); margin-top: 4px;">₹{bubble_tray['price']} <span style="font-size: 0.75rem; color: #a09080; text-decoration: line-through;">₹{bubble_tray['original_price']}</span></div>
                </div>
              </div>

              <!-- Mobile Product Card 2 -->
              <div style="display: flex; gap: 12px; background: white; padding: 10px; border-radius: 10px; border: 1px solid var(--border);">
                <img src="{img_map.get(bouquet['id'], '')}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 6px;" alt="{bouquet['name']}">
                <div style="flex: 1;">
                  <div style="font-size: 0.65rem; color: var(--mocha); font-weight: 700;">BOUQUETS</div>
                  <div style="font-size: 0.9rem; font-weight: 600;">{bouquet['name']}</div>
                  <div style="font-weight: 700; color: var(--ink); margin-top: 4px;">₹{bouquet['price']} <span style="font-size: 0.75rem; color: #a09080; text-decoration: line-through;">₹{bouquet['original_price']}</span></div>
                </div>
              </div>
            </div>

            <!-- Mobile Bottom Sticky Bar (Proposed) -->
            <div class="mobile-bottom-bar">
              <a href="#" class="bottom-tab active">
                <span style="font-size: 1.1rem;">🏠</span>
                <span>Home</span>
              </a>
              <a href="#" class="bottom-tab">
                <span style="font-size: 1.1rem;">🕯️</span>
                <span>Shop</span>
              </a>
              <a href="#" class="bottom-tab">
                <span style="font-size: 1.1rem;">❤️</span>
                <span>Hampers</span>
              </a>
              <a href="https://wa.me/919999217589" class="bottom-tab" style="color: #1e7e34;">
                <span style="font-size: 1.1rem;">💬</span>
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- SCREEN 6: ADMIN DASHBOARD -->
    <section id="concept-admin-dash" class="concept-card">
      <div class="concept-header">
        <div>
          <div class="concept-tag">Screen 6 of 8</div>
          <h2 class="concept-title">Proposed Admin Dashboard (Illustrative Concept)</h2>
        </div>
        <div class="concept-pills">
          <span class="concept-pill pill-sample">Sample Data Illustration</span>
          <span class="concept-pill pill-proposed">Proposed Admin Layout</span>
        </div>
      </div>

      <!-- 4-PART BUSINESS EXPLANATION -->
      <div class="biz-grid-4">
        <div class="biz-card-item biz-card-see">
          <h4>👁️ What Will the Owner See?</h4>
          A password-protected back-office screen showing total verified paid orders, outbound WhatsApp clicks, active catalogue products, and pending order actions. All metrics are displayed using **SAMPLE DATA**.
        </div>
        <div class="biz-card-item biz-card-problem">
          <h4>⚠️ Potential Challenge & Client Alignment Question</h4>
          <em>Operational Workflow Question (Pending Confirmation):</em> If daily orders and customer inquiries were reviewed across separate messaging threads, maintaining production schedules during festive rushes could become challenging. <em>Discussion Question:</em> How does Priya currently track pending orders, and would a centralized overview console be valuable?
        </div>
        <div class="biz-card-item biz-card-benefit">
          <h4>💡 Proposed Business Value</h4>
          Provides Priya with a clear daily snapshot of studio orders awaiting action, helping streamline production scheduling.
        </div>
        <div class="biz-card-item biz-card-approval">
          <h4>✍️ Client Decisions to Approve</h4>
          1. Approval of proposed KPI metrics to track.<br>
          2. Confirmation of staff access roles and credentials setup.
        </div>
      </div>

      <!-- ADMIN DASHBOARD MOCKUP -->
      <div class="mockup-frame">
        <span class="sample-watermark">Illustrative Sample Data</span>
        <div class="frame-bar">
          <div class="window-dots"><span></span><span></span><span></span></div>
          <div class="url-bar">https://flaurascentedcandles.in/admin</div>
        </div>
        <div class="ui-admin">
          <div class="admin-nav">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 24px;">
              <img src="{logo_b64}" style="width: 26px; height: 26px; border-radius: 50%;" alt="Logo">
              <span style="font-weight: 700; color: white;">Flaura Admin</span>
            </div>
            <div class="admin-nav-item active">📊 Dashboard <span style="font-size: 0.65rem; color: #cbd5e1;">(Proposed)</span></div>
            <div class="admin-nav-item">📦 Orders & Inquiries</div>
            <div class="admin-nav-item">🏷️ Product Catalogue</div>
            <div class="admin-nav-item">🗂️ Categories & Tax.</div>
            <div class="admin-nav-item">⚙️ Store Settings</div>
          </div>

          <div class="admin-body">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
              <h2 style="font-size: 1.4rem;">Studio Overview (Illustrative Sample View)</h2>
              <span style="font-size: 0.8rem; background: #e2e8f0; padding: 6px 12px; border-radius: 6px; font-weight: 600;">Priya Chugh (Studio Owner)</span>
            </div>

            <!-- KPI Cards (Sample Data) -->
            <div class="kpi-row">
              <div class="kpi-card">
                <div class="kpi-label">Paid Revenue (Sample)</div>
                <div class="kpi-val" style="color: #166534;">₹—</div>
                <div style="font-size: 0.75rem; color: #64748b; margin-top: 4px;">Calculated from verified bank credits</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-label">Order Volume (Sample)</div>
                <div class="kpi-val">Sample</div>
                <div style="font-size: 0.75rem; color: #64748b; margin-top: 4px;">Total orders logged</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-label">WhatsApp Clicks (Sample)</div>
                <div class="kpi-val" style="color: #0369a1;">Sample</div>
                <div style="font-size: 0.75rem; color: #0284c7; margin-top: 4px;">Outbound button clicks</div>
              </div>
              <div class="kpi-card">
                <div class="kpi-label">Active Products (Verified)</div>
                <div class="kpi-val">70</div>
                <div style="font-size: 0.75rem; color: #b45309; margin-top: 4px;">16 pending approval</div>
              </div>
            </div>

            <!-- Recent Orders Table (Sample Data) -->
            <h3 style="font-size: 1.1rem; margin-bottom: 12px;">Recent Orders (Illustrative Sample Records)</h3>
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer (Sample)</th>
                  <th>Items (Verified Catalogue Items)</th>
                  <th>Total</th>
                  <th>Payment State</th>
                  <th>Fulfillment Stage</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>#SAMPLE-01</strong></td>
                  <td>Sample Customer (Delhi)</td>
                  <td>1x Bubble Tray, 1x Daisy Jar</td>
                  <td>₹462</td>
                  <td><span class="status-badge status-paid">PAID (Verified in Bank)</span></td>
                  <td><span class="status-badge status-in-progress">IN_PROGRESS (Pouring)</span></td>
                </tr>
                <tr>
                  <td><strong>#SAMPLE-02</strong></td>
                  <td>Sample Customer (Mumbai)</td>
                  <td>1x Floral Ceramic Bowl</td>
                  <td>₹1,499</td>
                  <td><span class="status-badge status-paid">PAID (Verified in Bank)</span></td>
                  <td><span class="status-badge status-dispatched">DISPATCHED (Courier)</span></td>
                </tr>
                <tr>
                  <td><strong>#SAMPLE-03</strong></td>
                  <td>Sample Customer (Bengaluru)</td>
                  <td>2x Cake Candle</td>
                  <td>₹450</td>
                  <td><span class="status-badge status-unpaid">UNPAID (Awaiting Transfer)</span></td>
                  <td><span class="status-badge status-unfulfilled">UNFULFILLED</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- SCREEN 7: PRODUCT MANAGEMENT -->
    <section id="concept-admin-products" class="concept-card">
      <div class="concept-header">
        <div>
          <div class="concept-tag">Screen 7 of 8</div>
          <h2 class="concept-title">Proposed Product Catalogue Manager</h2>
        </div>
        <div class="concept-pills">
          <span class="concept-pill pill-confirmed">70 Live Products</span>
          <span class="concept-pill pill-proposed">Proposed Editor UI</span>
        </div>
      </div>

      <!-- 4-PART BUSINESS EXPLANATION -->
      <div class="biz-grid-4">
        <div class="biz-card-item biz-card-see">
          <h4>👁️ What Will the Owner See?</h4>
          A clean management table showing all 70 active products, prices, MRPs, discount tags, and availability status.
        </div>
        <div class="biz-card-item biz-card-problem">
          <h4>⚠️ Potential Challenge & Client Alignment Question</h4>
          <em>Catalogue Management Question:</em> If modifying product prices or marking sold-out items currently requires developer or technical assistance, updates may lag behind studio inventory. <em>Discussion Question:</em> Would an intuitive web-based table allow Priya to manage pricing and availability independently? (Note: Only verified prices are displayed; the 4 unpriced products remain pending client approval).
        </div>
        <div class="biz-card-item biz-card-benefit">
          <h4>💡 Proposed Business Value</h4>
          Empowers the owner to manage product availability independently and keep prices up to date directly through the admin portal.
        </div>
        <div class="biz-card-item biz-card-approval">
          <h4>✍️ Client Decisions to Approve</h4>
          1. Pricing for the 4 unpriced candles (Lotus, Ceramic Stripped Jar, Mandala, Wooden Bowl).<br>
          2. Approval of availability state labels (In Stock vs Made to Order).
        </div>
      </div>

      <!-- MOCKUP FRAME -->
      <div class="mockup-frame">
        <div class="frame-bar">
          <div class="window-dots"><span></span><span></span><span></span></div>
          <div class="url-bar">https://flaurascentedcandles.in/admin/products</div>
        </div>
        <div class="ui-admin">
          <div class="admin-nav">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 24px;">
              <img src="{logo_b64}" style="width: 26px; height: 26px; border-radius: 50%;" alt="Logo">
              <span style="font-weight: 700; color: white;">Flaura Admin</span>
            </div>
            <div class="admin-nav-item">📊 Dashboard</div>
            <div class="admin-nav-item">📦 Orders & Inquiries</div>
            <div class="admin-nav-item active">🏷️ Product Catalogue</div>
            <div class="admin-nav-item">🗂️ Categories & Tax.</div>
            <div class="admin-nav-item">⚙️ Store Settings</div>
          </div>

          <div class="admin-body">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px;">
              <h2 style="font-size: 1.4rem;">Product Inventory (70 Live Active Products)</h2>
              <button style="background: #0f172a; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; font-size: 0.85rem; cursor: pointer;">+ Add New Candle (Proposed)</button>
            </div>

            <table class="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>MRP</th>
                  <th>Discount</th>
                  <th>Availability State</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Bubble Tray</strong></td>
                  <td>Ceramic Candles</td>
                  <td>₹162</td>
                  <td>₹250</td>
                  <td>Save 35%</td>
                  <td><span class="status-badge" style="background: #e0f2fe; color: #0369a1;">Made to Order (Proposed)</span></td>
                  <td><span class="status-badge status-active">LIVE ACTIVE</span></td>
                </tr>
                <tr>
                  <td><strong>Floral Ceramic Bowl</strong></td>
                  <td>Bouquets</td>
                  <td>₹1,499</td>
                  <td>₹2,000</td>
                  <td>Save 25%</td>
                  <td><span class="status-badge" style="background: #dcfce7; color: #15803d;">In Stock (Proposed)</span></td>
                  <td><span class="status-badge status-active">LIVE ACTIVE</span></td>
                </tr>
                <tr>
                  <td><strong>Daisy Jar Candle</strong></td>
                  <td>Jar Candles</td>
                  <td>₹300</td>
                  <td>₹400</td>
                  <td>Save 25%</td>
                  <td><span class="status-badge" style="background: #e0f2fe; color: #0369a1;">Made to Order (Proposed)</span></td>
                  <td><span class="status-badge status-active">LIVE ACTIVE</span></td>
                </tr>
                <tr>
                  <td><strong>Lotus Candle</strong></td>
                  <td>Urli Candles</td>
                  <td><em>Custom Request</em></td>
                  <td>—</td>
                  <td>—</td>
                  <td><span class="status-badge" style="background: #fef3c7; color: #b45309;">Inquiry Only</span></td>
                  <td><span class="status-badge status-active">LIVE ACTIVE</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- SCREEN 8: ORDER MANAGEMENT -->
    <section id="concept-admin-orders" class="concept-card">
      <div class="concept-header">
        <div>
          <div class="concept-tag">Screen 8 of 8</div>
          <h2 class="concept-title">Proposed Order & Fulfillment Tracker</h2>
        </div>
        <div class="concept-pills">
          <span class="concept-pill pill-sample">Sample Data Illustration</span>
          <span class="concept-pill pill-confirmed">Decoupled State Machine Architecture</span>
        </div>
      </div>

      <!-- 4-PART BUSINESS EXPLANATION -->
      <div class="biz-grid-4">
        <div class="biz-card-item biz-card-see">
          <h4>👁️ What Will the Owner See?</h4>
          An individual order detail screen showing customer items, selected fragrance, gift message, and two independent dropdown toggles for Payment Status and Fulfillment Stage. Displayed using an illustrative **SAMPLE RECORD**.
        </div>
        <div class="biz-card-item biz-card-problem">
          <h4>⚠️ Potential Challenge & Client Alignment Question</h4>
          <em>Order & Payment Separation Question:</em> If payment records and courier dispatch tracking are handled without an audit trail, premature candle pouring or fulfillment delays could arise. <em>Discussion Question:</em> Would decoupling payment confirmation from physical packing stages improve studio fulfillment reliability?
        </div>
        <div class="biz-card-item biz-card-benefit">
          <h4>💡 Proposed Business Value</h4>
          Separates <strong>Payment Verification</strong> from <strong>Physical Fulfillment</strong>. In this proposed workflow, orders can only be marked PAID when Priya verifies credit in the studio bank account.
        </div>
        <div class="biz-card-item biz-card-approval">
          <h4>✍️ Client Decisions to Approve</h4>
          1. Approval of proposed fulfillment stages (Unfulfilled, In Progress, Dispatched, Delivered).<br>
          2. Confirmation of order cancellation and refund handling process.
        </div>
      </div>

      <!-- MOCKUP FRAME -->
      <div class="mockup-frame">
        <span class="sample-watermark">Illustrative Sample Record</span>
        <div class="frame-bar">
          <div class="window-dots"><span></span><span></span><span></span></div>
          <div class="url-bar">https://flaurascentedcandles.in/admin/orders/SAMPLE-01</div>
        </div>
        <div class="ui-admin">
          <div class="admin-nav">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 24px;">
              <img src="{logo_b64}" style="width: 26px; height: 26px; border-radius: 50%;" alt="Logo">
              <span style="font-weight: 700; color: white;">Flaura Admin</span>
            </div>
            <div class="admin-nav-item">📊 Dashboard</div>
            <div class="admin-nav-item active">📦 Orders & Inquiries</div>
            <div class="admin-nav-item">🏷️ Product Catalogue</div>
            <div class="admin-nav-item">🗂️ Categories & Tax.</div>
            <div class="admin-nav-item">⚙️ Store Settings</div>
          </div>

          <div class="admin-body">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
              <div>
                <span style="font-size: 0.8rem; color: #64748b;">Order Record (Sample)</span>
                <h2 style="font-size: 1.4rem;">Order #SAMPLE-01 — Studio Order View</h2>
              </div>
              <div>
                <button style="background: #1e7e34; color: white; border: none; padding: 8px 14px; border-radius: 6px; font-weight: 600; font-size: 0.8rem; cursor: pointer;">💬 Open Customer WhatsApp Chat</button>
              </div>
            </div>

            <!-- Two-Column Order Detail -->
            <div style="display: grid; grid-template-columns: 1.4fr 1fr; gap: 20px;">
              <div style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px;">
                <h4 style="font-size: 0.95rem; margin-bottom: 12px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px;">Order Items (Verified Catalogue Items)</h4>
                <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #f1f5f9; font-size: 0.85rem;">
                  <div>
                    <strong>1x Bubble Tray (Ceramic)</strong><br>
                    <span style="color: #64748b;">Fragrance: Lavender (Proposed)</span>
                  </div>
                  <div>₹162</div>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #f1f5f9; font-size: 0.85rem;">
                  <div>
                    <strong>1x Daisy Jar Candle</strong><br>
                    <span style="color: #64748b;">Fragrance: Vanilla (Proposed)</span>
                  </div>
                  <div>₹300</div>
                </div>
                <div style="display: flex; justify-content: space-between; padding: 12px 0 0; font-weight: 700; font-size: 1rem;">
                  <div>Total Order Value:</div>
                  <div>₹462</div>
                </div>
                
                <div style="margin-top: 16px; background: #f8fafc; padding: 12px; border-radius: 6px; font-size: 0.8rem;">
                  <strong>Customer Gift Note (Sample):</strong><br>
                  "Happy Birthday! Wishing you warmth and joy."
                </div>
              </div>

              <!-- State Machine Controls -->
              <div style="background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px;">
                <h4 style="font-size: 0.95rem; margin-bottom: 14px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px;">Status Controls</h4>
                
                <div style="margin-bottom: 16px;">
                  <label style="display: block; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; color: #64748b; margin-bottom: 6px;">Payment State (Verified by Bank)</label>
                  <select style="width: 100%; padding: 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 0.85rem; font-weight: 600; color: #15803d; background: #f0fdf4;">
                    <option selected>PAID — Verified in Studio Bank Account</option>
                    <option>UNPAID — Awaiting Customer Transfer</option>
                    <option>FAILED — Transaction Timed Out</option>
                    <option>REFUNDED — Transferred Back to Customer</option>
                  </select>
                </div>

                <div style="margin-bottom: 16px;">
                  <label style="display: block; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; color: #64748b; margin-bottom: 6px;">Fulfillment Stage</label>
                  <select style="width: 100%; padding: 8px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 0.85rem; font-weight: 600; color: #0369a1; background: #f0f9ff;">
                    <option>UNFULFILLED — Waiting to Pour</option>
                    <option selected>IN_PROGRESS — Poured & Curing in Studio</option>
                    <option>DISPATCHED — Handed to Courier</option>
                    <option>DELIVERED — Delivered to Recipient</option>
                    <option>CANCELLED — Order Aborted</option>
                  </select>
                </div>

                <div style="font-size: 0.75rem; color: #64748b; line-height: 1.4; border-top: 1px solid #f1f5f9; padding-top: 10px;">
                  🔒 <em>Security Rule:</em> Payment cannot become PAID automatically. Requires manual bank credit verification by Priya.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- EXECUTIVE SUMMARY & SIGN-OFF SECTION -->
    <section id="concept-summary" class="concept-card" style="background: linear-gradient(135deg, var(--cream) 0%, #efe5d6 100%);">
      <h2 style="font-size: 2rem; margin-bottom: 16px;">Design Alignment & Client Approval Gate</h2>
      <p style="font-size: 1rem; color: #524233; margin-bottom: 24px; line-height: 1.6;">
        This presentation provides a clear visual and operational preview for the Flaura Scented Candles website transformation. 
        Before writing code or initiating frontend builds, the following governance rules remain strictly in effect:
      </p>

      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px;">
        <div style="background: white; padding: 18px; border-radius: 8px; border: 1px solid var(--border);">
          <div style="color: #1e7e34; font-weight: 700; margin-bottom: 6px;">✓ Release 1 Scope</div>
          <div style="font-size: 0.85rem; color: #635345;">Strictly assisted WhatsApp checkout. No online payment gateway buttons.</div>
        </div>
        <div style="background: white; padding: 18px; border-radius: 8px; border: 1px solid var(--border);">
          <div style="color: #0284c7; font-weight: 700; margin-bottom: 6px;">✓ Zero Data Fabrication</div>
          <div style="font-size: 0.85rem; color: #635345;">Only verified product prices are shown; dimensions are displayed only where verified product data is available; the 4 unpriced items remain pending client approval. Showcase images are sourced directly from the audited product-image collection; unverified catalogue references are excluded. Null fields remain hidden.</div>
        </div>
        <div style="background: white; padding: 18px; border-radius: 8px; border: 1px solid var(--border);">
          <div style="color: #9c620c; font-weight: 700; margin-bottom: 6px;">✓ Client Decision Gate</div>
          <div style="font-size: 0.85rem; color: #635345;">Announcements, email, operating hours, and shipping thresholds remain pending owner sign-off.</div>
        </div>
      </div>

      <div style="background: var(--ink); color: var(--cream); padding: 20px; border-radius: 8px; font-size: 0.9rem;">
        <strong>Presentation Status:</strong> Visual Concept Ready for Client Review · Formal Phase 2 / Milestone 3 Approval Gate Remains Pending. No software implementation has been started.
      </div>
    </section>

  </main>
</div>

</body>
</html>
"""

    with open(output_html_path, 'w', encoding='utf-8') as f:
        f.write(html_content)

    print(f"Presentation regenerated successfully with dynamic MIME handling at: {output_html_path}")

if __name__ == '__main__':
    run()
