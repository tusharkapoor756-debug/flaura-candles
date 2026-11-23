import re

with open('next-frontend/public/exact_storefront.html', 'r', encoding='utf-8') as f:
    text = f.read()

matches = re.finditer(r'<a[^>]+href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', text, re.DOTALL)
for m in matches:
    content = m.group(2).strip()
    href = m.group(1)
    if any(k in href.lower() or k in content.lower() for k in ['journal', 'contact', 'wa.me', '#reels']):
        print(f"HREF: {href} | CONTENT: {repr(content[:30])} | FULL TAG: {m.group(0)[:100]}")
