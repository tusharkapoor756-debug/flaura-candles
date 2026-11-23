import re

with open('frontend/index.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Replace all data:image/jpeg;base64,... with file paths if they match reference crops
# Let's inspect where base64 is used
matches = list(re.finditer(r'src=["\'](data:image/[^;]+;base64,[^"\']+)["\']', text))
print('Total img src base64:', len(matches))

bg_matches = list(re.finditer(r'url\(["\']?(data:image/[^;]+;base64,[^"\'\)]+)["\']?\)', text))
print('Total bg url base64:', len(bg_matches))
