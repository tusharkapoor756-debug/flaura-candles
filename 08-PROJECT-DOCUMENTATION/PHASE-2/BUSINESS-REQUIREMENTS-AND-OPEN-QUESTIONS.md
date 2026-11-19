# Flaura Scented Candles — Business Requirements, E-commerce Architecture & Open Questions

**Project:** Flaura Scented Candles E-commerce Transformation  
**Phase:** Phase 2 — Strategy, Information Architecture & UX Planning  
**Role:** Senior E-commerce Architect & Technical Strategist, Tushar Labs  
**Date:** November 2026  
**Document Reference:** `08-PROJECT-DOCUMENTATION/PHASE-2/BUSINESS-REQUIREMENTS-AND-OPEN-QUESTIONS.md`  

---

## 1. Executive Summary & Core Engineering Constraints

To ensure a seamless evolution from the existing manual WhatsApp store into a scalable, modern e-commerce platform, technical and operational requirements must be clearly divided into **Confirmed Specifications**, **Inferred Architectural Requirements**, and **Pending Client Business Decisions**.

### Non-Negotiable Architectural Principles:
1. **Dynamic Database as Source of Truth:** Zero hardcoding of product records, prices, inventory counts, categories, collections, or marketing banners into frontend code.
2. **Admin-Driven Storefront Management:** The platform must eventually provide a secure, authenticated Admin Panel allowing the brand owner to manage catalogue entities, toggle checkout modes, and update business content.
3. **Graceful Handling of Null Attributes:** Missing weights, burn times, or fragrance notes will remain `null`/empty in the database until explicitly supplied by the client via the Admin Panel, without breaking frontend templates or search queries.
4. **Historical Isolation:** The 16 seed-only catalogue items must remain classified as `HISTORICAL_PENDING_APPROVAL` and hidden from public storefront views until approved.
5. **Image Fidelity:** Authentic original photography will be served in its natural aspect ratio with modern WebP/AVIF optimizations without artificial modifications.

---

## 2. Requirement Classification Matrix

