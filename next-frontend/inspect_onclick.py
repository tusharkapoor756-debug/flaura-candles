import re

with open('next-frontend/src/app/storefront-body.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Replace any inline javascript function calls like onclick="openProductModal(...)"
# Let's inspect onclick in html
onclicks = re.findall(r'onclick=["\'](.*?)["\']', html)
print('Total onclicks in HTML:', len(onclicks))
for oc in set(onclicks):
    print(' -', oc)
