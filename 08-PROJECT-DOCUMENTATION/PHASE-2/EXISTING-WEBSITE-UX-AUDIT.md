# Flaura Scented Candles — Existing Website UX & Technical Architecture Audit

**Project:** Flaura Scented Candles E-commerce Transformation  
**Phase:** Phase 2 — Strategy, Information Architecture & UX Planning  
**Role:** Senior UX Strategist, E-commerce Architect & Accessibility Auditor, Tushar Labs  
**Date:** November 2026  
**Document Reference:** `08-PROJECT-DOCUMENTATION/PHASE-2/EXISTING-WEBSITE-UX-AUDIT.md`  
**Target Audited:** `https://flaurascentedcandles.in/` (and local full source archive `01-BRAND-ASSETS/homepage.html`)  

---

## 1. Architecture & Technology Stack Assessment

### 1.1. Architecture Model: Monolithic Client-Side Single Page Application (SPA)
The existing Flaura website is implemented as a single, massive HTML document (~3.33 MB) containing thousands of lines of inline CSS, vanilla JavaScript, base64-encoded SVG/raster assets, and JSON data seeds.

```
┌─────────────────────────────────────────────────────────────────┐
│                    EXISTING ARCHITECTURE                        │
├─────────────────────────────────────────────────────────────────┤
│ 1. User visits https://flaurascentedcandles.in                  │
│ 2. Browser downloads 3.33 MB monolithic index.html               │
│ 3. Client JavaScript boots router based on hash (#/shop, etc.)   │
│ 4. Client JS connects to Supabase via public publishable key    │
│ 5. Reads site_state row ('main') & hydrates localStorage        │
│ 6. Injects dynamic DOM elements (chips, product cards, slider)   │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2. Critical Architectural Vulnerabilities & Bottlenecks
1. **Excessive First Contentful Paint (FCP) Payload:** Downloading 3.3 MB over typical 4G mobile connections in Tier-2/Tier-3 Indian cities results in a 4 to 8-second blank white screen before parsing even starts.
2. **SEO & Web Crawler Blindness:** Because category pages, product listings, and journal posts are injected dynamically via JavaScript hash routes (`#/product/:slug`, `#/blog/:slug`), search engine crawlers (Googlebot, Bing) indexing standard URLs see only empty `<section id="p-product" hidden>` tags. **Flaura currently has near-zero organic search visibility for individual candle names.**
3. **Fragile Client-Side Admin Mutation:** Store administrative functions are rendered in the same bundle delivered to public visitors. An admin passcode check is executed in client JavaScript, and state mutations push raw payloads directly from the visitor's browser to Supabase without server-side validation.
4. **Third-Party CDN Dependencies:** As proven in Phase 1 audits, product images are served from disparate external hostnames (Etsy static servers, Google Drive user content). Any change in an upstream Etsy CDN URL breaks the image on Flaura immediately.

---

## 2. Page-by-Page UX Evaluation

### 2.1. Homepage (`#/`)
- **Visual Presentation:** Rich editorial tone, warm cream background, elegant typography (`Fraunces` + `Jost`).
- **Hero Carousel (`#homeBanner`):** 
  - Dynamic 11-slide banner engine.
  - *UX Issue:* Slide transitions are abrupt. On mobile devices, text overlays frequently occlude product photography focal points.
- **Top Announcement Bar:**
  - *Critical Flaw:* Currently hardcoded/saved in Supabase with `"Under Maintenance"`, creating immediate bounce risk for shoppers who believe the store is closed.
- **Bestsellers Showcase ("The ones that leave first"):**
  - High emotional resonance; displays popular shapes (Heart Shaped, Rose Bear, Daisy, Peony).
  - *Friction Point:* Cards lack a direct "Add to Cart" button; users are forced into the detail page even for simple repeat purchases.
- **Storytelling & Process Section ("How your candle happens"):**
  - Excellent transparency breaking down *Melt, Scent, Pour, Cure*. Successfully builds handmade credibility.
- **Customer Social Proof ("What people send back"):**
  - Real customer WhatsApp screenshots and feedback quotes. Highly effective trust-building for Indian online shoppers.

---

### 2.2. Navigation & Wayfinding
- **Desktop Navigation:** Clean top horizontal bar: Logo, Home, Shop, Collections, About, Journal, Contact, Cart.
- **Mobile Navigation:** Slide-out drawer menu with hamburger trigger.
- **UX Friction Points in Navigation:**
  - **No Search Functionality:** There is no keyword search input. Customers looking for specific items (e.g. "Lavender" or "Urli") must manually scroll through 70+ products.
  - **No Category Flyout / Mega Menu:** The main navigation only links to `#/shop`. Categories (Sculptures, Ceramics, Bouquets) are only discoverable once inside the shop page via horizontal chip filters.
  - **No Active State Indicator:** Clicking through sub-pages leaves the main nav bar without clear visual indicators of the current page.

---

### 2.3. Shop & Product Listing Experience (`#/shop`)
- **Filter Chips (`#shopChips`):** Horizontal scrollable pill buttons: *All, Wax Sculptures, Ceramic Candles, Jar Candles, Bouquets, Urli Candles, Tea Lights*.
- **Grid Layout:** 2 columns on mobile, 3 to 4 columns on desktop.
- **UX Deficiencies:**
  - **No Multi-Facet Filtering:** Shoppers cannot filter by Price Range (e.g. Under ₹500, Under ₹1,000), Occasion (Anniversary, Diwali), or Fragrance Family (Floral, Woody).
  - **No Sorting Options:** Missing sorting by "Price: Low to High", "Price: High to Low", or "New Arrivals".
  - **Missing Quick Specs on Cards:** Cards show name, discounted price, and MRP, but omit critical decision metrics such as dimensions or scent options.
  - **Uncropped Card Aspect Ratios:** Varying image dimensions produce uneven card heights, causing a ragged, unaligned grid layout on desktop.

