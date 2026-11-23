import re, json

with open('frontend/index.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Extract ALL_PRODUCTS, PRODUCT_IMAGES, CATEGORY_IMAGES, PRODUCT_GALLERIES
script_match = re.search(r'<script[^>]*>(.*?)</script>', text, re.DOTALL)
if script_match:
    script = script_match.group(1)
    
    # Extract ALL_PRODUCTS json
    prod_match = re.search(r'const ALL_PRODUCTS\s*=\s*(\[.*?\]);', script, re.DOTALL)
    if prod_match:
        prods = json.loads(prod_match.group(1))
        print('ALL_PRODUCTS parsed successfully:', len(prods))
        with open('next-frontend/public/products.json', 'w', encoding='utf-8') as pf:
            json.dump(prods, pf, indent=2)
            
    # Extract the rest of the JS logic (excluding huge embedded image objects)
    # Find functions
    functions_code = script[script.rfind('function initCart()'):] if 'function initCart()' in script else ''
    print('Functions length:', len(functions_code))
