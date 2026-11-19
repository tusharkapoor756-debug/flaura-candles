# Flaura Scented Candles — Product Catalogue Verification & Quality Audit

**Audit Date:** November 2026  
**Auditor:** Product Data Quality Analyst, Tushar Labs  
**Database File:** `06-PRODUCT-DATABASE/product-catalogue.csv`  
**Reference Report:** `06-PRODUCT-DATABASE/PRODUCT-CATALOGUE-REPORT.md`  

---

## 1. Executive Summary & Verification Metrics

Every product record in `06-PRODUCT-DATABASE/product-catalogue.csv` was subjected to rigorous validation across 17 data columns, checking uniqueness, field completeness, price validity, and source origin.

- **Total Extracted Products:** 86 (`VERIFIED`)
- **Unique Product IDs:** 86 (0 duplicate IDs, 100% unique) (`VERIFIED`)
- **Unique Product Slugs:** 86 (0 duplicate slugs, 100% unique) (`VERIFIED`)
- **Active Products in Live Cloud State (Supabase):** 70 (`VERIFIED`)
- **Historical / Seed-Only Products (Pending Client Confirmation):** 16 (`VERIFIED`)
- **Products with Missing Prices:** 4 (`OBSERVED`)
- **Products with Duplicate Product Names:** 5 distinct names spanning 11 records (`OBSERVED`)
- **Products with Missing Weights:** 85 (98.8%) (`OBSERVED`)
- **Products with Missing Dimensions:** 27 (31.4%) (`OBSERVED`)

---

## 2. Product Classification & Origin Status

### 2.1. Active in Live Catalogue (70 Products)
- **Evidence Label:** `VERIFIED`
- Directly extracted from active cloud database record `site_state (id='main')`.
- Represent the live, customer-visible storefront products on `flaurascentedcandles.in`.
- 66 have complete, active retail pricing.
- 4 products are listed in live catalog but have blank/missing price attributes.

### 2.2. Seed-Only / Pending Owner Approval (16 Products)
- **Evidence Label:** `VERIFIED`
- Preserved from the static initial HTML seed (`flaura-catalog`). These products exist in the original design build but were not present in the latest Supabase cloud state update.
- Preserved deliberately to prevent silent data loss during migration.
- **Client Decision Required:** The client must specify whether each of these 16 products should be reactivated in the new store or permanently archived.

#### Complete List of 16 Seed-Only Products:
1. `FLAURA-BAKED-001` — `tree-candle` (Tree Candle, ₹249, Wax Sculptures)
2. `FLAURA-BAKED-014` — `ceramic-bubble-tray-and-pot-bouquet` (Ceramic bubble tray and pot bouquet, ₹449, Ceramic Candles)
3. `FLAURA-BAKED-020` — `hammer-urli` (Hammer Urli, ₹549, Ceramic Candles)
4. `FLAURA-BAKED-027` — `ceramic-candle` (Ceramic Candle, ₹409, Ceramic Candles)
5. `FLAURA-BAKED-033` — `ceramic-jar-flower-candle` (Ceramic Jar Flower Candle, ₹389, Ceramic Candles)
6. `FLAURA-BAKED-041` — `baby-shower-tray-candle` (Baby Shower Tray Candle, ₹449, Jar Candles)
7. `FLAURA-BAKED-042` — `glass-candle` (Glass Candle, ₹339, Jar Candles)
8. `FLAURA-BAKED-045` — `teddy-jar-with-hearts` (Teddy Jar with hearts, ₹349, Jar Candles)
9. `FLAURA-BAKED-046` — `love-jar` (Love Jar, ₹349, Jar Candles)
10. `FLAURA-BAKED-047` — `secret-msg-candle` (Secret Msg Candle, ₹349, Jar Candles)
11. `FLAURA-BAKED-055` — `ceramic-bouquet-2` (Ceramic Bouquet, ₹299, Bouquets)
12. `FLAURA-BAKED-056` — `jar-bouquet-black` (Jar Bouquet \ Black, ₹339, Bouquets)
13. `FLAURA-BAKED-057` — `ceramic-candle-2` (Ceramic Candle, ₹309, Bouquets)
14. `FLAURA-BAKED-058` — `jar-bouquet` (Jar bouquet, ₹339, Bouquets)
15. `FLAURA-BAKED-072` — `cake-candle-2` (Cake Candle, ₹669, Cake Candles)
16. `FLAURA-BAKED-073` — `cake-candle-3` (Cake Candle, ₹509, Cake Candles)

---

## 3. Duplicate Name Analysis

While all 86 products have unique IDs and URL slugs, 5 product names appear multiple times across different records:

| Product Name | Count | Product IDs | Slugs | Prices | Root Cause Analysis |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Cake Candle** | 3 | `FLAURA-LIVE-067`, `FLAURA-BAKED-072`, `FLAURA-BAKED-073` | `cake-candle`, `cake-candle-2`, `cake-candle-3` | ₹225, ₹669, ₹509 | 3 distinct sizes/designs sharing the identical generic name in source. |
| **Ceramic Bouquet** | 2 | `FLAURA-BAKED-055`, `FLAURA-LIVE-060` | `ceramic-bouquet-2`, `ceramic-bouquet-3` | ₹299, ₹350 | Price and version revision between baked seed and live state. |
| **Ceramic Candle** | 2 | `FLAURA-BAKED-027`, `FLAURA-BAKED-057` | `ceramic-candle`, `ceramic-candle-2` | ₹409, ₹309 | Two separate designs (one jar vessel, one bouquet vessel) sharing identical name. |
| **Secret Msg Candle** | 2 | `FLAURA-LIVE-037`, `FLAURA-BAKED-047` | `secreat-msg-candle`, `secret-msg-candle` | ₹277, ₹349 | Misspelled slug in live state (`secreat-...`) alongside older baked entry. |
| **Tulip Bouquet** | 2 | `FLAURA-LIVE-059`, `FLAURA-LIVE-055` | `tulip-bouquet`, `tulip-bouquet-candle-favors-...` | ₹199, ₹247 | Single piece vs wedding favor bundle pack. |

---

## 4. Missing Critical Data & Client Verification Required

### 4.1. Missing Product Prices (4 Live Products)
The following 4 active live products have empty price fields on the live website:
1. `FLAURA-LIVE-001` — **Lotus Candle** (`product-mu5ler4n`)
2. `FLAURA-LIVE-002` — **Ceramic Stripped jar candle** (`product-mu5leltb`)
3. `FLAURA-LIVE-003` — **Mandala Candles** (`product-mu5ldo54`)
4. `FLAURA-LIVE-007` — **Wooden Bowl Candle** (`product-mtydglwk`)
- **Client Action:** Client must provide active selling price and MRP before launch.

### 4.2. Missing Weights & Dimensions
- **Wax/Vessel Weight:** 85 of 86 products lack wax weight information in the source copy. Only 1 product explicitly specifies weight (`FLAURA-LIVE-014`: *Lotus Pond Ceramic 400gm*).
- **Dimensions:** 27 products lack dimension data; 59 products list dimensions (e.g., *Width: 5 cm, Height: 3.5 cm*).
- **Client Action:** Provide weight tiers (50g, 100g, 200g, 400g) for shipping weight computation.