---

### 2.4. Product Detail Page (PDP) Experience (`#/product/:slug`)
- **Image Gallery (`#prodThumbs`):**
  - Main hero display with thumbnail strip below.
  - *Issue:* No pinch-to-zoom on mobile; no full-screen lightbox modal to inspect delicate floral petal textures.
- **Pricing & Discounts:**
  - Clear display of selling price, strikethrough MRP, and promotional badge (e.g. "Save 35%").
- **Customization & Scent Selection:**
  - Scent selector dropdown displaying 12 universal fragrances.
  - *UX Issue:* Scent options are bare names (e.g. "Ocean Bliss", "Sweet Blossom") with zero descriptive notes, leaving shoppers guessing what the candle actually smells like.
  - Personalization text area allows adding custom names or gift messages.
- **Specifications & Care Information:**
  - *Severe Information Gap:* Net wax weight (grams) and burn time (hours) are missing for over 98% of catalogue records. In the candle industry, burn time is the #1 value metric customers look for before purchase.

---

### 2.5. Checkout & Conversion Funnel (The WhatsApp Model)
- **Current Flow:**
  ```
  [Product Detail] 
         │ 
         ▼ (User selects scent & adds custom note)
  [Click "Order on WhatsApp"]
         │
         ▼ (Redirects to wa.me/919999217589)
  [Pre-filled WhatsApp Message Formatted]
  "Hello Flaura! I want to order: Heart Shaped Candle (₹479), Scent: Lavender, Note: Happy Birthday Priya"
         │
         ▼ (Manual chat negotiation with brand owner)
  [Manual address collection & UPI QR payment sharing]
  ```
- **Strengths of Current Model:**
  - Near-zero technical overhead for payment gateways.
  - Deep personal connection and high customer reassurance.
  - Allows manual confirmation of custom personalization details.
- **Severe Conversion Bottlenecks:**
  - **Cart Abandonment at Chat Handoff:** Up to 50% of modern Indian digital shoppers abandon carts when forced to leave a browser to conduct manual WhatsApp conversations.
  - **No Instant 24/7 Purchases:** Nighttime shoppers cannot complete an order if the brand owner is asleep.
  - **Order Tracking Friction:** Tracking numbers and shipment updates must be manually sent via chat, consuming hours of owner time.

---

## 3. Heuristic & Accessibility (WCAG) Evaluation

| Usability Heuristic | Current Rating | Specific Observation & Defect |
| :--- | :--- | :--- |
| **Visibility of System Status** | Poor | "Under Maintenance" bar remains active on live operational store; cart feedback lacks subtle animations. |
| **Match Between System & Real World**| Good | Terminology (*Melt, Scent, Pour, Cure*, *Love Hamper*) resonates strongly with Indian gifting customs. |
| **User Control & Freedom** | Moderate | Browser back button occasionally desynchronizes with hash routes, forcing a return to homepage. |
| **Consistency & Standards** | Moderate | Non-standard URL structure (`#/product/:slug`) breaks browser link-sharing previews on social apps. |
| **Recognition Rather Than Recall** | Poor | No fragrance descriptions; users must guess what "Cardamom" or "Ocean Bliss" smells like. |
| **Flexibility & Efficiency of Use**| Poor | No search, no sorting, no price filters, no instant checkout. |
| **Aesthetic & Minimalist Design** | Excellent | Beautiful typography, cohesive color palette, high emotional appeal. |
| **Accessibility (Color Contrast)** | Moderate | Muted caption color (`--ink-soft`) on light paper background sometimes falls below WCAG AA 4.5:1 ratio. |

---

## 4. Retain, Improve, Redesign Matrix

```
┌────────────────────────────────────────────────────────────────────────┐
│                        STRATEGIC UX ROADMAP                            │
├────────────────────────────────┬───────────────────────────────────────┤
│ RETAIN                         │ IMPROVE                               │
│ • "Warm Earth & Cream" Palette │ • Product Cards (uniform aspect ratio)│
│ • Fraunces + Jost Typography   │ • WhatsApp Funnel (hybrid dual-mode)  │
│ • Editorial Craft Storytelling │ • PDP Specifications (burn time/grams)│
│ • Real Customer Testimonials   │ • Cart Drawer (inline upselling)      │
│ • Personalization Text Areas   │ • Gallery Viewer (lightbox zoom)      │
├────────────────────────────────┼───────────────────────────────────────┤
│ REDESIGN                       │ ELIMINATE / FIX                       │
│ • Navigation & Mega Menu       │ • "Under Maintenance" Banner          │
│ • Multi-Facet Filters & Search │ • Single-File Monolithic SPA Bundle   │
│ • Fragrance Selection Cards    │ • Client-Side Admin Mutation          │
│ • Native Payment Gateway Flow  │ • Broken Google Drive Image Links     │
│ • Mobile Checkout Architecture │ • Unclean Hash-Based Routing          │
└────────────────────────────────┴───────────────────────────────────────┘
```
