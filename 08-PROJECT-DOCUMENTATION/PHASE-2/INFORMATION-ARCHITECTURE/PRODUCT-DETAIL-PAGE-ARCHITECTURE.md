# Flaura Scented Candles — Product Detail Page (PDP) Information Architecture

**Project:** Flaura Scented Candles E-commerce Transformation  
**Phase:** Phase 2 — Milestone 2 (Product Page Architecture)  
**Role:** Senior E-commerce Product Architect & Conversion Strategist, Tushar Labs  
**Date:** November 2026 (Updated Technical Consistency Pass)  
**Document Reference:** `08-PROJECT-DOCUMENTATION/PHASE-2/INFORMATION-ARCHITECTURE/PRODUCT-DETAIL-PAGE-ARCHITECTURE.md`  

---

## 1. Executive Summary & Design Principles

The Product Detail Page (PDP) is the ultimate conversion surface of the Flaura platform. 

### Core PDP Architectural Rules:
1. **Zero Data Invention:** Unspecified product attributes (e.g. missing weight or missing burn hours) **must remain completely hidden or gracefully omitted**. No placeholder text (such as `"TBD"`, `"N/A"`, or assumed numbers) will ever be displayed.
2. **Authentic Binary Image Guarantee:** Only verified, decodable JPEG, AVIF, and WebP images will render in the gallery. The 65 private Google Drive HTML landing pages are permanently excluded.
3. **Release 1 Purchasing Interface (`WHATSAPP_ONLY`):** In Release 1, the purchasing zone features exclusively the **`[💬 Order on WhatsApp]`** button. No non-functional, mock, or disabled online payment gateway buttons will be displayed. This prevents customer confusion and maintains 100% operational integrity.
4. **Evidential Claim Transparency:** All product and studio assertions carry explicit evidential labeling:
   - *"100% Pure Soy Wax"* (`EXISTING WEBSITE CLAIM`)
   - *"Hand-Poured in Small Batches"* (`EXISTING WEBSITE CLAIM`)
   - *"Breakage-Free Bubble Packaging"* (`CLIENT VERIFIED`)
   - *"Free Delivery above ₹999"* (`CLIENT APPROVAL REQUIRED`)
5. **Handling the 4 Unpriced Products:** Live active products with null prices are handled strictly through the 3 client options without fabricating numbers.

---

## 2. Visual Layout & Component Hierarchy (Release 1 Architecture)

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│ Breadcrumb: Home / Shop / Ceramic Candles / Bubble Tray                                         │
├────────────────────────────────────────┬────────────────────────────────────────────────────────┤
│ [SECTION 1: MEDIA GALLERY]             │ [SECTION 2: PRODUCT BUYING BOX]                        │
│                                        │                                                        │
│ ┌────────────────────────────────────┐ │ Category Tag: CERAMIC CANDLES  ·  Tag: [Save 35%]      │
│ │                                    │ │ Product Title: Bubble Tray                             │
│ │                                    │ │                                                        │
│ │                                    │ │ Price Block: ₹162  MRP: ₹250  (Inclusive of all taxes) │
│ │       MAIN HIGH-RES IMAGE          │ │ Stock Status: [● Hand-Poured to Order — Dispatches in  │
│ │   (Full raster zoom & lightbox)    │ │                 2-4 Business Days]                     │
│ │                                    │ │                                                        │
│ │                                    │ │ ── SELECT FRAGRANCE ────────────────────────────────── │
│ └────────────────────────────────────┘ │ [Dropdown: Lavender, Vanilla, Sandalwood, Rose...]     │
│                                        │                                                        │
│ [Thumb 1] [Thumb 2] [Thumb 3]          │ ── PERSONALIZATION (Optional) ────────────────────────── │
│ (Authentic verified images only)       │ [Checkbox: Add custom gift message card (+₹0)]         │
│                                        │ [Textarea: "Enter recipient name or message..."]       │
│                                        │                                                        │
│                                        │ ── QUANTITY & CALL TO ACTION ───────────────────────── │
│                                        │ [- 1 +]                                                │
│                                        │ [💬 ORDER ON WHATSAPP] (Confirmed Baseline - Full Width)│
│                                        │ *(Online Payment Gateway hook is in standby mode)*    │
│                                        │                                                        │
│                                        │ ── TRUST SIGNALS ───────────────────────────────────── │
│                                        │ [🌿 100% Soy Wax (Claim)] [✋ Hand-Poured] [📦 Bubble] │
├────────────────────────────────────────┴────────────────────────────────────────────────────────┤
│ [SECTION 3: CONDITIONAL SPECIFICATIONS & STORY ACCORDIONS]                                      │
│                                                                                                 │
│ ▾ The Story & Description                                                                       │
│   "Handcrafted soy wax poured into an artisanal ceramic bubble tray. Designed to elevate..."    │
│                                                                                                 │
│ ▾ Dimensions & Specifications (Renders ONLY verified non-null fields)                           │
│   • Dimensions: Width: 12 cm, Height: 3.5 cm (RENDERED)                                         │
│   • Wax Weight: [FIELD IS NULL -> CONDITIONALLY HIDDEN FROM UI]                                 │
│   • Wax Type: 100% Pure Natural Soy Wax (Lead-Free Cotton Wick) [EXISTING WEBSITE CLAIM]        │
│   • Vessel: Handcrafted Reusable Ceramic Pottery [CLIENT VERIFIED]                              │
│                                                                                                 │
│ ▾ The Candle Care Ritual (Prevents Tunneling)                                                   │
│   "First Burn Rule: Allow the melt pool to reach all edges before extinguishing..."             │
│                                                                                                 │
│ ▾ Domestic Shipping, Delivery & Breakage Guarantee                                              │
│   "Dispatches in 2-4 business days. Packed in reinforced bubble wrap and corrugated boxes..."   │
│   [Transit replacement requires 24-hr unboxing video: CLIENT VERIFIED]                          │
├─────────────────────────────────────────────────────────────────────────────────────────────────┤
│ [SECTION 4: COMPLETE THE RITUAL (Related Products Grid)]                                        │
│ [Card 1: Heart Shaped Candle]   [Card 2: Rose Bear Candle]   [Card 3: Flower Bouquet]           │
└─────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Detailed Component Hierarchy & Technical Logic

