import re

with open('frontend/index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Extract the entire content from <body...> to </body>
body_match = re.search(r'<body[^>]*>(.*?)</body>', html, re.DOTALL)
if not body_match:
    print('No body match!')
    exit(1)

body_html = body_match.group(1)

# Extract scripts
scripts = re.findall(r'<script[^>]*>(.*?)</script>', body_html, re.DOTALL)
html_without_scripts = re.sub(r'<script[^>]*>.*?</script>', '', body_html, flags=re.DOTALL)

# In html_without_scripts, replace the header logo b64 with /assets/logo/header_brand_logo.png
html_without_scripts = re.sub(
    r'<img\s+src="data:image/png;base64,[^"]+"\s+alt="FLAURA Scented Candles"\s+class="brand-logo-img-real">',
    r'<img src="/assets/logo/header_brand_logo.png" alt="FLAURA Scented Candles" class="brand-logo-img-real">',
    html_without_scripts
)

# Replace other 16:9 HD reference crop images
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
    html_without_scripts = re.sub(p, r, html_without_scripts)

# Save exact HTML template
with open('next-frontend/public/exact_storefront.html', 'w', encoding='utf-8') as out:
    out.write(html_without_scripts)

# Save exact JS logic
if scripts:
    with open('next-frontend/public/storefront_app.js', 'w', encoding='utf-8') as js_out:
        js_out.write(scripts[0])

print('Successfully exported exact 1:1 HTML & JS from frontend/index.html!')
