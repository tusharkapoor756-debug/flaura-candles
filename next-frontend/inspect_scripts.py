import re

with open('frontend/index.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Let's find script tag contents
scripts = re.findall(r'<script[^>]*>(.*?)</script>', text, re.DOTALL)
print('Total scripts:', len(scripts))
for i, s in enumerate(scripts):
    print(f"Script {i} length:", len(s))
    if len(s) > 1000000:
        print(f"Script {i} preview:", s[:300])
        # Find variable names
        var_names = re.findall(r'(?:const|let|var)\s+([a-zA-Z0-9_]+)\s*=', s)
        print(f"Variables in script {i}:", var_names[:10])
