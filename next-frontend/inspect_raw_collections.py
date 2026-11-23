with open('next-frontend/src/app/flaura-raw-home.html', 'r', encoding='utf-8') as f:
    text = f.read()

import re
pos = text.find('id="collections"')
if pos != -1:
    print(text[pos:pos+1500])
