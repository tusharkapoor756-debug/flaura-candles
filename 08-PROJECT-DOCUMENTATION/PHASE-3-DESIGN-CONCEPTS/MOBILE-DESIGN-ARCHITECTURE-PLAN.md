# Flaura Scented Candles — Mobile-First Design & Layout Architecture Plan

> **Design Direction & Context:**
> - **Primary Brand Palette:** Deep Ink (`#241a12`), Warm Cream (`#f6efe4`), Antique Paper (`#fbf8f2`), Pure Wax (`#fffcf7`), Antique Gold (`#c7a45b`), Soft Mocha (`#a2825c`), Festive Marigold (`#e2952b`), WhatsApp Action Green (`#1e7e34`).
> - **Typography:** *Fraunces* (Editorial Serif for brand headlines & craftsmanship feel) + *Jost* (Clean geometric sans-serif for responsive readability and microcopy).
> - **Operational Core:** Release 1 is strictly **Assisted WhatsApp Checkout** (`+91 99992 17589`). No fake payment gateways. Private bank details shared privately on chat only.

---

## 1. Core Mobile Design System & Viewport Constraints (390px Baseline)

```
┌──────────────────────────────────────────────┐  0px
│ [Top Notification / Banner - Proposed]       │  (36px height)
├──────────────────────────────────────────────┤
│ ☰  [Flaura Studio Logo]              🔍   🛒 │  Header App Bar (56px)
├──────────────────────────────────────────────┤
│                                              │
│                                              │
│               DYNAMIC VIEWPORT               │
│            (Scrollable Content Area)         │
│                                              │
│                                              │
├──────────────────────────────────────────────┤
│  [🏛️ Home]   [🕯️ Shop]   [🎁 Hampers]   [💬 WA] │  Sticky Bottom Dock (64px)
└──────────────────────────────────────────────┘  Viewport Base: 844px
```

### Mobile Layout Principles:
1. **Thumb-Zone Optimization:** Critical interactive triggers (WhatsApp Order, Bottom Nav Dock, Filter Drawer, Variant Selectors) sit strictly within the bottom 40% of the screen.
2. **Zero Horizontal Overflow:** Container padding is locked to `16px` on phone viewports; card grids use CSS `grid-template-columns: repeat(2, 1fr)` or single-column stacked blocks with strict `box-sizing: border-box`.
3. **Touch Target Standard:** Minimum tap target of `44 × 44px` across all navigation links, size pills, and quantity modifiers.

---

## 2. All Page Layouts (Detailed Visual Wireframes)

### Page 1: Mobile Homepage (`/`)
```
┌────────────────────────────────────────┐
│ ☰  (Logo) Flaura Candles        🔍  🛒 │  Sticky Top Bar
├────────────────────────────────────────┤
│ [ HERO BANNER: Warm Studio Ambience ] │
│  "Artisanal Soy Candles Poured with    │
│   Intention in India"                  │
│  [ Explore Categories ↓ ] [ Order WA ] │
├────────────────────────────────────────┤
│ 🏷️ SHOP BY CATEGORY (Horizontal Scroll) │
│ [Sculptures] [Ceramics] [Jars] [Urlis] │
├────────────────────────────────────────┤
│ ✨ VERIFIED HIGHLIGHTS (2-Column Grid)  │
│ ┌──────────────────┐┌──────────────────┐│
│ │ [Photo: Tray]    ││ [Photo: Daisy]   ││
│ │ Bubble Tray      ││ Daisy Jar Candle ││
│ │ ₹162  MRP ₹270   ││ ₹300  MRP ₹500   ││
│ │ [-40%]           ││ [-40%]           ││
│ │ [Order on WA 💬] ││ [Order on WA 💬] ││
│ └──────────────────┘└──────────────────┘│
├────────────────────────────────────────┤
│ 🎁 THE CURATED COLLECTIONS             │
│ • The Ceramic Collection (27 Items)    │
│ • Love Hamper Collection (4 Items)     │
├────────────────────────────────────────┤
│ 📜 STUDIO INTEGRITY & ARTISAN PLEDGE   │
│ Hand-poured • Clean-burning wax        │
│ Reusable vessels                       │
└────────────────────────────────────────┘
```

---

### Page 2: Mobile Category & Collection Catalogue (`/collections/[slug]`)
```
┌────────────────────────────────────────┐
│ ← Ceramic Candles (23 items)      🔍   │
├────────────────────────────────────────┤
│ [ Filter / Sort Chips: Low-High | In Stock ]
├────────────────────────────────────────┤
│ 2-COLUMN PRODUCT GRID:                 │
│ ┌──────────────────┐┌──────────────────┐│
│ │ [Authentic Image]││ [Authentic Image]││
│ │ Ceramic Bowl     ││ Cactus Tray      ││
│ │ ₹450             ││ ₹250             ││
│ │ Size: 10×10 cm   ││ Size: 8×12 cm    ││
│ │ [Quick View]     ││ [Quick View]     ││
│ └──────────────────┘└──────────────────┘│
│ ┌──────────────────┐┌──────────────────┐│
│ │ [Authentic Image]││ [Authentic Image]││
│ │ Flower Urli      ││ Stripped Jar     ││
│ │ ₹350             ││ [Price on WA]    ││
│ │ [Quick View]     ││ [Inquire WA]     ││
│ └──────────────────┘└──────────────────┘│
└────────────────────────────────────────┘
```
*Note on 4 Unpriced Products:* Shows a clean, honest *"Price on Request / Inquire on WhatsApp"* badge until Priya approves their formal catalogue pricing.

