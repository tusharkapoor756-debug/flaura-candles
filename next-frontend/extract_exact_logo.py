import re, base64

with open('frontend/index.html', 'r', encoding='utf-8') as f:
    html = f.read()

img_match = re.search(r'<a href="#hero" class="brand-logo-real-wrap">\s*<img src="([^"]+)"', html)
if img_match:
    src = img_match.group(1)
    print('Logo src start:', src[:60], 'len:', len(src))
    if src.startswith('data:image'):
        header, encoded = src.split(',', 1)
        data = base64.b64decode(encoded)
        with open('next-frontend/public/assets/logo/header_brand_logo.png', 'wb') as out:
            out.write(data)
        print('Saved exact header logo to next-frontend/public/assets/logo/header_brand_logo.png')
