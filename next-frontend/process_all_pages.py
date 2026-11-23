import re

def process_file(src_path, dest_path):
    with open(src_path, 'r', encoding='utf-8') as f:
        text = f.read()

    # Get body content
    body_match = re.search(r'<body[^>]*>(.*?)<script', text, re.DOTALL)
    if not body_match:
        body_match = re.search(r'<body[^>]*>(.*?)</body>', text, re.DOTALL)
    
    body_html = body_match.group(1) if body_match else text

    # Replace header logo b64
    body_html = re.sub(
        r'src="data:image/png;base64,[^"]+"\s+alt="FLAURA Scented Candles"\s+class="brand-logo-img-real"',
        'src="/assets/logo/header_brand_logo.png" alt="FLAURA Scented Candles" class="brand-logo-img-real"',
        body_html
    )

    # Standard replacements for reference crops
    replacements = [
        (r'<img\s+src="data:image/[^"]+"\s+alt="Flaura Luxury Candle"\s+class="hero-cinematic-bg-img">',
         r'<img src="/assets/reference_crops/hero_candle_full_scene.jpg" alt="Flaura Luxury Candle" class="hero-cinematic-bg-img">'),

        (r'<img\s+src="data:image/[^"]+"\s+alt="Floral Candles"[^>]*>',
         r'<img src="/assets/reference_crops/ref_col_floral_hd.jpg" alt="Floral Candles">'),

        (r'<img\s+src="data:image/[^"]+"\s+alt="Luxury Jar Candles"[^>]*>',
         r'<img src="/assets/reference_crops/ref_col_jar_hd.jpg" alt="Luxury Jar Candles">'),

        (r'<img\s+src="data:image/[^"]+"\s+alt="Sculptural Candles"[^>]*>',
         r'<img src="/assets/reference_crops/ref_col_sculpt_hd.jpg" alt="Sculptural Candles">'),

        (r'<img\s+src="data:image/[^"]+"\s+alt="Gift Hampers"[^>]*>',
         r'<img src="/assets/reference_crops/ref_col_hamper_hd.jpg" alt="Gift Hampers">'),

        (r'<img\s+src="data:image/[^"]+"\s+alt="Flaura Emotion Candle"\s+class="story-exact-landscape-img">',
         r'<img src="/assets/reference_crops/story_candle_hd.jpg" alt="Flaura Emotion Candle" class="story-exact-landscape-img">'),

        (r'<img\s+src="data:image/[^"]+"\s+alt="Custom Gifting Boxes"\s+class="gifting-exact-landscape-img">',
         r'<img src="/assets/reference_crops/gifting_boxes_hd.jpg" alt="Custom Gifting Boxes" class="gifting-exact-landscape-img">'),
    ]

    for p, r in replacements:
        body_html = re.sub(p, r, body_html)

    # Replace links
    body_html = body_html.replace('href="index.html"', 'href="/"')
    body_html = body_html.replace('href="shop.html"', 'href="/shop"')
    body_html = body_html.replace('href="about.html"', 'href="/about"')
    body_html = re.sub(r'href="#reels"\s+class="nav-link-exact"', 'href="/journal" class="nav-link-exact"', body_html)
    body_html = re.sub(r'href="https://wa\.me/919999217589[^"]*"\s+target="_blank"\s+class="nav-link-exact"', 'href="/contact" class="nav-link-exact"', body_html)

    # Inject Admin link if not present
    if '/admin' not in body_html:
        body_html = body_html.replace(
            '<a href="/contact" class="nav-link-exact">Contact</a>',
            '<a href="/contact" class="nav-link-exact">Contact</a>\n        <a href="/admin" class="nav-link-exact" style="color:#C9A46A;font-weight:600;">Admin</a>'
        )

    with open(dest_path, 'w', encoding='utf-8') as out:
        out.write(body_html)
    print(f'Processed {src_path} -> {dest_path} (len: {len(body_html)})')

process_file('frontend/shop.html', 'next-frontend/src/app/flaura-raw-shop.html')
process_file('frontend/about.html', 'next-frontend/src/app/flaura-raw-about.html')