---

### Page 3: Mobile Product Detail Page (`/products/[slug]`)
```
┌────────────────────────────────────────┐
│ ← Back to Ceramics               ❤️  ↗ │
├────────────────────────────────────────┤
│ [ SWIPEABLE IMAGE CAROUSEL ]           │
│  ● ○ ○  (High-res authentic studio shot│
├────────────────────────────────────────┤
│ Bubble Tray                            │
│ ₹162  <span class="mrp">₹270</span>    │
│ [Verified Dimensions: 14 × 14 × 2 cm]  │
├────────────────────────────────────────┤
│ 🌸 SELECT FRAGRANCE (Proposed):        │
│ [ Lavender ] [ French Vanilla ] [ Rose]│
│ [ Mogra ]    [ Sandalwood ]    [ Oud ] │
├────────────────────────────────────────┤
│ 🎁 GIFT OPTIONS (Proposed):            │
│ [✓] Add complimentary handwritten note │
│ [ Type recipient message...          ] │
├────────────────────────────────────────┤
│ 📦 DISPATCH & CRAFT DETAILS:           │
│ • Made to order (2-4 business days)    │
│ • Reusable stone-finish ceramic vessel │
├────────────────────────────────────────┤
│ 🟢 STICKY BOTTOM ACTION:               │
│ [ 💬 Order on WhatsApp (+91 99992...) ]│
└────────────────────────────────────────┘
```

---

### Page 4: Slide-Over Cart Drawer & WhatsApp Order Generator
```
┌────────────────────────────────────────┐
│ 🛒 Your Candle Selection (2)        ✕  │
├────────────────────────────────────────┤
│ 1. Bubble Tray                   ₹162  │
│    Scent: French Vanilla               │
│    Qty: 1 [ - 1 + ]                    │
│                                        │
│ 2. Daisy Jar Candle              ₹300  │
│    Scent: Lavender                     │
│    Qty: 1 [ - 1 + ]                    │
├────────────────────────────────────────┤
│ Subtotal:                        ₹462  │
│ Shipping: Calculated by studio via chat│
├────────────────────────────────────────┤
│ AUTOMATIC WHATSAPP MESSAGE PREVIEW:    │
│ ┌────────────────────────────────────┐ │
│ │ "Hello Flaura! I'd like to order:  │ │
│ │  - 1x Bubble Tray (₹162, Vanilla)  │ │
│ │  - 1x Daisy Jar (₹300, Lavender)   │ │
│ │  Total: ₹462. Please confirm!"     │ │
│ └────────────────────────────────────┘ │
│ [ 🚀 Continue to WhatsApp Chat ]       │
└────────────────────────────────────────┘
```

---

### Page 5: Mobile Admin Console (Back-Office for Priya)
```
┌────────────────────────────────────────┐
│ [Logo] Flaura Admin Console     🔔 👤 │
├────────────────────────────────────────┤
│ 📊 TODAY'S STUDIO OVERVIEW (Sample)    │
│ ┌──────────────────┐┌──────────────────┐│
│ │ Orders Awaiting  ││ Verified Paid    ││
│ │ 3 Pending        ││ ₹3,450           ││
│ └──────────────────┘└──────────────────┘│
├────────────────────────────────────────┤
│ 📦 QUICK FULFILLMENT ACTIONS:          │
│ • Order #FL-084: Bubble Tray + Daisy   │
│   Payment: [ Verified Paid  ▼ ]        │
│   Stage:   [ Pouring Candle ▼ ]        │
│                                        │
│ • Order #FL-085: Ceramic Big Bowl      │
│   Payment: [ Awaiting Bank Credit ▼ ]  │
│   Stage:   [ On Hold        ▼ ]        │
├────────────────────────────────────────┤
│ 🕯️ CATALOGUE TOGGLE:                   │
│ Lotus Candle:      [ Active / In Stock]│
│ Daisy Jar:         [ Active / Made-Ord]│
│ Wax Sachet Set:    [ Sold Out Pause   ]│
└────────────────────────────────────────┘
```

---

## 3. Verified Data Breakdown for Design Execution

| Metric / Taxonomy | Verified Value | Governance Status |
| :--- | :--- | :--- |
| **Active Live Products** | 70 Products | `CLIENT AUDITED` (Migration Catalogue) |
| **Canonical Categories (9)** | Wax Sculptures (12), Ceramic Candles (23), Jar Candles (13), Bouquets (11), Urli Candles (3), Cake Candles (3), Tea Lights (2), Wax Sachets (2), Pillar Candles (1) | `CLIENT VERIFIED` (Physical taxonomy reconciled) |
| **Verified Collections (2)** | *The Ceramic Collection* (27 items)<br>*Love Hamper Collection* (4 items) | `CLIENT VERIFIED` |
| **Pricing Policy** | Only verified prices displayed; 4 unpriced products marked "Price on Request / Inquire on WhatsApp" | `CONFIRMED GOVERNANCE` |
| **Checkout Mode** | Strictly assisted WhatsApp checkout (`+91 99992 17589`) | `RELEASE 1 LOCKED SCOPE` |
| **Payment Flow** | Studio UPI / Bank details shared privately in chat after order review | `SECURITY & PRIVACY LOCKED` |
