with open('next-frontend/public/exact_storefront.html', 'r', encoding='utf-8') as f:
    text = f.read()

pos = text.find('class="desktop-nav-exact"')
if pos != -1:
    print(text[pos:pos+500])
