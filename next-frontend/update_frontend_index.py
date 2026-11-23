# Update frontend/index.html so live server on frontend folder also gets the links
with open('frontend/index.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Replace in desktop nav
text = text.replace('href="#reels" class="nav-link-exact">Journal</a>', 'href="/journal" class="nav-link-exact">Journal</a>')
text = text.replace('href="https://wa.me/919999217589?text=Hello%20Flaura,%20I%20would%20like%20to%20connect%20with%20you" target="_blank" class="nav-link-exact">Contact</a>', 'href="/contact" class="nav-link-exact">Contact</a>')
text = text.replace('href="shop.html" class="nav-link-exact">Shop</a>', 'href="/shop" class="nav-link-exact">Shop</a>')
text = text.replace('href="about.html" class="nav-link-exact">About</a>', 'href="/about" class="nav-link-exact">About</a>')

with open('frontend/index.html', 'w', encoding='utf-8') as f:
    f.write(text)

print('Updated frontend/index.html!')