```
┌────────────────────────────────────────────────────────────────────────┐
│                   REQUIREMENTS CLASSIFICATION                          │
├───────────────────────────────┬────────────────────────────────────────┤
│ CONFIRMED (Evidence-Backed)   │ INFERRED (Industry Best Practices)     │
│ • 100% natural soy wax        │ • Hybrid Checkout (WhatsApp + Gateway) │
│ • 86 total products reconciled│ • Automatic Scent Pyramid Mapping      │
│ • WhatsApp ordering channel   │ • Shiprocket Courier Integration Hook  │
│ • Custom gift personalization │ • Post-burn Ceramic Repurposing Guide  │
│ • Reconciled price range      │ • Search & Multi-facet Filter System   │
│   (₹90 to ₹2,100)             │ • Mobile Bottom Navigation Bar         │
├───────────────────────────────┴────────────────────────────────────────┤
│ PENDING CLIENT DECISIONS                                               │
│ • Pricing for 4 live products (Lotus, Ceramic Stripped, Mandala, Bowl) │
│ • Disposition of 16 historical seed products (Publish vs Archive)      │
│ • Replacement photography for 65 Google Drive gated thumbnails         │
│ • Standardized wax weights and burn times for shipping tier rates      │
│ • Shipping flat-rate vs threshold-based free delivery policy           │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Detailed Business & Technical Requirements

### 3.1. Catalogue & Product Entity Schema
- **Confirmed:** 86 unique product records, categorized into 9 categories (Wax Sculptures, Ceramic Candles, Jar Candles, Bouquets, Urli Candles, Tea Lights, Pillar Candles, Cake Candles, Wax Sachets).
- **Inferred:**
  - Database schema must support `slug` routing (e.g. `/shop/sculptures/heart-shaped-candle`) with full Server-Side Rendering (SSR) or Static Site Generation (SSG) for complete Google Search indexability.
  - Multi-variant modeling: Enable selecting scent variations, color tones, and gift-wrapping options without duplicating base product records.
  - Promotional Engine: Dynamic `discount_tag` (e.g. "Save 35%") and automatic percentage calculation against MRP (`(MRP - Price) / MRP * 100`).

### 3.2. Dual-Mode Checkout Architecture (The Hybrid Model)
- **Confirmed:** Existing customers love the direct WhatsApp ordering channel (`wa.me/919999217589`) and manual UPI confirmation (Priya Chugh, ICICI UPI).
- **Inferred Architecture:**
  The Admin Panel must feature a global store switch: `STORE_CHECKOUT_MODE`:
  1. `WHATSAPP_ONLY`: Directs cart and PDP clicks to pre-formatted WhatsApp order chats.
  2. `PAYMENT_GATEWAY_ONLY`: Directs checkout through Razorpay / PhonePe / Cashfree with automated UPI, credit card, and netbanking flows.
  3. `HYBRID (RECOMMENDED)`: The PDP and Cart display a primary **"Pay Instantly Online"** button (for fast 24/7 checkout) alongside a secondary **"Order & Personalize on WhatsApp"** button (for custom consultations, bulk inquiries, or manual UPI transfers).

### 3.3. Shipping & Logistics Integration (Shiprocket / Delhivery)
- **Confirmed:** Flaura ships across India in damage-proof protective corrugated packaging.
- **Inferred Architecture:**
  - Create integration webhooks for **Shiprocket API** within Admin Settings.
  - Allow the admin to toggle `LIVE_SHIPPING_RATES` vs `FLAT_RATE_SHIPPING` (e.g. Flat ₹79 nationwide, Free shipping above ₹999).
  - PIN code serviceability check on product pages before checkout.

### 3.4. Administrative Management Capabilities
Through the future secure Admin Panel, the brand owner must be able to:
- **Product Management:** Create, edit, draft, archive, and delete products; upload multi-image galleries; manage inventory stock counters (`IN_STOCK`, `MADE_TO_ORDER`, `OUT_OF_STOCK`).
- **Category & Collection Management:** Reorder homepage collections, create seasonal tags (e.g. "Diwali 2026", "Valentine's Curations").
- **Content & Announcement Management:** Update top announcement bar text and toggle status; edit FAQ accordions; update candle care and shipping policies; publish journal articles.
- **Storefront Settings:** Toggle checkout mode; enter payment gateway API keys (stored encrypted server-side); manage UPI QR codes and phone numbers.

---

## 4. Pending Client Decisions & Open Questions

The following questions must be answered by the brand owner (Flaura) to finalize Phase 2 wireframes and Phase 3 database seeding:

### Decision 1: Pricing for 4 Live Unpriced Products
*Context:* The following 4 products are listed on the live storefront but have blank price values in the source catalog:
1. `FLAURA-LIVE-001` — **Lotus Candle** (`product-mu5ler4n`)
2. `FLAURA-LIVE-002` — **Ceramic Stripped jar candle** (`product-mu5leltb`)
3. `FLAURA-LIVE-003` — **Mandala Candles** (`product-mu5ldo54`)
4. `FLAURA-LIVE-007` — **Wooden Bowl Candle** (`product-mtydglwk`)
- *Question for Client:* What are the active selling prices and original MRPs for these 4 items?

### Decision 2: Approval of 16 Historical Seed Products
*Context:* 16 products from the initial design seed are currently preserved in `HISTORICAL_PENDING_APPROVAL` status (e.g. *Tree Candle*, *Baby Shower Tray Candle*, *Love Jar*, *Hammer Urli*).
- *Question for Client:* Which of these 16 products should be reactivated in the new catalogue, and which should be permanently archived?

### Decision 3: Delivery Timeline & Shipping Charges
*Context:* The current site copy states small-batch hand pouring, but lacks explicit shipping pricing.
- *Question for Client:*
  - What is the standard shipping rate across India? (e.g., Flat ₹70, Flat ₹99, or calculated by weight)?
  - Is there a free shipping order threshold? (e.g., Free delivery on orders above ₹999 or ₹1,499)?
  - What is the guaranteed dispatch lead time? (e.g., 2–4 business days)?

### Decision 4: Fragrance Profile Standardization
*Context:* Flaura offers 12 universal fragrances during checkout (Lavender, Cardamom, Vanilla, Sandalwood, Sweet Blossom, Ocean Bliss, Coffee, Clove, Jesmin, Orange, Rose, New fragrance).
- *Question for Client:* 
  - Are all 12 fragrances available for every candle category, or are certain fragrances reserved for specific vessels?
  - Does the client have specific scent descriptions or top/heart/base notes they want listed for each scent?

### Decision 5: Gated Google Drive Image Replacement
*Context:* 65 secondary gallery images from Google Drive returned private sign-in HTML pages.
- *Question for Client:* Can the client provide direct link-sharing access or local original image files for these secondary gallery angles?

---

## 5. Phase 2 Roadmap & Next Immediate Task

With the completion of the Brand Discovery, UX Audit, Competitor Benchmarking, and Business Requirements:

```
[Phase 2 Milestone 1: Brand & Website Discovery Audit] ◄─── (COMPLETED)
                     │
                     ▼
[Phase 2 Milestone 2: Information Architecture & Sitemap] ◄─── (RECOMMENDED NEXT TASK)
  • Comprehensive hierarchical sitemap (Desktop & Mobile)
  • URL routing taxonomy & taxonomy mapping
  • User flow diagrams (Instant Checkout vs WhatsApp Personalization)
                     │
                     ▼
[Phase 2 Milestone 3: Low-Fidelity Wireframes]
  • Homepage layout & hero banner structure
  • Shop & Category multi-facet filter system
  • Product Detail Page with Scent Selector & Care Tabs
  • Cart Drawer & Dual-Checkout Modal
```

**Recommendation:** Await client feedback on Open Questions while proceeding immediately to **Milestone 2: Information Architecture, Taxonomy & User Journey Mapping**.
