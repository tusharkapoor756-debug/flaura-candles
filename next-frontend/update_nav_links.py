with open('next-frontend/public/exact_storefront.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Update Journal and Contact links in the navbar
text = text.replace('href="#reels" class="nav-link-exact">Journal</a>', 'href="/journal" class="nav-link-exact">Journal</a>')
text = text.replace('href="https://wa.me/919999217589?text=Hello%20Flaura,%20I%20would%20like%20to%20connect%20with%20you" target="_blank" class="nav-link-exact">Contact</a>', 'href="/contact" class="nav-link-exact">Contact</a>')

with open('next-frontend/public/exact_storefront.html', 'w', encoding='utf-8') as f:
    f.write(text)

print('Updated Journal and Contact links in exact_storefront.html!')
