import re

with open('frontend/index.html', 'r', encoding='utf-8') as f:
    text = f.read()

for i, m in enumerate(re.finditer(r'<img[^>]+src=["\'](data:image/[^;]+;base64,[^"\']+)["\'][^>]*>', text)):
    tag = m.group(0)
    alt = re.search(r'alt=["\'](.*?)["\']', tag)
    cls = re.search(r'class=["\'](.*?)["\']', tag)
    print(f"Img {i}: alt='{alt.group(1) if alt else ''}' class='{cls.group(1) if cls else ''}' b64_len={len(m.group(1))}")
