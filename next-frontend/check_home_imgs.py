with open('next-frontend/src/app/flaura-raw-home.html', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = re.finditer(r'<img[^>]+src="([^"]+)"[^>]*alt="([^"]+)"', text)
for m in matches:
    print(f"Alt: {m.group(2)} -> Src: {m.group(1)[:60]}")
