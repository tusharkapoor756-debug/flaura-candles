# Flaura Scented Candles — Storefront Navigation & Global Wayfinding Plan

**Project:** Flaura Scented Candles E-commerce Transformation  
**Phase:** Phase 2 — Milestone 2 (Navigation Architecture)  
**Role:** Senior UX Strategist & Information Architect, Tushar Labs  
**Date:** November 2026 (Final Targeted Wireframe & Evidence Pass)  
**Document Reference:** `08-PROJECT-DOCUMENTATION/PHASE-2/INFORMATION-ARCHITECTURE/STOREFRONT-NAVIGATION-PLAN.md`  

---

## 1. Navigation Strategy & Information Hierarchy

Storefront navigation must solve the fundamental discoverability bottlenecks identified during the Phase 1 and Phase 2 discovery audits: **the complete lack of search, unguided categorization, missing collection showcases, and mobile navigation friction**.

### 1.1. Core Navigation Objectives:
1. **Desktop Direct Access (Proposed):** Provide structured dropdown / mega-menu access so shoppers can navigate directly to every single one of the 9 verified categories as well as the 2 verified collections, without forcing users through an unstructured 70-product catalog.
2. **Harmonized Mobile-First Wayfinding (Proposed):** Optimize the mobile top bar and provide a consistent 4-item bottom navigation dock (`🏠 Home`, `🕯️ Shop`, `❤️ Hampers`, `💬 WhatsApp`) that aligns perfectly across navigation wireframes and specifications without duplicating search or causing thumb-zone clutter.
3. **Explicit Direct Category Accessibility:** Every one of the 9 verified categories must have its own direct, dedicated link on both desktop and mobile. Micro-grouping in visual desktop columns is purely structural; it does not replace individual category links.
4. **Taxonomy & Overlap Integrity:** Maintain strict separation between product categories (exclusive taxonomy: each product belongs to 1 of 9 categories) and curated collections (non-exclusive marketing groupings: products can belong to a collection across different categories). Do not infer physical material from product names or collection membership.
5. **Release 1 Checkout Consistency (`WHATSAPP_ONLY`):** The shopping cart drawer and quick-order links route cleanly to assisted WhatsApp order generation (`Order on WhatsApp`). No broken, mock, or disabled online payment gateway buttons are rendered in Release 1.

---

## 2. Global Top Announcement Bar & Carousel Architecture

- **Position:** Pinned at the very top of every viewport above the primary header.
- **Visual Styling:** Rich espresso background (`--ink: #241a12`) with refined warm antique gold typography (`--gold: #c7a45b`).
- **Release 1 Storefront Announcement Default:** **ALL SLIDES SET TO OFF BY DEFAULT**. Because the exact phrasing of all marketing copy, service proposals, and shipping thresholds requires explicit owner approval, the announcement bar is kept disabled (`active: false`) in the baseline storefront configuration until Priya Chugh formally approves the copy. Verified WhatsApp contact channels remain accessible via the header, footer, cart drawer, and mobile bottom dock.

### 2.1. Dynamic Slide Specifications & Default State:
- **Slide 1:** *"Connect directly with our studio on WhatsApp for orders and inquiries"* (`PROPOSED COPY / CLIENT VERIFIED CONTACT CHANNEL`) — **Status: OFF BY DEFAULT**. While the studio WhatsApp number (`+91 99992 17589`) is physically verified, the exact announcement phrasing is proposed marketing copy that remains off by default until Priya Chugh explicitly approves the wording.
- **Slide 2:** *"Order custom gift hampers on WhatsApp"* (`PROPOSED / CLIENT APPROVAL REQUIRED`) — **Status: OFF BY DEFAULT**. Custom hamper assembly and bespoke packaging are proposed services requiring owner operational approval.
- **Slide 3:** *"Free domestic delivery on orders above ₹999"* (`CLIENT APPROVAL REQUIRED`) — **Status: OFF BY DEFAULT**. Locked inactive until Priya Chugh explicitly approves the minimum order threshold and courier cost absorption.
- **Slide 4 (Legacy Claim):** *"Handcrafted in small batches in India · 100% Natural Soy Wax"* (`EXISTING WEBSITE CLAIM / CLIENT APPROVAL REQUIRED`) — **Status: OFF BY DEFAULT**. Soy wax composition and artisanal claims originate from legacy marketing copy and are kept out of active promotional announcements until formally approved.

