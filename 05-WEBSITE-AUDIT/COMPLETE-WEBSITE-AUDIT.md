# Flaura Scented Candles — Complete Website Audit

**Target URL:** `https://flaurascentedcandles.in/`  
**Audit Date:** November 2026  
**Auditor:** Website Research Analyst & Digital Asset Migration Assistant, Tushar Labs  
**Project Workspace:** `C:\Users\Tushar kapoor\Desktop\FLAURA-PROJECT\`  

---

## 1. Executive Summary & Architecture Overview

Flaura (`flaurascentedcandles.in`) is an Indian artisanal brand specializing in handcrafted, 100% natural soy wax scented candles poured in small batches. 

### Technology & Architecture Breakdown:
- **Architecture Model:** Client-side Single Page Application (SPA) utilizing custom hash-based routing (`#/`, `#/shop`, `#/product/:slug`, `#/collections/:slug`, `#/about`, `#/contact`, `#/blog`, `#/cart`, `#/admin`).
- **Cloud Backend & Realtime Sync:** Integrated with Supabase (`https://eqpjtteivvulqhaluyyt.supabase.co`). Public visitors read dynamic catalog updates, announcement states, and blog articles from the `site_state` table (`id='main'`).
- **Asset Storage & CDNs:** Product images and lifestyle banners are served through a combination of Etsy Static CDN (`i.etsystatic.com`), Supabase Storage (`site-images` bucket), and Google User Content (`lh3.googleusercontent.com`).
- **Checkout & Conversion Funnel:** Hybrid model combining a local cart preview with a WhatsApp ordering automation funnel (`wa.me/919999217589`) and a direct UPI QR payment interface (beneficiary: *Priya Chugh*, ICICI UPI ID: `priyachugh27@okicici`).

---

## 2. Comprehensive Page-by-Page Audit

### 2.1. Homepage (`https://flaurascentedcandles.in/#/`)
- **Page Title:** *Flaura · Handcrafted Soy Wax Candles, Poured in India*
- **Meta Description:** *"Flaura hand-pours 100% natural soy wax candles in small batches in India. Flower bouquets, heart candles, diyas, tea lights and ceramics. Order on WhatsApp."*
- **Purpose:** Brand storytelling, emotional hook, category showcases, bestsellers display, customer reassurance, and lead capture.
- **Key Sections:**
  1. **Top Announcement Bar:** Currently displaying `"Under Maintenance"` status configured via live backend state.
  2. **Primary Navigation Bar:** Brand Logo, Home (`#/`), Shop (`#/shop`), Collections (`#/collections`), About (`#/about`), Journal (`#/blog`), Contact (`#/contact`), and Cart counter (`#/cart`).
  3. **Hero Carousel / Home Banner:** 11 slide entries configured in the dynamic slider engine (`__banner`), linking to shop categories with call-to-actions like *"Shop now"*.
  4. **Value Proposition Highlights ("Start with the shape of the gift"):** Quick links to Wax Sculptures, Ceramic Candles, Jar Candles, Bouquets, Urli Candles, and Tea Lights.
  5. **Bestsellers Grid ("The ones that leave first"):** Curated showcase of high-converting items (Heart Shaped Candle, Rose Bear, Daisy Flower, Peony Candle).
  6. **Process & Craft Story ("How your candle happens"):** Four-step process breakdown: *Melt*, *Scent*, *Pour*, and *Cure*.
  7. **Material Integrity Section ("A cleaner flame, honestly"):** Comparisons emphasizing longer burn times, minimal soot, and gentle scent throw with 100% soy wax.
  8. **Customer Reviews / Social Proof ("What people send back"):** WhatsApp feedback screenshots and testimonial quotes.
  9. **Footer:** Quick navigation links, WhatsApp order link, Instagram handle (`@flaura_co`), FAQs link, and developer credit (*Digital Bighit*).
- **Existing Functionality:** Interactive hash routing, dynamic cart drawer, WhatsApp quick-inquiry triggers, responsive mobile navigation menu.
- **Improvement Opportunities & Issues:**
  - Noticeable layout shift when dynamic slider and Supabase state hydrate.
  - The announcement bar is hardcoded/stored with `"Under Maintenance"`, which might confuse customers visiting a live operational store.
  - Heavy initial bundle weight (~3.3 MB single-file HTML containing base64 images and pre-baked seeds).

---

### 2.2. Shop & Product Listing Pages (`https://flaurascentedcandles.in/#/shop`)
- **Sub-URLs / Category Filters:**
  - All Candles: `#/shop`
  - Wax Sculptures: `#/shop/sculptures`
  - Ceramic Candles: `#/shop/ceramic`
  - Jar Candles: `#/shop/jar`
  - Bouquets: `#/shop/bouquets`
  - Urli Candles: `#/shop/urli`
  - Tea Lights: `#/shop/tlight`
  - Pillar Candles: `#/shop/pillar`
  - Cake Candles: `#/shop/cake`
  - Wax Sachets: `#/shop/sachets`
