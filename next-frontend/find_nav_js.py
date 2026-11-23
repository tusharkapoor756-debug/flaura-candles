with open('next-frontend/public/storefront_app.js', 'r', encoding='utf-8') as f:
    js = f.read()

import re
# Find where .nav-link-exact is handled
for line in js.splitlines():
    if 'nav-link' in line or 'preventDefault' in line:
        print(line[:120])