### 2.2. Legacy Maintenance Banner Status:
- **Status:** `PRODUCTION VERIFICATION REQUIRED`
- *Audit Requirement:* The legacy bug on the live website displaying `"Under Maintenance"` must be verified as resolved in the production deployment environment. Do not treat this defect as permanently resolved until verified live under actual production hosting.
- The Admin Settings panel provides an explicit master toggle (`active: true/false`) and rich text editor for the announcement bar.

### 2.3. Carousel Accessibility & Motion Standards:
- **Audit Classification:** `ACCESSIBILITY IMPLEMENTATION REQUIREMENT — TESTING REQUIRED`
- To meet accessibility standards, the actual technical implementation must undergo comprehensive testing across:
  1. **Keyboard Operability Testing:** Full interaction via `Tab`, `Shift+Tab`, and arrow keys with prominent, high-contrast visible focus rings.
  2. **Screen-Reader Testing:** Announcements and control states verified across NVDA, JAWS, and VoiceOver.
  3. **Focus Management Testing:** Focus retention during slide cycling and pause states.
  4. **Color Contrast Verification (Empirical Testing Required):**
     - **Normal Text (< 18pt or < 14pt bold):** Contrast ratio ≥ 4.5:1 against background.
     - **Large Text (≥ 18pt or ≥ 14pt bold):** Contrast ratio ≥ 3.0:1 against background.
     - **Non-Text UI Components & Graphical Objects:** UI boundaries, active focus rings, and icons must achieve contrast ratio ≥ 3.0:1 against adjacent colors.
  5. **Reduced-Motion Testing (`prefers-reduced-motion: reduce`):** Verified immediate static presentation/opacity cuts without slide animations or auto-rotation.
  6. **Touch Interaction Testing:** Reliable swipe and tap responses on mobile viewports.
  7. **Rotation Timing & Controls:** Default relaxed interval (7 seconds) with immediate pause on hover (`mouseenter`), focus (`focusin`), or touch (`touchstart`), accompanied by a dedicated pause/play toggle button.
- *Compliance Note:* WCAG 2.1 AA compliance cannot be claimed prior to actual empirical testing evidence.

### 2.4. Server-Side Content Sanitization:
- **Security Requirement:** All announcement text and admin-managed marketing notices configured in `/admin/content/banners` must undergo strict server-side HTML sanitization (e.g., using DOMPurify / sanitize-html on the Node.js/Next.js server layer) before being rendered on the public storefront.
- Arbitrary inline `<script>` tags, event handlers (`onload`, `onerror`), and untrusted iframes are stripped to prevent Cross-Site Scripting (XSS).

---

## 3. Desktop Header Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│ [TOP ANNOUNCEMENT BAR: (OFF by default — Activated only upon Client Copy Approval)]             │
├─────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                 │
│  [FLAURA LOGO]      Shop Candles ▾    Collections ▾    Our Story    The Journal    Contact      │
│   (Artisan Serif)                                                                               │
│                                                   [🔍 Search]              [🛍️ Cart (3) ₹1,240] │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 3.1. Desktop Navigation Items Breakdown

1. **Brand Logo (Left / Center):** Links to root `/`. Rendered as an accessible SVG vector asset with `aria-label="Flaura Scented Candles Home"`.
2. **"Shop Candles" Dropdown (`PROPOSED` Mega-Menu Architecture):**
   *Every single one of the 9 verified categories has an individual, directly clickable link:*
   - **Column 1: Sculptural & Novelty Candles**
     - [Wax Sculptures](/category/wax-sculptures) *(12 live products)*
     - [Cake Candles](/category/cake-candles) *(3 live products)*
     - [Pillar Candles](/category/pillar-candles) *(1 live product)*
   - **Column 2: Vessels & Decor**
     - [Ceramic Candles](/category/ceramic-candles) *(23 live products — specific category)*
     - [Jar Candles](/category/jar-candles) *(13 live products)*
     - [Urli Candles](/category/urli-candles) *(3 live products)*
   - **Column 3: Floral Bouquets & Everyday Aromatics**
     - [Bouquets](/category/bouquets) *(11 live products)*
     - [Tea Lights](/category/tea-lights) *(2 live products)*
     - [Wax Sachets](/category/wax-sachets) *(2 live products)*
     - *[Shop All 70 Candles](/shop)* *(Direct catalog index)*
   - **Column 4: Featured Curated Highlight (`PROPOSED` Promotional Card)**
     - Visual editorial card: *"Explore The Ceramic Collection"* (`PROPOSED PROMO CARD`). Links to `/collections/ceramic-collection`. *(Note: Specific material claims such as "stoneware" have been removed; do not infer physical material from collection membership).*
