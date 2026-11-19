# Flaura Scented Candles — Product Catalogue Data Integrity Report

**Audit Date:** November 2026  
**Auditor:** Technical Systems & Data Integrity Analyst, Tushar Labs  
**Source Dataset (Preserved):** `06-PRODUCT-DATABASE/product-catalogue.csv`  
**Normalized Migration Dataset:** `06-PRODUCT-DATABASE/product-catalogue-migration.csv`  

---

## 1. Executive Summary & Normalization Protocol

Before feeding product data into future dynamic database migrations or CMS seed scripts, a comprehensive data integrity review was conducted across all records in `product-catalogue.csv`. A normalized migration dataset was generated (`product-catalogue-migration.csv`) while leaving the original catalogue completely untouched as a reference backup.

### Normalization Enhancements Applied:
1. **Placeholder Purging:** Literal `'UNKNOWN'` strings were purged and converted into proper empty/null values (`""`) across all fields (prices, descriptions, dimensions, weights, fragrances).
2. **Collection vs Discount Separation:** In the initial audit, discount badges (e.g. `'Save 35%'`) were stored under `collection`. These tags have now been separated into an independent `discount_tag` column, restoring clean thematic collection values (`Love Hamper`, `Festive & Diyas`, `Ceramic Collection`).
3. **Price Normalization:** Prices were converted into clean numeric values without currency symbols (e.g. `'₹479'` -> `479`), while establishing an explicit `currency = 'INR'` column.
4. **Authentic Binary Image Isolation:** The `primary_image_path` and `gallery_image_paths` fields now strictly contain verified authentic image files (JPEG, AVIF, WebP). Inaccessible Google Drive HTML files were isolated into `inaccessible_image_paths`.
5. **Publication Status Partitioning:** Products were classified into `LIVE_ACTIVE` and `HISTORICAL_PENDING_APPROVAL` to prevent accidental public release of historical seed items.

---

## 2. Dataset Metrics & Integrity Validation

| Column / Parameter | Pre-Normalization State | Migration Dataset State | Verification Status |
| :--- | :--- | :--- | :--- |
| **Total Product Records** | 86 records | **86 records** | `VERIFIED` — 100% record parity preserved. |
| **Product IDs & Slugs** | 86 unique | **86 unique** | `VERIFIED` — 0 dropped, merged, or renamed IDs. |
| **Publication Status** | Implicit in notes | **Explicit Enum** | `VERIFIED` — 70 `LIVE_ACTIVE`, 16 `HISTORICAL_PENDING_APPROVAL`. |
| **Currency Representation** | Symbol embedded (`₹`) | **Normalized** | `VERIFIED` — Numeric amount + `currency: INR`. |
| **Products with Valid Price** | 82 numeric | **82 numeric (4 empty)**| `VERIFIED` — 4 live products remain null. |
| **Discount Tags Isolated** | Overwritten onto collection | **Isolated column** | `VERIFIED` — 61 products have discrete discount tags. |
| **Clean Collections** | 15 mixed values | **3 verified collections**| `VERIFIED` — 55 products mapped to verified collections. |
| **Primary Image Validity** | Mixed with HTML | **100% Authentic** | `VERIFIED` — 72 authentic primary paths, 14 null (seed-only). |
| **Inaccessible Assets Tracked**| Mixed in image filename | **Isolated column** | `VERIFIED` — 32 products track gated files separately. |
| **Column Alignment** | 17 columns | **21 normalized columns**| `VERIFIED` — 0 shifted columns or type conflicts. |

---

## 3. Product Publication Status Classification

To protect storefront integrity and prevent unverified items from launching:

### 3.1. `LIVE_ACTIVE` (70 Products)
- Products actively displayed on the live `flaurascentedcandles.in` store.
- **Image Integrity:** 100% (70 / 70) have a verified authentic primary image (`primary_image_path` is populated).
- **Price Integrity:** 66 have verified numeric prices; 4 have empty prices (must be provided via Admin Panel prior to checkout enablement).

### 3.2. `HISTORICAL_PENDING_APPROVAL` (16 Products)
- Products originating from the initial design seed code but not published in the live Supabase state.
- **Rule:** These products **must remain unpublished** (or in `DRAFT`/`HISTORICAL` state) until the brand owner (Flaura) reviews their pricing and provides master photography.
- **Image Integrity:** 2 products have shared authentic cake candle imagery; 14 have `primary_image_path = null` and track their Google Drive links in `inaccessible_image_paths`.

---

## 4. Final Recommendation & Migration Safety Assessment

### ASSESSMENT: SAFE FOR INITIAL DATABASE MIGRATION

`06-PRODUCT-DATABASE/product-catalogue-migration.csv` is certified as **technically safe and production-ready** for:
1. Dynamic database schema prototyping and seeding (Phase 3).
2. Wireframe and Information Architecture data-binding (Phase 2).
3. Admin Panel catalogue modeling.

**Safeguards Confirmed:**
- No HTML files are present in renderable image fields.
- No discount tags overwrite product collections.
- No dummy/fabricated prices or weights exist.
- Historical seed items are safely flagged and quarantined from live storefront publishing.
