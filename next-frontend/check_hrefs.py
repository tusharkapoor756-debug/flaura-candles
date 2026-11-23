with open('next-frontend/public/exact_storefront.html', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = re.findall(r'<a[^>]+href=["\']([^"\']+)["\'][^>]*>(?:Contact|Journal)</a>', text)
print('All matches for Contact/Journal:', matches)
