import re

with open('frontend/index.html', 'r', encoding='utf-8') as f:
    text = f.read()

body_match = re.search(r'<body[^>]*>(.*?)</body>', text, re.DOTALL)
if body_match:
    body = body_match.group(1)
    body_no_script = re.sub(r'<script[^>]*>.*?</script>', '', body, flags=re.DOTALL)
    sections = re.findall(r'<section[^>]*id=["\'](.*?)["\']', body_no_script)
    print('Section IDs:', sections)
    classes = re.findall(r'<(?:header|nav|section|main|footer|div)[^>]*class=["\']([^"\']+)["\']', body_no_script)
    print('Found classes count:', len(classes))
    # Print the first few structural components
    for c in classes[:15]:
        print(' -', c[:60])
