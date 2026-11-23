with open('frontend/index.html', 'r', encoding='utf-8') as f:
    text = f.read()

import re
matches = re.finditer(r'<a[^>]+href=["\']([^"\']+)["\'][^>]*>(.*?)</a>', text, re.DOTALL)
print('Matches in frontend/index.html:')
for m in matches:
    content = m.group(2).strip()
    href = m.group(1)
    if 'journal' in content.lower() or 'contact' in content.lower():
        print(f"{content} -> {href}")
