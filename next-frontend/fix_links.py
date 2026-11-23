with open('next-frontend/public/exact_storefront.html', 'r', encoding='utf-8') as f:
    text = f.read()

text = text.replace('href="shop.html"', 'href="/shop"')
text = text.replace('href="about.html"', 'href="/about"')

with open('next-frontend/public/exact_storefront.html', 'w', encoding='utf-8') as f:
    f.write(text)

print('Updated links successfully!')