### 3.1. Section 1: Media Gallery Component
- **Main Viewport:** High-resolution responsive image container enforcing modern `aspect-ratio: 1/1` or `4/5`. Supports double-tap pinch-to-zoom on mobile and cursor hover-zoom on desktop.
- **Thumbnail Strip:** Renders verified gallery images from `gallery_image_paths`.
- **Image Hygiene Enforcement:**
  - If a product only has 1 authentic image (e.g. products whose secondary thumbnails were rejected Google Drive HTML links), the thumbnail strip is cleanly hidden, presenting a clean single-hero image without broken layout blocks.
  - Image paths are strictly resolved against local verified rasters (`/02-PRODUCT-IMAGES/...`).
  - Zero private Google Drive HTML links are ever requested.

### 3.2. Section 2: Buying Box & Conversion Triggers
- **Category & Discount Badges:** 
  - Eyebrow breadcrumb linking to parent category.
  - Promotional badge (e.g. `Save 35%`) rendered only if `discount_tag` is non-empty.
- **Title & Pricing Block:**
  - Product title in editorial `Fraunces` serif.
  - Active selling price displayed in prominent bold typography (`₹162`).
  - Strikethrough original MRP displayed only when `original_price > price`.
  - **Handling 4 Live Unpriced Items (`Lotus Candle`, `Ceramic Stripped jar`, `Mandala Candles`, `Wooden Bowl Candle`):**
    - The price block displays: `"Custom Scent & Pricing on Request"` (`PROPOSED`).
    - The buying box swaps the standard order button with: `[💬 Inquire Price on WhatsApp]` (`CONFIRMED`).
    - *Client Decision Pending:* Client may select Option A (Provide exact price), Option B (Publish as custom inquiry), or Option C (Unpublish until costed).
- **Stock & Lead Time Badge:**
  - Artisanal small-batch notice: `● Handcrafted to order — Dispatches within 2-4 business days` (`CLIENT VERIFIED`).
- **Fragrance Selector:**
  - Clean selector offering the 12 universal checkout options: *Lavender, Cardamom, Vanilla, Sandalwood, Sweet Blossom, Ocean Bliss, Coffee, Clove, Jesmin, Orange, Rose, New fragrance*.
  - When selected, updates the active line item state and WhatsApp payload.
- **Gift Personalization Text Box:**
  - Checkbox toggle: *"Add a personalized message card or custom initials"*.
  - When toggled, reveals a 120-character textarea with live character counter.
  - Captured string is appended to the WhatsApp order manifest.
- **Call-to-Action Zone (Release 1):**
  - **Single High-Conversion Button:** `[💬 Order on WhatsApp]` (Full-width forest green button with WhatsApp icon).
  - Generates pre-filled WhatsApp message containing:
    - Product title & URL
    - Quantity
    - Selected fragrance
    - Personalization note (if entered)
    - Stated price
  - Clicking fires client telemetry event `WHATSAPP_CLICKED`.
  - **Release 2 Standby Hook:** The architecture includes conditional code blocks for `[🛍️ Add to Cart / Pay Online]`, activated only when Admin Storefront Setting is toggled to `HYBRID` and payment gateway keys are populated.

### 3.3. Section 3: Conditional Specifications & Informational Accordions
Every information accordion uses **strict conditional rendering** to guarantee zero data fabrication:

| Accordion Tab | Data Source & Rendering Rule | Fallback Behavior if Data is Null | Evidential Classification |
| :--- | :--- | :--- | :--- |
| **Description** | `description` from database | If empty, renders default artisanal statement: *"Hand-poured candle crafted in small batches in India."* | `EXISTING WEBSITE CLAIM` |
| **Dimensions & Specs**| `dimensions`, `weight_grams`, `category` | **Strict Conditional Logic:**<br/>- Dimensions rendered only if non-null in DB.<br/>- Net Weight rendered only if non-null in DB.<br/>- Wax composition rendered as website claim.<br/>- Vessel material rendered as verified. | Dimensions: `CLIENT VERIFIED`<br/>Weight: `CLIENT VERIFIED` (when present)<br/>Soy Wax: `EXISTING WEBSITE CLAIM` |
| **Candle Care Ritual**| Standard studio care guidelines | Global static educational tab: First burn rule, 5mm wick trimming, draught avoidance. | `PROPOSED` (Awaiting Client Review) |
| **Shipping & Breakage**| Studio shipping terms | Global policy tab: Dispatches in 2-4 business days, bubble packaging, 24-hr transit breakage replacement guarantee. | `CLIENT VERIFIED` (Packaging & Breakage)<br/>`CLIENT APPROVAL REQUIRED` (Exact Carrier Timelines) |

### 3.4. Section 4: Related Products Engine ("Complete the Ritual")
- Recommends 3 to 4 related products dynamically fetched from the database:
  - Priority 1: Products sharing the same `collection` (e.g. pairing a Love Hamper candle with a Heart Tray).
  - Priority 2: Products sharing the same `category` (e.g. other Ceramic Candles).
  - Priority 3: Curated top-sellers.
- Must filter out historical unpublished products (`HISTORICAL_PENDING_APPROVAL`).
