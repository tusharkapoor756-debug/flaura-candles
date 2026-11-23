import re

with open('next-frontend/public/exact_storefront.html', 'r', encoding='utf-8') as f:
    text = f.read()

text = re.sub(r'href=["\']#reels["\']\s+class=["\']nav-link-exact["\']', 'href="/journal" class="nav-link-exact"', text)
text = re.sub(r'href=["\']https://wa\.me/919999217589[^"\']*["\']\s+(?:target=["\'][^"\']*["\']\s+)?class=["\']nav-link-exact["\']', 'href="/contact" class="nav-link-exact"', text)
text = re.sub(r'href=["\']#reels["\']\s+class=["\']mobile-menu-link["\']', 'href="/journal" class="mobile-menu-link"', text)

with open('next-frontend/public/exact_storefront.html', 'w', encoding='utf-8') as f:
    f.write(text)

print('Updated public/exact_storefront.html successfully!')
