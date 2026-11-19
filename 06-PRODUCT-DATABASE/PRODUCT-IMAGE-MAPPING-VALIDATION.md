# Flaura Scented Candles — Product Image Mapping & Binary Validation Report

**Audit Date:** November 2026  
**Auditor:** Technical Systems & Asset Migration Analyst, Tushar Labs  
**Database Reference:** `06-PRODUCT-DATABASE/product-catalogue.csv`  
**Physical Image Storage:** `02-PRODUCT-IMAGES/`  

---

## 1. Executive Summary & Binary Audit Rules

In preparation for database migration, an automated binary signature inspection was conducted on every image path referenced across the 86 products in `product-catalogue.csv`.

### Binary Inspection Rules Applied:
1. **Allowed Authentic Formats:** JPEG (`ÿØÿ`), PNG (`PNG`), WebP (`RIFF....WEBP`), and AVIF (`ftypavif`).
2. **Strict HTML Rejection:** Any file returning HTML doctype tags (`<!doctype html>`) was strictly rejected and disqualified from being a primary product image, even if saved with a `.jpg` extension.
3. **Primary Image Integrity Rule:** The primary image for each product must be a verified, authentic image binary.
4. **Separation of Valid Secondary Gallery vs. Inaccessible Images:** Valid secondary images are isolated from rejected files to guarantee that frontend storefront components will only ingest renderable image assets.

---

## 2. Core Validation Metrics

| Metric | Count | Details / Verification Status |
| :--- | :--- | :--- |
| **Total Products Audited** | **86 products** | 100% of catalogue records evaluated (`VERIFIED`). |
| **Products with Authentic Primary Image** | **72 products (83.7%)** | 70 Live Active products + 2 Historical Seed products (`VERIFIED`). |
| **Products with NO Authentic Image** | **14 products (16.3%)** | All 14 belong to Historical Seed-only catalogue (`VERIFIED`). |
| **Products with Gated / Invalid Gallery Images** | **32 products** | 18 Live Active + 14 Historical Seed (`VERIFIED`). |
| **Total Authentic Image Files Mapped** | **221 files** | 131 JPEG, 72 AVIF, 22 WebP, 0 PNG (`VERIFIED`). |
| **Total Inaccessible / Gated Files Rejected** | **65 files** | 65 private Google Drive HTML landing pages (`VERIFIED`). |

---

## 3. Image Breakdown for Active Storefront Products (70 Live Products)

- **Authentic Primary Image Coverage:** **100% (70 / 70 products)** (`VERIFIED`).
  - Every single live product on the current Flaura storefront has an authentic, verified JPEG, AVIF, or WebP primary image.
- **Secondary Gallery Impact:** 18 live products have one or more secondary gallery images that are private Google Drive HTML redirects. 
  - *Action:* The primary image renders normally; the invalid secondary thumbnails are excluded from the initial migration dataset until the client provides replacement files.

---

## 4. Image Breakdown for Historical Products (16 Seed Products)

- **Authentic Primary Image Coverage:** **2 of 16 products** have authentic images (`FLAURA-BAKED-072` Cake Candle and `FLAURA-BAKED-073` Cake Candle via shared valid assets).
- **14 Historical Products with NO Authentic Images:** 
  - These 14 products exclusively referenced Google Drive URLs.
  - Because these products are historical/archived items pending client decision, their lack of imagery does not block Phase 2 or database schema design.
  - They are designated as `HISTORICAL_PENDING_APPROVAL` with `null` image paths in the migration dataset.

---

## 5. Detailed Itemization of Products with Invalid / Inaccessible Images (32 Products)

The table below lists every product affected by inaccessible Google Drive HTML files, indicating whether an authentic primary image remains available:

