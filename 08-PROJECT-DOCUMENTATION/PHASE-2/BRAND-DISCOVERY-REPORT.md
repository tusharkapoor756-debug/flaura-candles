# Flaura Scented Candles — Brand Discovery & Strategic Identity Report

**Project:** Flaura Scented Candles E-commerce Transformation  
**Phase:** Phase 2 — Strategy, Information Architecture & UX Planning  
**Role:** Senior Product Designer, Brand Strategist & E-commerce Architect, Tushar Labs  
**Date:** November 2026  
**Document Reference:** `08-PROJECT-DOCUMENTATION/PHASE-2/BRAND-DISCOVERY-REPORT.md`  
**Primary Source Evidence:** Archived site copy (`01-BRAND-ASSETS/homepage.html`), brand identity files (`04-CONTENT/About-Brand/`), live state configurations (`01-BRAND-ASSETS/supabase_site_state.json`), and verified image catalogue (`06-PRODUCT-DATABASE/`).

---

## 1. Executive Summary & Brand Foundation

Flaura (`flaurascentedcandles.in`) is an artisanal Indian home fragrance brand born out of small-batch kitchen table experimentation with 100% natural soy wax. 

Unlike industrial candle manufacturers that mass-produce paraffin pillar candles, Flaura has carved a distinct visual and structural niche focused on **sculptural wax silhouettes, floral candle bouquets, and handcrafted ceramic vessels**.

### Core Brand Pillars (Documented from Source Copy):
1. **100% Natural Soy Wax:** A cleaner, longer burn without toxic petroleum paraffin soot.
2. **Handcrafted in Small Batches:** *"Made by love is not a tagline. It is the production plan."* Every candle is hand-poured, trimmed, and cured in India.
3. **Sculptural & Botanical Artistry:** Candles designed as decorative display art before they are ever lit (e.g. realistic flower bouquets, teddy bears, bubble cubes, sculpted peonies).
4. **Accessible Gifting Luxury:** *"Make handcrafted candles that people can afford to give away."* Price points span ₹90 to ₹2,100, catering to everyday self-care, intimate gifting, weddings, and festive hampers.

---

## 2. Brand Positioning & Competitive Quadrant

Flaura occupies a unique intersection in the Indian home fragrance landscape:

```
                          PREMIUM / LUXURY PRICING (₹1,500 - ₹4,000+)
                                       │
                      Jo Malone        │       Art-chives
                      Naso Profumi     │       Niana
                                       │
TRADITIONAL CONTAINER CANDLES ─────────┼───────── SCULPTURAL & ARTISANAL FORMS
(Standard glass jars, tins)            │          (Bouquets, figures, ceramics)
                                       │
                      Phool.co         │   ★ FLAURA SCENTED CANDLES
                      Rad Living       │     BumbleBee Candles India
                                       │
                          ACCESSIBLE PRICING (₹150 - ₹1,200)
```

### Positioning Statement:
*For modern Indian homemakers, mindful gifters, and event hosts who seek aesthetic elegance without exorbitant price tags, Flaura is the homegrown boutique studio that hand-pours botanical wax sculptures and reusable ceramic candles that transform living spaces into fragrant sanctuaries.*

---

## 3. Logo & Visual Identity Audit

### 3.1. Primary Logo Asset Analysis (`01-BRAND-ASSETS/Logo/flaura_logo.png`)
- **Wordmark Style:** Sophisticated, high-contrast transitional serif typeface with graceful ball terminals and delicate bracketed serifs.
- **Iconography:** Stylized botanical flame emblem combining a candle wick flame with delicate leaf/petal contours.
- **Brand Sub-Text:** `"Handcrafted Soy Wax Candles, Poured in India"`.
- **Strengths:** Communicates warmth, handmade care, and organic luxury. High brand affinity for gifting and lifestyle decor.
- **Identified Deficiencies in Existing Web Use:**
  - On the current website, the logo is embedded as a raw base64 raster image inside the nav bar rather than an SVG vector, causing slight pixelation on 4K/Retina displays.
  - The header uses a tiny 32px height constraint where the tagline becomes unreadable.
