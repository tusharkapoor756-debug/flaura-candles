with open('next-frontend/public/exact_storefront.html', 'r', encoding='utf-8') as f:
    text = f.read()

import re
pos = text.find('https://wa.me/919999217589">Contact</a>')
if pos != -1:
    print('Found footer Contact link context:')
    print(text[pos-100:pos+200])
