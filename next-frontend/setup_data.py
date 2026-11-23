import json, os

with open('next-frontend/public/products.json', 'r', encoding='utf-8') as f:
    products = json.load(f)

print('Total products:', len(products))
print('Sample product:', products[0])

# Let's create an admin store config
store_config = {
    "announcement": "+ FREE SHIPPING ON ORDERS ABOVE ₹999",
    "heroTagline": "A little luxury in every glow.",
    "heroSubtitle": "Handcrafted scented candles to bring warmth, luxury and fragrance to your space.",
    "phone": "+91 98765 43210",
    "email": "flaurascentedcandles@gmail.com",
    "instagram": "https://instagram.com/flaurascentedcandles",
    "whatsapp": "919876543210"
}

with open('next-frontend/public/site_config.json', 'w', encoding='utf-8') as sf:
    json.dump(store_config, sf, indent=2)

print('Saved site_config.json')