- **Phase 2 Design Direction:** Retain the authentic logo silhouette and typography, but standardize vector SVG exports for sharp display across mobile, tablet, desktop, and packaging collaterals.

### 3.2. Color Palette & Emotional Atmosphere
Derived directly from the CSS custom properties of the live website:

| Token Name | Hex Code | Visual Swatch Role | Psychological & Functional Impact |
| :--- | :--- | :--- | :--- |
| `--ink` | `#241a12` | Primary Typography & Contrast | Deep roasted espresso / charred wood. Softer and warmer than harsh pure black (`#000000`). |
| `--ink-soft` | `#574636` | Secondary Text & Captions | Muted earthy umber for secondary body copy, metadata, and timestamps. |
| `--cream` | `#f6efe4` | Primary Section Background | Warm buttermilk / natural soy wax flake tone. Eliminates sterile clinical white. |
| `--paper` | `#fbf8f2` | Card & Canvas Background | Parchment-inspired light neutral providing subtle elevation against cream sections. |
| `--wax` | `#fffcf7` | Highlight & Input Surface | Pristine unbleached cotton wick / melted soy surface tone. |
| `--gold` | `#c7a45b` | Accent & Luxury Highlights | Antique brushed brass / golden flame. Used for badges, star ratings, and subtle borders. |
| `--mocha` | `#a2825c` | Secondary Accent & Borders | Terracotta / warm earthenware glaze tone. Connects ceramic collections to earth. |
| `--marigold` | `#e2952b` | Festive Callout | Saffron / festive marigold tone for Diwali diyas and celebratory callouts. |
| `--line` | `rgba(36,26,18,0.12)` | Subtle Dividers | Organic hairline borders separating content without visual clutter. |

### 3.3. Typography Hierarchy
- **Editorial Display & Headings:** `Fraunces` (Serif). An optical-size serif with soft, rounded ink-traps that evokes classic European literature and artisanal craftsmanship.
- **Body, Navigation & Functional UI:** `Jost` (Geometric Sans-Serif). Inspired by Futura; clean, highly legible at small sizes, modern, and uncluttered.
- **Accent Script / Signature Moments:** `Corinthia` (Cursive / Calligraphic). Used sparingly for intimate handwritten accents (e.g. *"Made by love"* or personal gift notes).
- **Design Assessment:** The typographic pairing (`Fraunces` + `Jost`) is exceptionally strong for an artisanal luxury brand and must be preserved in the Phase 2 design system.

---

## 4. Product Taxonomy & Merchandising Structure

Based on the reconciled catalogue of 86 products (70 live storefront items, 16 historical items), the brand’s offerings span 9 distinct categories and 3 core thematic collections:

### 4.1. Core Categories
1. **Wax Sculptures (13 products | ₹90 - ₹569):** Uncontained shaped candles (Rose Bear, Peony flower, Bubble cubes, Daisy flower, Heart shapes). High impulse-buy and visual gift appeal.
2. **Ceramic Candles (26 products | ₹162 - ₹1,499):** Reusable stoneware and ceramic vessels poured with scented soy wax, often paired with matching ceramic trays. Premium decor appeal.
3. **Jar Candles (17 products | ₹249 - ₹549):** Classic lidded glass apothecary jars, teddy jars, and ambient home fragrance containers.
4. **Bouquets (16 products | ₹199 - ₹2,100):** Handcrafted wax flower arrangements presented in Kraft cones, ceramic vases, or gift baskets. High-ticket wedding and anniversary gifts.
5. **Urli Candles (4 products | ₹299 - ₹549):** Traditional Indian floating and seated brass/ceramic urlis poured with wax and floral accents for festive living rooms.
6. **Tea Lights (2 products | ₹199):** Colorful sets of 10 acrylic tea lights for meditation, chakra alignment, or ambient evening lighting.
7. **Other Products (8 products | ₹225 - ₹669):** Specialty cake candles, wax sachets for wardrobes, and twisted rope pillar candles.