3. **"Collections" Dropdown:**
   - **Verified Collections (Confirmed Ground Truth):**
     - [The Ceramic Collection](/collections/ceramic-collection) *(27 live verified products)*
     - [Love Hamper Collection](/collections/love-hamper) *(4 live verified products)*
   - *(Note on Proposed Services):* Bespoke gift consultations and custom gift box workflows remain documented as `PROPOSED / CLIENT APPROVAL REQUIRED` in project decision registers and are omitted from active navigation until approved by Priya Chugh.
4. **"Our Story":** Links to `/about` (Studio origin narrative).
5. **"The Journal":** Links to `/journal` (Candle care guidance, candle knowledge, gifting ideas).
6. **"Contact":** Links to `/contact` (WhatsApp contact page for direct WhatsApp inquiries and orders). *(Note: Assumed operating hours, unverified email, and any unapproved inquiry form are omitted; the page serves strictly as a WhatsApp contact channel in Release 1).*

### 3.2. Header Utility Icons (Right)
- **Predictive Search Trigger (`🔍`) (`PROPOSED`):** Expands an accessible search drawer with instant query matching across titles, scents, and categories.
- **Cart Button (`🛍️`):** Displays item counter badge and total; opens slide-over Cart Drawer with Release 1 `[💬 Order on WhatsApp]` manifest generation.
- *(Note on Customer Accounts):* Customer login icon (`👤`) is classified as a **Proposed Release 2 Extension** and is omitted during Release 1 to eliminate dead routes.

---

## 4. Mobile Navigation & Touch Wayfinding

### 4.1. Harmonized Mobile Layout

To ensure absolute consistency across navigation objectives, wireframes, and specifications, the mobile information architecture standardizes on:
- **Mobile Top Bar:** Menu trigger, Centered Logo, Predictive Search icon, and Cart Drawer trigger.
- **Mobile Bottom Navigation Dock (`PROPOSED`):** 4 high-frequency thumb-zone touch targets (`🏠 Home`, `🕯️ Shop`, `❤️ Hampers`, `💬 WhatsApp`).
- **No Search Duplication:** Search resides in the top utility header and inside the expanded navigation drawer; it is intentionally excluded from the bottom dock to avoid redundant controls and preserve precious touch space.

```
┌──────────────────────────────────────────────────┐
│ [≡ Menu]           [FLAURA LOGO]    [🔍] [🛍️ (2)] │
├──────────────────────────────────────────────────┤
│                                                  │
│                    HERO BANNER                   │
│                                                  │
├──────────────────────────────────────────────────┤
│                                                  │
│                 BODY CONTENT                     │
│                                                  │
├──────────────────────────────────────────────────┤
│ [🏠 Home]    [🕯️ Shop]    [❤️ Hampers]   [💬 WhatsApp]│
└──────────────────────────────────────────────────┘
```

### 4.2. Mobile Slide-Over Drawer Navigation Accordion

The mobile slide-over drawer provides complete, unhindered access to all store taxonomy:

1. **Search Input Bar:** Pinned at the top of the drawer with clear button.
2. **Shop by Category (Expandable Accordion — All 9 Verified Categories Accessible):**
   - [All Candles (70 Products)](/shop)
   - [Wax Sculptures (12)](/category/wax-sculptures)
   - [Ceramic Candles (23)](/category/ceramic-candles)
   - [Jar Candles (13)](/category/jar-candles)
   - [Bouquets (11)](/category/bouquets)
   - [Urli Candles (3)](/category/urli-candles)
   - [Cake Candles (3)](/category/cake-candles)
   - [Tea Lights (2)](/category/tea-lights)
   - [Wax Sachets (2)](/category/wax-sachets)
   - [Pillar Candles (1)](/category/pillar-candles)
3. **Shop by Collection (Expandable Accordion — Verified Collections Only):**
   - [The Ceramic Collection (27 Products)](/collections/ceramic-collection) *(Verified Collection)*
   - [Love Hamper Collection (4 Products)](/collections/love-hamper) *(Verified Collection)*
   - *(Note: Bespoke gift consultation link is omitted from default drawer pending client approval).*