- **Purpose:** Full catalog browsing, category filtering, price discovery, and quick cart addition.
- **Key Functionality:** Category filter chips (`#shopChips`), live grid sorting, quick add to cart, and direct product detail links.
- **Issues & Observations:**
  - High reliance on third-party image hosts (Etsy CDN URLs). If an external Etsy listing expires or changes URL structure, the image fails on Flaura. All images have now been backed up locally during this Phase 1 audit.

---

### 2.3. Individual Product Pages (`https://flaurascentedcandles.in/#/product/:slug`)
- **Example Tested:** `https://flaurascentedcandles.in/#/product/heart-shaped-candle`
- **Purpose:** Product deep-dive, dimensions, pricing, image gallery, scent selection, personalization input, and direct checkout initiation.
- **Key Functionality:**
  - Multi-image interactive gallery/thumbnail viewer (`#prodThumbs`).
  - Price & MRP comparison display.
  - Optional personalization text area for custom names or gift notes.
  - Scent selector dropdown (12 fragrances available).
  - Direct "Order on WhatsApp" button generating a pre-filled WhatsApp message including product title, chosen scent, personalization note, and price.
  - Related product recommendations ("You may also like").
- **Issues & Observations:**
  - Many products lack specific gram weight or wax volume metrics.
  - Several product descriptions are minimal (1-2 sentences), leaving customer questions about burn time unanswered.

---

### 2.4. Collections Pages (`https://flaurascentedcandles.in/#/collections`)
- **Sub-URLs:**
  - `#/collections` (Overview)
  - `#/collections/love-hamper` (Love Hamper Collection)
  - `#/collections/festive` (Festive & Diyas Collection)
  - `#/collections/ceramic` (Ceramic Collection)
- **Purpose:** Curated thematic gifting options for weddings, romantic occasions, Diwali, and home decor.
- **Key Sections:**
  - Curated bundle descriptions.
  - Direct bundle ordering via WhatsApp custom builder.

---

### 2.5. About Us & Brand Story (`https://flaurascentedcandles.in/#/about`)
- **Sub-URLs:** `#/about`, `#/about/mission`
- **Purpose:** Establish brand authenticity, small-batch artisan credentials, and core mission.
- **Key Content:**
  - Origin story: *"Started on a kitchen table in one small batch — One pot of wax and a lot of ruined roses."*
  - Mission: *"Make handcrafted candles that people can afford to give away."*
  - Vision: *"Be the studio India reaches for when a moment deserves a flame."*
  - The 4 Non-Negotiable Pillars: 100% natural soy wax, poured by hand, honest photos, fair printed prices.
  - The 4-point Quality Check: Set clean, Wick centred, Scent settled, Packed to travel.

---

### 2.6. Journal & Blog Pages (`https://flaurascentedcandles.in/#/blog`)
- **Articles Published:**
  1. `#/post/candle-care` — *"Why your candle tunnels, and how to stop it in the first hour"* (Candle care · 4 min read)
  2. `#/post/soy-vs-paraffin` — *"Soy wax vs paraffin: what the label is not telling you"* (Materials · 5 min read)
  3. `#/post/gifting-guide` — *"What to gift when flowers feel too small and jewellery too much"* (Gifting · 4 min read)
- **Purpose:** Organic search acquisition, customer education, candle longevity tips, and material transparency.
- **Functionality:** Injected blog rendering engine (`script_6.js`) reading from `window.__SITE_CONTENT.__blog`.

---

### 2.7. Contact, FAQs & Customer Support (`https://flaurascentedcandles.in/#/contact`)
- **Sub-URLs:** `#/contact`, `#/contact/faq`
- **Purpose:** Inquiries, custom order booking, shipping details, and policy clarification.
- **Key Information:**
  - WhatsApp: `+91 99992 17589`
  - Instagram: `@flaura_co`
  - Email: `hello@flaura.co`
  - UPI Payment ID: `priyachugh27@okicici` (Priya Chugh)
  - Shipping Policy: Small batch production dispatched in damage-proof packaging.
  - Return/Refund Policy: Case-by-case resolution via WhatsApp photo verification for transit damage.

---

## 3. UX, Architecture & Navigation Findings

1. **Navigation Structure:** Clean and intuitive desktop and mobile drawer navigation. All routes function predictably via browser history hash changes.
2. **Checkout Flow Friction:** There is no traditional automated payment gateway (e.g. Razorpay/Stripe); the entire conversion relies on manual WhatsApp conversations and manual UPI verification. While this creates high customer intimacy, it introduces drop-offs for users expecting instant 1-click checkout.
3. **Data Security & Admin Vulnerability:** The admin panel passcode and Supabase publishable credentials exist in client-side scripts. Phase 2 should ensure administrative functions and inventory management are isolated behind secure authenticated endpoints.
4. **Third-Party Asset Dependency:** Over 220 product images referenced external Etsy CDN URLs. Now mitigated locally in `02-PRODUCT-IMAGES/`.