### 4.2. Thematic Collections
- **Love Hamper Collection:** Romantic curations featuring heart trays, rose bear candles, and customized message cards.
- **Ceramic Collection:** Elegant ceramic trays, ribbed pots, and minimalist home decor vessels designed for post-burn repurposing.
- **Festive & Diyas Collection (Seasonal):** Traditional hand-poured diyas, urlis, and festive gift boxes.

---

## 5. Product Photography & Visual Language

### 5.1. Observed Visual Style
- **Warm Natural Lighting:** Majority of photographs are shot in soft morning or golden-hour window light, highlighting the matte, silky texture of natural soy wax.
- **Real-Life Styling Props:** Ceramic trays, dried eucalyptus sprigs, unbleached linen fabric, raw wood slices, and jute twine.
- **Honest Texture Capture:** The photography clearly displays the subtle hand-poured surface variations, establishing handmade credibility rather than sterile 3D renders.

### 5.2. Weaknesses in Current Asset Presentation
- **Inconsistent Backgrounds:** Some items feature rustic wooden tabletop backgrounds, while others feature pure white studio cutouts or Etsy mockups.
- **Lack of Scale References:** Several sculptural items (e.g. Mini Peony vs Large Peony) lack human hands or familiar objects to convey actual physical proportions.
- **Aspect Ratio Jitter:** Ratios range from 1:1 squares to 4:5 portraits, causing grid misalignment on unconstrained listing pages.

---

## 6. Target Audience & Behavioral Personas (Evidence-Based)

Based strictly on the product catalogue, price tiers (₹90 to ₹2,100), and observed customer inquiries:

### Persona A: The Aesthetic Gifter ("Pooja", Age 24–34)
- **Motivations:** Seeks memorable, thoughtful gifts for birthdays, housewarmings, bridal showers, and bridesmaid hampers. Finds standard supermarket chocolates or cut flowers too impersonal or fleeting.
- **Key Pain Point:** Fear of transit breakage; anxiety about cheap paraffin smells; desire for personalized gift cards.
- **Flaura Fit:** Flower bouquets in cones, personalized secret message candles, customizable scent selection.

### Persona B: The Mindful Home Decorator ("Ananya", Age 28–45)
- **Motivations:** Curates a calming, intentional home environment. Appreciates ceramic pottery, Japandi/Boho aesthetics, and non-toxic, pet-safe aromas.
- **Key Pain Point:** Artificial fragrance-induced headaches from cheap paraffin candles; ugly spent containers that end up in landfills.
- **Flaura Fit:** 100% soy wax, gentle cold and hot scent throws, reusable handcrafted ceramic vessels and trays.

### Persona C: The Bulk Event Host ("Vikram & Neha", Wedding & Corporate Planners)
- **Motivations:** Ordering 50 to 500 bespoke return favors for weddings, Diwali corporate hampers, or baby announcements.
- **Key Pain Point:** Lack of bulk pricing clarity, unpredictable lead times, fragmented communication.
- **Flaura Fit:** Small-batch bespoke pouring, custom color palettes, direct WhatsApp consultation.

---

## 7. Strategic Recommendations for Phase 2 Information Architecture

1. **Retain and Elevate the "Warm Earth & Cream" Palette:** Preserve `--ink`, `--cream`, `--gold`, and `--mocha` as the core visual identity.
2. **Anchor the Hero Story on Sculptural Artistry:** Emphasize that Flaura candles are decorative pieces of art that elevate a space *before* they are ever lit.
3. **Structured Scent Profiles:** Transition from the current 12 generic checkout dropdown scents to structured fragrance families (Floral, Woody, Gourmand, Fresh, Oriental) with explicit Top, Heart, and Base notes.
4. **Vessel Repurposing Narrative:** Prominently market the sustainability of the ceramic collection (e.g. *"Clean out with warm soapy water and repurpose as a planter, jewelry trinket tray, or desk organizer"*).
