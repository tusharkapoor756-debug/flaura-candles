import re

files = ['next-frontend/src/app/about/page.tsx', 'next-frontend/src/app/page.tsx']
for fpath in files:
    with open(fpath, 'r', encoding='utf-8') as f:
        text = f.read()
    
    matches = re.findall(r'className=["\']([^"\']+)["\']', text)
    arbitrary = []
    for m in matches:
        for cls in m.split():
            if '[' in cls and ']' in cls:
                arbitrary.append(cls)
    print(fpath, 'arbitrary count:', len(arbitrary))
    print('Classes:', set(arbitrary))