| Product ID | Product Name | Slug | Publication Status | Authentic Primary Available? | Inaccessible / Rejected Image Files |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `FLAURA-LIVE-063` | Acrylic T Light Candle (Set of 10) | `acrelic-t-light-candle` | `LIVE_ACTIVE` | Yes (JPEG) | `Tea-Lights/acrelic-t-light-candle_2.jpg` (HTML) |
| `FLAURA-BAKED-033` | Baby Shower Tray  Candle | `baby-shower-tray-candle` | `HISTORICAL_PENDING_APPROVAL` | **NO (None)** | `Ceramic-Candles/baby-shower-tray-candle_1.jpg` (HTML) |
| `FLAURA-LIVE-066` | Birthday Cake Candle | `birthday-cake-candle` | `LIVE_ACTIVE` | Yes (WEBP) | `Other-Products/birthday-cake-candle_3.jpg` (HTML) |
| `FLAURA-BAKED-055` | Ceramic Bouquet | `ceramic-bouquet-2` | `HISTORICAL_PENDING_APPROVAL` | **NO (None)** | `Bouquets/ceramic-bouquet-2_1.jpg` (HTML)<br>`Bouquets/ceramic-bouquet-2_2.jpg` (HTML)<br>`Bouquets/ceramic-bouquet-2_3.jpg` (HTML) |
| `FLAURA-LIVE-060` | Ceramic Bouquet | `ceramic-bouquet-3` | `LIVE_ACTIVE` | Yes (AVIF) | `Bouquets/ceramic-bouquet-3_2.jpg` (HTML) |
| `FLAURA-BAKED-061` | Ceramic bubble tray and pot bouquet | `ceramic-bubble-tray-and-pot-bouquet` | `HISTORICAL_PENDING_APPROVAL` | **NO (None)** | `Bouquets/ceramic-bubble-tray-and-pot-bouquet_1.jpg` (HTML)<br>`Bouquets/ceramic-bubble-tray-and-pot-bouquet_2.jpg` (HTML) |
| `FLAURA-BAKED-027` | Ceramic Candle | `ceramic-candle` | `HISTORICAL_PENDING_APPROVAL` | **NO (None)** | `Ceramic-Candles/ceramic-candle_1.jpg` (HTML)<br>`Ceramic-Candles/ceramic-candle_2.jpg` (HTML)<br>`Ceramic-Candles/ceramic-candle_3.jpg` (HTML)<br>`Ceramic-Candles/ceramic-candle_4.jpg` (HTML)<br>`Ceramic-Candles/ceramic-candle_5.jpg` (HTML) |
| `FLAURA-BAKED-057` | Ceramic Candle | `ceramic-candle-2` | `HISTORICAL_PENDING_APPROVAL` | **NO (None)** | `Bouquets/ceramic-candle-2_1.jpg` (HTML)<br>`Bouquets/ceramic-candle-2_2.jpg` (HTML) |
| `FLAURA-BAKED-021` | Ceramic Jar Flower Candle | `ceramic-jar-flower-candle` | `HISTORICAL_PENDING_APPROVAL` | **NO (None)** | `Ceramic-Candles/ceramic-jar-flower-candle_1.jpg` (HTML)<br>`Ceramic-Candles/ceramic-jar-flower-candle_2.jpg` (HTML)<br>`Ceramic-Candles/ceramic-jar-flower-candle_3.jpg` (HTML)<br>`Ceramic-Candles/ceramic-jar-flower-candle_4.jpg` (HTML)<br>`Ceramic-Candles/ceramic-jar-flower-candle_5.jpg` (HTML)<br>`Ceramic-Candles/ceramic-jar-flower-candle_6.jpg` (HTML)<br>`Ceramic-Candles/ceramic-jar-flower-candle_7.jpg` (HTML) |
| `FLAURA-LIVE-024` | Ceramic Jar Teddy Candle | `ceramic-jar-teddy-candle` | `LIVE_ACTIVE` | Yes (JPEG) | `Ceramic-Candles/ceramic-jar-teddy-candle_2.jpg` (HTML) |
| `FLAURA-LIVE-030` | Ceramic tray candle set | `ceramic-tray-candle-set` | `LIVE_ACTIVE` | Yes (JPEG) | `Ceramic-Candles/ceramic-tray-candle-set_2.jpg` (HTML)<br>`Ceramic-Candles/ceramic-tray-candle-set_3.jpg` (HTML)<br>`Ceramic-Candles/ceramic-tray-candle-set_4.jpg` (HTML)<br>`Ceramic-Candles/ceramic-tray-candle-set_5.jpg` (HTML)<br>`Ceramic-Candles/ceramic-tray-candle-set_6.jpg` (HTML) |
| `FLAURA-LIVE-053` | Flower Candle Bouquet in Cone | `daisy-bouquet-2-pc` | `LIVE_ACTIVE` | Yes (AVIF) | `Bouquets/daisy-bouquet-2-pc_2.jpg` (HTML) |
| `FLAURA-LIVE-014` | Daisy Flower Soy Wax Candle | `daisy-flower-soy-wax-candle` | `LIVE_ACTIVE` | Yes (WEBP) | `Wax-Sculptures/daisy-flower-soy-wax-candle_4.jpg` (HTML) |
| `FLAURA-LIVE-062` | Flower Urli | `fllower-urli` | `LIVE_ACTIVE` | Yes (AVIF) | `Urli-Candles/fllower-urli_2.jpg` (HTML)<br>`Urli-Candles/fllower-urli_3.jpg` (HTML) |
| `FLAURA-LIVE-054` | Flower Bouquet Candle | `flower-bouquet-candle` | `LIVE_ACTIVE` | Yes (AVIF) | `Bouquets/flower-bouquet-candle_5.jpg` (HTML) |
| `FLAURA-LIVE-026` | Ribbed flower vase | `flower-vase-custom-colour-and-effects-handmade` | `LIVE_ACTIVE` | Yes (WEBP) | `Ceramic-Candles/flower-vase-custom-colour-and-effects-handmade_2.jpg` (HTML) |
| `FLAURA-BAKED-045` | Glass Candle | `glass-candle` | `HISTORICAL_PENDING_APPROVAL` | **NO (None)** | `Jar-Candles/glass-candle_1.jpg` (HTML)<br>`Jar-Candles/glass-candle_2.jpg` (HTML) |
| `FLAURA-BAKED-064` | Hammer Urli | `hammer-urli` | `HISTORICAL_PENDING_APPROVAL` | **NO (None)** | `Urli-Candles/hammer-urli_1.jpg` (HTML)<br>`Urli-Candles/hammer-urli_2.jpg` (HTML)<br>`Urli-Candles/hammer-urli_3.jpg` (HTML) |
| `FLAURA-LIVE-033` | Heart Tray | `heart-tray` | `LIVE_ACTIVE` | Yes (AVIF) | `Ceramic-Candles/heart-tray_2.jpg` (HTML)<br>`Ceramic-Candles/heart-tray_3.jpg` (HTML)<br>`Ceramic-Candles/heart-tray_2.jpg` (HTML) |
| `FLAURA-BAKED-056` | Jar bouquet | `jar-bouquet` | `HISTORICAL_PENDING_APPROVAL` | **NO (None)** | `Bouquets/jar-bouquet_1.jpg` (HTML)<br>`Bouquets/jar-bouquet_2.jpg` (HTML)<br>`Bouquets/jar-bouquet_3.jpg` (HTML) |
| `FLAURA-BAKED-058` | Jar Bouquet \ Black | `jar-bouquet-black` | `HISTORICAL_PENDING_APPROVAL` | **NO (None)** | `Bouquets/jar-bouquet-black_1.jpg` (HTML) |
| `FLAURA-BAKED-042` | Love Jar | `love-jar` | `HISTORICAL_PENDING_APPROVAL` | **NO (None)** | `Jar-Candles/love-jar_1.jpg` (HTML) |
| `FLAURA-LIVE-038` | Love Tray with Tlights | `love-tray-with-tlights` | `LIVE_ACTIVE` | Yes (JPEG) | `Ceramic-Candles/love-tray-with-tlights_2.jpg` (HTML) |
| `FLAURA-BAKED-047` | Secret Msg Candle | `secret-msg-candle` | `HISTORICAL_PENDING_APPROVAL` | **NO (None)** | `Jar-Candles/secret-msg-candle_1.jpg` (HTML)<br>`Jar-Candles/secret-msg-candle_2.jpg` (HTML)<br>`Jar-Candles/secret-msg-candle_3.jpg` (HTML) |
| `FLAURA-LIVE-069` | Soy Wax Scented Sachets | `soy-wax-scented-sachets-gift-set` | `LIVE_ACTIVE` | Yes (AVIF) | `Other-Products/soy-wax-scented-sachets-gift-set_2.jpg` (HTML)<br>`Other-Products/soy-wax-scented-sachets-gift-set_3.jpg` (HTML)<br>`Other-Products/soy-wax-scented-sachets-gift-set_4.jpg` (HTML)<br>`Other-Products/soy-wax-scented-sachets-gift-set_5.jpg` (HTML)<br>`Other-Products/soy-wax-scented-sachets-gift-set_6.jpg` (HTML)<br>`Other-Products/soy-wax-scented-sachets-gift-set_7.jpg` (HTML) |
| `FLAURA-LIVE-034` | Start Jar Ceramic Candle | `start-jar-ceramic-candle` | `LIVE_ACTIVE` | Yes (JPEG) | `Ceramic-Candles/start-jar-ceramic-candle_2.jpg` (HTML) |
| `FLAURA-LIVE-045` | Sun Flower Candle | `sun-flower-candle` | `LIVE_ACTIVE` | Yes (AVIF) | `Jar-Candles/sun-flower-candle_2.jpg` (HTML) |
| `FLAURA-LIVE-032` | T light Holder with 5 Tlights | `t-light-holder-with-5-tlights` | `LIVE_ACTIVE` | Yes (JPEG) | `Ceramic-Candles/t-light-holder-with-5-tlights_2.jpg` (HTML) |
| `FLAURA-LIVE-044` | Teddy In Jar | `teddy-in-jar` | `LIVE_ACTIVE` | Yes (JPEG) | `Jar-Candles/teddy-in-jar_3.jpg` (HTML)<br>`Jar-Candles/teddy-in-jar_4.jpg` (HTML) |
| `FLAURA-BAKED-038` | Teddy Jar with hearts | `teddy-jar-with-hearts` | `HISTORICAL_PENDING_APPROVAL` | **NO (None)** | `Jar-Candles/teddy-jar-with-hearts_1.jpg` (HTML) |
| `FLAURA-BAKED-012` | Tree Candle | `tree-candle` | `HISTORICAL_PENDING_APPROVAL` | **NO (None)** | `Wax-Sculptures/tree-candle_1.jpg` (HTML) |
| `FLAURA-LIVE-043` | Tree jar | `tree-jar` | `LIVE_ACTIVE` | Yes (JPEG) | `Jar-Candles/tree-jar_2.jpg` (HTML) |

---

## 6. Migration Safeguard Policy

1. The migration dataset (`product-catalogue-migration.csv`) includes **only verified authentic image paths** in the `primary_image_path` and `gallery_image_paths` columns.
2. Inaccessible HTML files are strictly segregated into the `inaccessible_image_paths` column to prevent broken image references from reaching frontend templates or database seed scripts.
3. Once the brand owner provides the original photography for these assets, they can be uploaded directly via the future dynamic Admin Panel.