4. **Brand & Educational Pages:**
   - [Our Story](/about)
   - [The Flaura Journal & Candle Care](/journal)
   - [Ordering FAQs](/faqs)
   - [Shipping & Replacement Policies](/policies/shipping-and-delivery)
   - [Contact Studio (WhatsApp)](/contact)
5. **Direct Studio Contact Bar:** Pinned at bottom of drawer: *"Have a question about a candle? Chat with us on WhatsApp"*. *(Note: Distinguishes ordinary WhatsApp inquiries from any formal consultation service).*

### 4.3. Mobile Bottom Sticky Navigation Dock (`PROPOSED`)

The 4 fixed touch targets at the bottom of mobile viewports (< 768px):
1. `🏠 Home` — Instant viewport reset to `/`.
2. `🕯️ Shop` — Direct navigation to `/shop` (Master catalog).
3. `❤️ Hampers` — Direct shortcut to gift hampers (`/collections/love-hamper`).
4. `💬 WhatsApp` — Launches direct WhatsApp conversation with pre-filled greeting (`wa.me/919999217589`), firing telemetry event `WHATSAPP_CLICKED`.

---

## 5. Category vs. Collection Count Clarification (Taxonomy Overlap)

To prevent operational and mathematical confusion, all team members and documentation must observe the structural distinction between categories and collections:

| Taxonomy Type | Relationship to Products | Verified Counts in Catalogue | Overlap Explanation |
| :--- | :--- | :--- | :--- |
| **Product Category** (`category`) | **Exclusive (1-to-1):** Every product belongs to exactly ONE of the 9 categories. | 70 Live Active Products across 9 categories:<br/>- Wax Sculptures: 12<br/>- Ceramic Candles: 23<br/>- Jar Candles: 13<br/>- Bouquets: 11<br/>- Urli Candles: 3<br/>- Cake Candles: 3<br/>- Tea Lights: 2<br/>- Wax Sachets: 2<br/>- Pillar Candles: 1 | Sum of products across all 9 categories equals exactly the 70 live active products (70 + 16 historical = 86 total). |
| **Product Collection** (`collection`) | **Non-Exclusive Curations (0-to-Many):** Marketing groupings that can span across multiple categories. | 2 Verified Collections:<br/>- Ceramic Collection: 27 products<br/>- Love Hamper Collection: 4 products<br/>*(52 products have no collection assigned)* | **Crucial Distinction:** The *Ceramic Collection* contains 27 products. This does **not** mean the *Ceramic Candles* category has 27 products. The Ceramic Collection includes products from the Ceramic Candles category (23 items) plus related products catalogued in other categories (e.g. jars or decorative trays). Collections are curated marketing overlays, not mutually exclusive physical categories. Do not infer specific physical material composition (e.g. stoneware) from collection membership. |

---

## 6. Comprehensive Footer Information Architecture & Claim Audit

The global footer anchors brand credibility, legal disclosures, and customer reassurance. Every detail is audited and attributed to its factual evidentiary tier.

In accordance with the **Release 1 `WHATSAPP_ONLY`** operational architecture:
- **Public Footer Scope:** Displays exclusively confirmed contact channels, regulatory policy links, and approved catalog navigation.
- **Payment & Checkout:** Labeled strictly as **`Order on WhatsApp`**. No public UPI IDs, bank details, or payment gateways are published. Verified payment instructions are shared privately on WhatsApp only after order details, stock availability, and shipping terms are confirmed.
- **Unapproved Content Suppressed:** Unapproved email addresses, unverified studio operating hours, unverified physical studio locations, unverified material/repurposing claims, and unapproved wedding/bulk gifting services are **withheld from the default public footer wireframe** until explicit client authorization.

