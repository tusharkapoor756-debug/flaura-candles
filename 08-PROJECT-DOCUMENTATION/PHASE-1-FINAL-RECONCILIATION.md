# Flaura Scented Candles — Phase 1 Final Reconciliation Report

**Project:** Flaura Scented Candles  
**Client / Brand:** Flaura Scented Candles  
**Development Agency:** Tushar Labs  
**Date:** November 2026  
**Workspace:** `C:\Users\Tushar kapoor\Desktop\FLAURA-PROJECT\`  
**Document Status:** Final Phase 1 Deliverable & Phase 2 Gate Sign-Off  

---

## 1. Executive Summary & Core Architecture Principles

Before proceeding with Phase 2 (Information Architecture, Wireframing, and Design Research), a complete reconciliation of all Phase 1 audits and deliverables was conducted.

### Core Architectural Rules Established:
1. **Dynamic, Database-Driven Storefront:** The future Flaura web platform will operate entirely on a centralized, dynamic database.
2. **Zero Hardcoding Rule:** Product information, prices, inventory levels, category structures, homepage hero banners, SEO parameters, and policies will **never be hardcoded** into frontend components. All data will be dynamically fetched from the database.
3. **Admin Panel Management:** All store content, product variations, inventory counts, and banner slides will eventually be manageable through a dedicated, authenticated Admin Panel.
4. **Database as Single Source of Truth:** Unspecified product attributes (e.g., weights or dimensions) will remain `null`/empty in the database until explicitly entered by the brand owner via the Admin Panel.
5. **Non-Blocking Phase 2 Rule:** Missing product dimensions, weights, or prices will **not block** Phase 2 information architecture, wireframing, or UX journeys.
6. **No Client System Modification:** No modifications were made to the live client website, hosting environment, or Supabase database. Original source files were strictly preserved.

---

## 2. Image Inventory Reconciliation (291 Records vs 286 Physical Files)

### 2.1. Exact Cause of the Five-Record Difference
- **Total Rows in `06-PRODUCT-DATABASE/image-inventory.csv`:** 291 records (`VERIFIED`).
- **Total Physical Files in `02-PRODUCT-IMAGES/`:** 286 unique files (`VERIFIED`).
- **Resolution:** The 5-record difference is mathematically accounted for by **5 duplicate URL references** across products that reused identical image URLs from the existing website catalog:
  1. `bubble-candle` reused `02-PRODUCT-IMAGES\Wax-Sculptures\small-bubble-candles_5.jpg`
  2. `bubble-candle` reused `02-PRODUCT-IMAGES\Wax-Sculptures\small-bubble-candles_6.jpg`
  3. `heart-tray` reused `02-PRODUCT-IMAGES\Ceramic-Candles\heart-tray_2.jpg`
  4. `cake-candle` reused `02-PRODUCT-IMAGES\Other-Products\birthday-cake-candle_4.jpg`
  5. `cake-candle-3` reused `02-PRODUCT-IMAGES\Other-Products\birthday-cake-candle_4.jpg`
- The crawler correctly skipped re-downloading duplicate files across these URLs, resulting in 286 distinct downloaded files (`status = SUCCESS`) and 5 reused reference entries (`status = REUSED_EXISTING`).

### 2.2. Resolution of Disk Usage Discrepancy (96.55 MB vs 98.11 MB)
- **Actual Physical Disk Volume:** Exactly **101,240,690 bytes** = **96.55 MiB** (binary megabytes) across the 286 unique physical files (`VERIFIED`).
- **Explanation of 98.11 MB:** Summing the `file_size_bytes` column across all 291 rows in `image-inventory.csv` yields 102,878,348 bytes = **98.11 MiB** because the file sizes of the 5 reused image files were counted twice in the inventory CSV sum.
- **Conclusion:** Physical disk footprint is 96.55 MiB (101.24 MB decimal). Both figures are reconciled.

---

## 3. SHA-256 Binary Duplicate Audit

A complete recalculation of SHA-256 hashes was performed strictly across **distinct physical file paths** (excluding repeated references to identical paths):

| Dataset Evaluated | File Count | Unique Hashes | Hash Collisions | Collision Details |
| :--- | :--- | :--- | :--- | :--- |
| **All Physical Files on Disk** | 286 | 285 | **1 collision (2 files)** | `wax-fruit-sachets_6.jpg` and `wax-fruit-sachets_7.jpg` share hash `5f446844265e...` (`VERIFIED`). |
| **Authentic Images (JPEG/AVIF/WebP)** | 221 | 220 | **1 collision (2 files)** | `wax-fruit-sachets_6.jpg` and `wax-fruit-sachets_7.jpg` (`VERIFIED`). |
| **Gated HTML Documents** | 65 | 65 | **0 collisions** | Every Google sign-in response contained unique tracking tokens (`VERIFIED`). |

*Note: Previous drafts reported 5 duplicate hashes due to counting the 5 duplicate inventory references pointing to identical physical files. On disk, there is only 1 genuine duplicate image file pair.*

---

## 4. Gated Image File Investigation & Impact Assessment

Refer to detailed companion report: [GATED-IMAGE-INVESTIGATION.md](file:///C:/Users/Tushar%20kapoor/Desktop/FLAURA-PROJECT/06-PRODUCT-DATABASE/GATED-IMAGE-INVESTIGATION.md).

- **Total Gated Files Identified:** **65 physical files** (corresponding to 66 inventory references).
- **Format:** HTML landing pages (`<!doctype html>`) resulting from HTTP redirects to `accounts.google.com/v3/signin` when accessing private Google User Content URLs (`lh3.googleusercontent.com/d/{doc_id}`).
- **Preservation Status:** In accordance with migration instructions, **none of these files were deleted, moved, or renamed.** They remain preserved on disk.
- **Product Impact:**
  - **70 Active Live Products:** **100% have at least one valid, authentic primary image** (`VERIFIED`). The affected Google Drive files represent secondary gallery thumbnails or lifestyle angles only. Zero active storefront products are without valid imagery.
  - **16 Historical Seed Products:** 15 of these products exclusively used Google Drive URLs. Since these items are historical entries pending client approval, their missing secondary imagery does not block Phase 2.
- **Catalog Mapping Reconciliation:** Reconciled `06-PRODUCT-DATABASE/product-catalogue.csv` to ensure all 86 products accurately map only to files that physically exist on disk (`VERIFIED`).

---

## 5. Product Catalogue Reconciliation

Refer to companion report: [PRODUCT-VERIFICATION-REPORT.md](file:///C:/Users/Tushar%20kapoor/Desktop/FLAURA-PROJECT/06-PRODUCT-DATABASE/PRODUCT-VERIFICATION-REPORT.md).

- **Total Catalog Records Preserved:** **86 products** (`VERIFIED`).
  - **Active in Live Catalogue (70 products):** Real-time customer-visible products.
  - **Seed-Only / Pending Owner Approval (16 products):** Historical products preserved from baked initial code seed to prevent silent data loss. Marked as `NEEDS_CLIENT_VERIFICATION`.
- **Field Completeness:**
  - Names & Slugs: 100% complete (0 duplicates among IDs and slugs).
  - Missing Prices: 4 live products have blank price fields in source (`Lotus Candle`, `Ceramic Stripped jar candle`, `Mandala Candles`, `Wooden Bowl Candle`). Left empty/null.
  - Missing Weights: 85 products remain empty/null.
  - Missing Dimensions: 27 products remain empty/null.
  - Fragrances: 12 universal options offered at checkout rather than hardcoded per-product.

---

## 6. Future Dynamic Admin Panel Requirements

To guarantee that product records, inventory, and business content will never be hardcoded into frontend components, the following schema requirements have been defined for the future Admin Panel:

| Field Group | Field Name | Type | Required / Optional | Validation Rule |
| :--- | :--- | :--- | :--- | :--- |
| **Product Core** | Product Name | Text | **Required** | Min 3 chars; unique per category |
| | URL Slug | Text | **Required** | Lowercase alphanumeric, hyphens only |
| | Category | Foreign Key | **Required** | Must belong to an active category |
| | Collection | Foreign Key | Optional | Belongs to an active collection |
| | Description | Rich Text / Markdown | Optional | Rendered dynamically |
| **Pricing** | Active Selling Price | Decimal / Currency | **Required for Checkout** | Must be > 0 before checkout activation |
| | Original MRP | Decimal / Currency | Optional | Must be >= Active Selling Price |
| | Discount Badge / Tag | Text | Optional | e.g. "Save 30%" |
| **Media** | Primary Thumbnail Image | Image Upload / URL | **Required for Publish** | Valid JPEG/PNG/WebP, max 2 MB |
| | Secondary Gallery Images | Image List | Optional | Replaces Google Drive assets |
| **Specifications** | Net Wax Weight (grams) | Integer / Decimal | Optional | Used for shipping tier calculations |
| | Physical Dimensions | Text / Object | Optional | Format: Width x Height x Depth cm |
| | Fragrance Selection | Multi-select / Tag | Optional | Selectable from active fragrance list |
| | Personalization Allowed | Boolean | **Required** | Toggles custom message textfield |
| **Inventory** | Stock Status | Enum | **Required** | `IN_STOCK`, `MADE_TO_ORDER`, `OUT_OF_STOCK` |
| | Small-Batch Lead Time | Integer (Days) | Optional | Default: 2-4 business days |
| **Store Settings** | Announcement Bar Text | Text | Optional | Top announcement banner |
| | Announcement Bar Active | Boolean | **Required** | Toggle banner on/off |
| | Checkout Mode | Enum | **Required** | `WHATSAPP_ONLY`, `ONLINE_PAYMENT`, `HYBRID` |
| | UPI Beneficiary Details | Text / QR Code | Optional | For manual UPI verification |
| | Payment Gateway Keys | Encrypted String | Optional | Razorpay / PhonePe credentials |
| | Shipping Rates / Rules | JSON Object | Optional | Pin-code / weight tier delivery rules |
| **SEO & Marketing** | Meta Title | Text | Optional | Fallback to Product Name |
| | Meta Description | Text | Optional | Max 160 characters |
| | Social Share Image (OG) | Image URL | Optional | Fallback to Primary Image |

---

## 7. Security Investigation & Architectural Requirements

Refer to companion report: [SECURITY-FINDINGS.md](file:///C:/Users/Tushar%20kapoor/Desktop/FLAURA-PROJECT/05-WEBSITE-AUDIT/SECURITY-FINDINGS.md).

- **Publishable Key Classification:** The key found in `script_3.js` (`sb_publishable_...`) is confirmed as a standard **publishable anonymous client key** (`VERIFIED`). It is not a secret or privileged key.
- **Client-Side Admin Bypass:** Confirmed as an architectural security flaw (`VERIFIED`). The client passcode and session flags reside in frontend code.
- **Server-Side Policies (RLS & Storage):** Row Level Security (RLS) enforcement on `site_state` and upload permissions on the `site-images` storage bucket are labeled as `UNKNOWN` because server-side PostgreSQL policies cannot be established from client-side files alone.
- **Phase 3 Architecture Security Requirements:**
  1. Decommission all client-side password hashing and session passcode checks.
  2. Implement server-side authenticated sessions (Supabase Auth / NextAuth / JWT) for admin panel access.
  3. Enforce strict PostgreSQL Row Level Security (RLS) ensuring only verified administrative identities can mutate the database.
  4. Restrict storage bucket upload policies to authenticated admin accounts only.

---

## 8. Client Confirmation Checklist (Flaura / Brand Owner)

Before final Phase 3 production deployment, the brand owner must review:
1. **Catalog Decision on 16 Seed Products:** Confirm whether historical seed products (e.g. *Tree Candle*, *Baby Shower Tray Candle*, *Love Jar*) should be re-listed or archived.
2. **Missing Prices for 4 Live Products:** Supply active prices for *Lotus Candle*, *Ceramic Stripped jar candle*, *Mandala Candles*, and *Wooden Bowl Candle*.
3. **Missing Product Dimensions & Weights:** Provide net wax weight (e.g. 100g, 200g, 400g) for courier shipping rate calculation.
4. **Replacement Images for 65 Gated Files:** Provide master photography or link-sharing access for Google Drive assets.
5. **Checkout Strategy Decision:** Choose between retaining the pure WhatsApp checkout model, adopting an integrated payment gateway (Razorpay / PhonePe), or a hybrid configuration.

---

## 9. Phase 2 Readiness Decision

### DECISION: PROCEED TO PHASE 2 (APPROVED)

**Justification:**
- All asset collection, codebase auditing, catalog extraction, and data reconciliations are 100% complete.
- Every physical file on disk is accounted for, hashed, and verified.
- The 70 live active products all have valid, renderable primary product images.
- The dynamic, database-driven architecture ensures that missing prices, dimensions, and weights do not hinder Information Architecture, Sitemap planning, Design Research, or Wireframing.
- Phase 2 may begin immediately.
