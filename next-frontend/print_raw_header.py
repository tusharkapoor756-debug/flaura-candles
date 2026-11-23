with open('next-frontend/src/app/flaura-raw-home.html', 'r', encoding='utf-8') as f:
    text = f.read()

pos = text.find('class="header-exact"')
if pos != -1:
    print(text[pos:pos+1200])