```
┌───────────────────────────────────────────────────────────────────────────────────────────────┐
│                                    FLAURA SCENTED CANDLES                                     │
├──────────────────────┬──────────────────────┬──────────────────────┬──────────────────────────┤
│ SHOP ALL CATEGORIES  │ ABOUT THE STUDIO     │ CARE & SUPPORT       │ CONNECT & ORDERS         │
│ • Wax Sculptures     │ • Our Story          │ • Candle Care Guide  │ • WhatsApp: +91 99992... │
│ • Ceramic Candles    │ • The Flaura Journal │ • Ordering FAQs      │ • Instagram: @flaura_co  │
│ • Bouquets           │ • Contact Studio     │ • Shipping & Delivery│ • WhatsApp Inquiries     │
│ • Jar Candles        │                      │ • Returns & Policies │ • Order on WhatsApp      │
│ • Urli Candles       │                      │ • Privacy Policy     │                          │
│ • Cake Candles       │                      │ • Terms & Conditions │                          │
│ • Tea Lights         │                      │                      │                          │
│ • Wax Sachets        │                      │                      │                          │
│ • Pillar Candles     │                      │                      │                          │
│ • Curated Collections│                      │                      │                          │
├──────────────────────┴──────────────────────┴──────────────────────┴──────────────────────────┤
│ © 2026 Flaura Scented Candles. All rights reserved.                                           │
└───────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 6.1. Detailed Footer Attribute Evidential Audit:

| Footer Detail | Content / String | Evidential Classification | Evidence Source & Operational Rule |
| :--- | :--- | :--- | :--- |
| **WhatsApp Number** | `+91 99992 17589` | `CLIENT VERIFIED` | Extracted from original website `wa.me` links, confirmed in Phase 1 audit. Displayed in public footer. |
| **Instagram Handle** | `@flaura_co` | `CLIENT VERIFIED` | Extracted from live header/footer social link `instagram.com/flaura_co`. Displayed in public footer. |
| **Studio Email** | `[Pending Client Approval]` | `CLIENT APPROVAL REQUIRED` | Original site lacked a verified email address. `hello@flaurascentedcandles.in` is proposed but **withheld from public footer display** until Priya Chugh confirms official email address. |
| **Studio Hours** | `[Pending Client Approval]` | `CLIENT APPROVAL REQUIRED` | Proposed operational response window is **withheld from public footer display** until Priya Chugh confirms official operating hours. |
| **Physical Studio Location** | `[Pending Client Approval]` | `CLIENT APPROVAL REQUIRED` | Specific studio city/state address is **withheld from public footer display** until Priya Chugh confirms exact physical studio disclosure. |
| **Checkout Workflow** | `Order on WhatsApp` | `CONFIRMED OPERATIONAL RULE` | **Release 1 is `WHATSAPP_ONLY`.** Verified UPI ID (`priyachugh27@okicici`) is withheld from public storefront display and shared privately by the owner after order agreement. |
| **Consultation & Bulk Services** | Ordinary WhatsApp order inquiries | `CONFIRMED OPERATIONAL RULE` | Distinguishes standard WhatsApp ordering and product inquiries from formal bespoke consultation or bulk/wedding favor services. No bespoke consultation or wedding favor service is advertised without explicit client approval. |
| **Soy Wax Claim** | "100% Pure Soy Wax" | `EXISTING WEBSITE CLAIM / CLIENT APPROVAL REQUIRED` | Sourced from original website copy. Not independently verified by chemical/laboratory testing; kept out of public footer claims until approved. |
| **Vessel Repurposing** | "Designed to be repurposed as home decor" | `EXISTING WEBSITE CLAIM / CLIENT APPROVAL REQUIRED` | Sourced from original website marketing copy. Kept out of default public footer claims until approved. |
| **Breakage Guarantee** | Free transit replacement with 24-hr unboxing photo/video | `EXISTING WEBSITE CLAIM / CLIENT APPROVAL REQUIRED` | Stated on existing website returns page. Documented as existing policy awaiting operational confirmation before publishing. |

---

## 7. Funnel State Definitions & Telemetry Integrity

To ensure zero ambiguity across customer and operational workflows in Release 1:

1. **`WHATSAPP_CLICKED` (Website Outbound Intent):** Client-side telemetry event triggered when a visitor clicks `[💬 Order on WhatsApp]` on the Product Detail Page, Cart Drawer, or Mobile Dock. Recorded in web analytics as outbound referral traffic only; does not indicate a conversation started or an order placed.
2. **`INQUIRY_RECEIVED` (Studio Contact Event):** An operational event manually recorded by Priya Chugh when the shopper's message arrives in WhatsApp Business and is reviewed by studio staff.
3. **`ORDER_CREATED` (Admin Transaction Record):** An administrative record created in `/admin/orders` once items, quantities, fragrance options, customization notes, and shipping address are confirmed with the customer. Initial state: `payment_status = UNPAID`, `fulfillment_status = UNFULFILLED`.
4. **`PAYMENT_VERIFIED` (`payment_status = PAID`):** Manual administrative transition executed **only** after Priya Chugh verifies actual credit in the ICICI bank account. Customer payment screenshots or UTR numbers alone do not authorize this state.
