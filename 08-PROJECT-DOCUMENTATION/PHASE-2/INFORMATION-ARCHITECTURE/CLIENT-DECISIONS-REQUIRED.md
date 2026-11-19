# Flaura Scented Candles — Client Decisions Required (Milestone 2 Approval Gate)

**Project:** Flaura Scented Candles E-commerce Transformation  
**Phase:** Phase 2 — Information Architecture Sign-Off Gate  
**Client / Brand Owner:** Flaura Scented Candles (Priya Chugh)  
**Development Agency:** Tushar Labs  
**Date:** November 2026  
**Document Reference:** `08-PROJECT-DOCUMENTATION/PHASE-2/INFORMATION-ARCHITECTURE/CLIENT-DECISIONS-REQUIRED.md`  

---

## 1. Executive Summary & Purpose

Before proceeding to **Milestone 3 (Low-Fidelity Wireframes and Component Specs)** or any subsequent technical implementation, the brand owner must review and provide formal decisions on the items outlined below.

In accordance with strict project rules:
- **No missing product prices, weights, dimensions, or business policies have been invented.**
- **All unverified claims are presented as explicit choices.**
- **Every open question is structured with actionable options and their respective UX/business impacts.**

---

## 2. Priority Client Decisions Required

### Decision 1: Pricing & Merchandising for 4 Live Unpriced Products

#### Context:
Four products actively visible on the current live storefront have empty price attributes in the database:
1. `FLAURA-LIVE-001` — **Lotus Candle** (`slug: product-mu5ler4n`) — Category: *Wax Sculptures*
2. `FLAURA-LIVE-002` — **Ceramic Stripped jar candle** (`slug: product-mu5leltb`) — Category: *Ceramic Candles*
3. `FLAURA-LIVE-003` — **Mandala Candles** (`slug: product-mu5ldo54`) — Category: *Ceramic Candles*
4. `FLAURA-LIVE-007` — **Wooden Bowl Candle** (`slug: product-mtydglwk`) — Category: *Ceramic Candles*

#### Available Options for Brand Owner:
- [ ] **Option A (Recommended — Provide Active Prices):** Client supplies selling price (and MRP) for each of the 4 items so they can be purchased normally alongside the rest of the catalogue.
- [ ] **Option B (Publish as Inquiry-Only):** Surface these 4 items with a `"Price Upon Custom Request"` label and a direct WhatsApp inquiry button, disabling instant cart addition.
- [ ] **Option C (Quarantine as Draft):** Unpublish these 4 items and keep them in `DRAFT` status until the client decides on commercial pricing.

---

### Decision 2: Commercial Status of 16 Historical Seed Products

#### Context:
The Phase 1 audit preserved 16 products from the initial website seed code that were not present in the latest Supabase cloud state update (e.g. *Tree Candle*, *Baby Shower Tray Candle*, *Love Jar*, *Hammer Urli*). They are currently quarantined under `HISTORICAL_PENDING_APPROVAL`.

#### Available Options for Brand Owner:
- [ ] **Option A (Selective Reactivation):** Client reviews the 16 historical items (itemized in `PRODUCT-RECONCILIATION-FINAL.md`), identifies which designs are still crafted in the studio, provides updated prices/imagery, and authorizes their live publication.
- [ ] **Option B (Permanent Archive — Recommended for MVP):** Formally retire all 16 historical items into `ARCHIVED` status, keeping the initial live storefront focused strictly on the 70 active, verified products.

---

### Decision 3: Storefront Checkout Strategy (WhatsApp vs Online Gateway vs Hybrid)

#### Context:
The current Flaura website processes orders entirely through WhatsApp and manual UPI transfers (ICICI Bank beneficiary: Priya Chugh). The development team has proposed a **Hybrid Checkout Model** to capture instant 24/7 purchases while preserving manual chat consultation.

#### Available Options for Brand Owner:
- [ ] **Option A (Hybrid Checkout — Proposed):** Storefront displays both an instant `"Pay Online (UPI/Card)"` button (via Razorpay/PhonePe) and an `"Order & Personalize on WhatsApp"` button.
- [ ] **Option B (Pure WhatsApp Ordering — Confirmed Baseline):** Storefront retains only the direct WhatsApp checkout flow. The website acts as a digital product showcase and lead generator, with 100% of orders confirmed manually via chat.
- [ ] **Option C (Full Online Checkout):** Phase out manual WhatsApp ordering for standard catalog purchases, reserving WhatsApp strictly for bespoke event/wedding inquiries.

---

### Decision 4: Shipping Fees, Delivery Windows & Breakage Policies

#### Context:
Source copy mentions small-batch production and bubble wrap packaging, but lacks explicit shipping pricing rules and formal transit guarantees.

#### Items Requiring Client Confirmation:
1. **Domestic Shipping Charge:**
   - [ ] Flat shipping fee across India: `₹___________` (e.g. ₹70, ₹79, or ₹99)
   - [ ] Free delivery order threshold: Orders above `₹___________` (e.g. ₹999 or ₹1,499)
2. **Studio Dispatch Timeline:**
   - [ ] Standard candles dispatch within: `___ to ___` business days (e.g. 2 to 4 days)
   - [ ] Custom / personalized candles dispatch within: `___ to ___` business days (e.g. 3 to 6 days)
3. **Transit Breakage Guarantee Protocol:**
   - [ ] Confirm requirement: Customer must report breakage within `24 hours` of delivery with an unboxing video/photograph via WhatsApp to receive a free replacement.

---

### Decision 5: Universal Scent Menu & Olfactory Note Descriptions

#### Context:
The existing website offers 12 universal fragrance options during checkout (*Lavender, Cardamom, Vanilla, Sandalwood, Sweet Blossom, Ocean Bliss, Coffee, Clove, Jesmin, Orange, Rose, New fragrance*). However, there are no note descriptions (Top, Heart, Base) explaining what each candle smells like.

#### Available Options for Brand Owner:
- [ ] **Option A (Simple Scent Selector — Current):** Retain simple single-name dropdown/pill selectors without complex perfume notes.
- [ ] **Option B (Add Sensory Scent Notes):** Client provides 1-2 sentence sensory descriptions or olfactory notes for the 12 fragrances to help online shoppers choose without smelling in person.

---

### Decision 6: Replacement Photography for 65 Gated Google Drive Thumbnails

#### Context:
65 secondary gallery images from Google Drive returned private sign-in HTML redirects. All 70 live products have at least one authentic primary photograph, but some secondary thumbnail angles are inaccessible.

#### Available Options for Brand Owner:
- [ ] **Option A:** Client updates sharing permissions on the source Google Drive folder to "Anyone with the link can view".
- [ ] **Option B:** Client provides master image files (JPEG/PNG) via Google Drive/Dropbox for the secondary angles.
- [ ] **Option C:** Launch Release 1 using only the verified authentic primary photographs, adding secondary angles post-launch via the Admin Panel.

---

## 3. Client Sign-Off Block

Please indicate decisions by checking the options above and signing below:

**Client Name / Signature:** _______________________________________  
**Date of Decision:** _____________________________________________  
**Additional Studio Instructions:** _________________________________
