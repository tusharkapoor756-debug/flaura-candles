import re

with open('frontend/index.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Get pure HTML before <script>
body_match = re.search(r'<body[^>]*>(.*?)<script', text, re.DOTALL)
if body_match:
    pure_body = body_match.group(1)
    
    # Replace the base64 img tags
    replacements = [
        (r'<img\s+src="data:image/[^"]+"\s+alt="FLAURA Scented Candles"\s+class="brand-logo-img-real">',
         r'<img src="/assets/logo/flaura_logo.png" alt="FLAURA Scented Candles" class="brand-logo-img-real" />'),
        
        (r'<img\s+src="data:image/[^"]+"\s+alt="Flaura Luxury Candle"\s+class="hero-cinematic-bg-img">',
         r'<img src="/assets/reference_crops/hero_candle_full_scene.jpg" alt="Flaura Luxury Candle" class="hero-cinematic-bg-img" />'),

        (r'<img\s+src="data:image/[^"]+"\s+alt="Floral Candles"[^>]*>',
         r'<img src="/assets/reference_crops/ref_col_floral_hd.jpg" alt="Floral Candles" />'),

        (r'<img\s+src="data:image/[^"]+"\s+alt="Luxury Jar Candles"[^>]*>',
         r'<img src="/assets/reference_crops/ref_col_jar_hd.jpg" alt="Luxury Jar Candles" />'),

        (r'<img\s+src="data:image/[^"]+"\s+alt="Sculptural Candles"[^>]*>',
         r'<img src="/assets/reference_crops/ref_col_sculpt_hd.jpg" alt="Sculptural Candles" />'),

        (r'<img\s+src="data:image/[^"]+"\s+alt="Gift Hampers"[^>]*>',
         r'<img src="/assets/reference_crops/ref_col_hamper_hd.jpg" alt="Gift Hampers" />'),

        (r'<img\s+src="data:image/[^"]+"\s+alt="Flaura Emotion Candle"\s+class="story-exact-landscape-img">',
         r'<img src="/assets/reference_crops/story_candle_hd.jpg" alt="Flaura Emotion Candle" class="story-exact-landscape-img" />'),

        (r'<img\s+src="data:image/[^"]+"\s+alt="Custom Gifting Boxes"\s+class="gifting-exact-landscape-img">',
         r'<img src="/assets/reference_crops/gifting_boxes_hd.jpg" alt="Custom Gifting Boxes" class="gifting-exact-landscape-img" />'),
    ]

    for p, r in replacements:
        pure_body = re.sub(p, r, pure_body)

    print('Clean HTML length:', len(pure_body))
    with open('next-frontend/src/app/storefront-body.html', 'w', encoding='utf-8') as out:
        out.write(pure_body)
    print('Saved clean body HTML!')
