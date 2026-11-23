import re

with open('frontend/index.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Replace embedded b64 with clean public asset links
replacements = [
    (r'<img\s+src="data:image/[^"]+"\s+alt="FLAURA Scented Candles"\s+class="brand-logo-img-real">',
     r'<img src="/assets/logo/flaura_logo.png" alt="FLAURA Scented Candles" class="brand-logo-img-real">'),
    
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

clean_html = text
for pattern, repl in replacements:
    clean_html = re.sub(pattern, repl, clean_html)

# Let's see how many data:image remain
remaining = len(re.findall(r'data:image/[^;]+;base64', clean_html))
print('Remaining base64 images:', remaining)
print('New HTML size:', len(clean_html))
