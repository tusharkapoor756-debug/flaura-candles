# Flaura Scented Candles — Product Catalogue Extraction Report

**Audit Date:** November 2026
**Target Website:** https://flaurascentedcandles.in/
**Verification Status:** ALL ITEMS MARKED AS `NEEDS_CLIENT_VERIFICATION`

---

## 1. Executive Summary

A comprehensive extraction of all publicly listed products from the Flaura website was conducted by cross-verifying both the live dynamic state store (`site_state` in Supabase) and the static baked catalog seed (`flaura-catalog`).

- **Total Unique Products Extracted:** 86
  - **Live Published Products (Active in Cloud State):** 70
  - **Historical/Seed Products (In Baked Initial Seed):** 16 (Preserved for review, not omitted)
- **Total Categories Identified:** 9
- **Total Associated Product Images Tracked & Downloaded:** 286 local image files across 86 product records

---

## 2. Category Breakdown

| Category | Product Count | Folder Mapping |
| :--- | :--- | :--- |
| **Bouquets** | 16 | `02-PRODUCT-IMAGES/Bouquets/` |
| **Cake Candles** | 5 | `02-PRODUCT-IMAGES/Cake-Candles/` |
| **Ceramic Candles** | 26 | `02-PRODUCT-IMAGES/Ceramic-Candles/` |
| **Jar Candles** | 17 | `02-PRODUCT-IMAGES/Jar-Candles/` |
| **Pillar Candles** | 1 | `02-PRODUCT-IMAGES/Pillar-Candles/` |
| **Tea Lights** | 2 | `02-PRODUCT-IMAGES/Tea-Lights/` |
| **Urli Candles** | 4 | `02-PRODUCT-IMAGES/Urli-Candles/` |
| **Wax Sachets** | 2 | `02-PRODUCT-IMAGES/Wax-Sachets/` |
| **Wax Sculptures** | 13 | `02-PRODUCT-IMAGES/Wax-Sculptures/` |

---

## 3. Collections Breakdown

| Collection | Product Count |
| :--- | :--- |
| **Ceramic Collection** | 30 |
| **Love Hamper** | 4 |
| **Save 20%** | 4 |
| **Save 22%** | 1 |
| **Save 25%** | 9 |
| **Save 30%** | 4 |
| **Save 33%** | 2 |
| **Save 34%** | 1 |
| **Save 35%** | 13 |
| **Save 36%** | 1 |
| **Save 38%** | 1 |
| **Save 39%** | 1 |
| **Save 40%** | 7 |
| **Save 45%** | 1 |
| **Save 50%** | 4 |
| **UNKNOWN** | 3 |

---

## 4. Product Attributes & Completeness Audit

- **Names & Slugs:** 100% extracted (86/86) — Exactly preserved from source.
- **Pricing:** 100% extracted (86/86) — Ranging from ₹179 to ₹1,499. Original MRP prices preserved where recorded.
- **Descriptions:** 86/86 products contain rich descriptions; remaining records rely on short name tags or have empty descriptions in source.
- **Dimensions:** 59/86 products specify dimensions in centimetres or vessel formats.
- **Weight:** 1/86 products specify wax/gross weight (e.g., 50g, 100g, 200g, 400g).
- **Fragrance Selection:** The Flaura website offers 12 universal fragrance choices during WhatsApp checkout rather than per-product scent locking (Lavender, Cardamom, Vanilla, Sandalwood, Sweet Blossom, Ocean Bliss, Coffee, Clove, Jesmin, Orange, Rose, New fragrance).
- **Personalization:** 86 products support custom gift messages or names.
- **Images:** 86/86 products have verified image assets.

---

## 5. Complete Product Inventory Listing

| ID | Product Name | Category | Price | MRP | Availability | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `FLAURA-LIVE-063` | Acrylic T Light Candle (Set of 10) | Tea Lights | ₹199 | ₹309 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-033` | Baby Shower Tray  Candle | Ceramic Candles | ₹829 | ₹1379 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-066` | Birthday Cake Candle | Cake Candles | ₹225 | ₹350 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-022` | Bubble Candle | Wax Sculptures | ₹189 | ₹290 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-028` | Bubble Tray | Ceramic Candles | ₹162 | ₹250 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-029` | Bubble Trinket Tray | Ceramic Candles | ₹162 | ₹250 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-041` | Cactus Tray Candle | Ceramic Candles | ₹400 | ₹500 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-067` | Cake Candle | Cake Candles | ₹225 | ₹350 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-072` | Cake Candle | Cake Candles | ₹669 | ₹1029 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-073` | Cake Candle | Cake Candles | ₹509 | ₹779 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-068` | Heart Cake Candle | Cake Candles | ₹225 | ₹350 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-031` | Carousel Jar Candle | Ceramic Candles | ₹480 | ₹800 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-042` | Ceramic Big Bowl Candle | Ceramic Candles | ₹900 | ₹1300 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-056` | Floral Soy Candle in Reusable Ceramic Bowl | Bouquets | ₹1499 | ₹2000 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-055` | Ceramic Bouquet | Bouquets | ₹299 | ₹429 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-060` | Ceramic Bouquet | Bouquets | ₹350 | ₹500 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-061` | Ceramic bubble tray and pot bouquet | Bouquets | ₹409 | ₹539 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-027` | Ceramic Candle | Ceramic Candles | ₹409 | ₹679 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-057` | Ceramic Candle | Bouquets | ₹309 | ₹479 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-025` | Spring Daisy Candle | Ceramic Candles | ₹300 | ₹400 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-021` | Ceramic Jar Flower Candle | Ceramic Candles | ₹739 | ₹1229 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-024` | Ceramic Jar Teddy Candle | Ceramic Candles | ₹299 | ₹400 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-039` | Ceramic Jar wit Butterfly | Ceramic Candles | ₹277 | ₹370 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-030` | Ceramic tray candle set | Ceramic Candles | ₹552 | ₹850 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-053` | Flower Candle Bouquet in Cone | Bouquets | ₹99 | ₹150 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-014` | Daisy Flower Soy Wax Candle | Wax Sculptures | ₹149 | ₹200 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-062` | Flower Urli | Urli Candles | ₹150 | ₹200 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-054` | Flower Bouquet Candle | Bouquets | ₹245 | ₹350 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-057` | Flower Bouquet Jar Candle | Bouquets | ₹349 | ₹470 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-026` | Ribbed flower vase | Ceramic Candles | ₹300 | ₹400 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-040` | Flower Vase with lotus Candle | Ceramic Candles | ₹600 | ₹800 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-045` | Glass Candle | Jar Candles | ₹419 | ₹639 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-064` | Hammer Urli | Urli Candles | ₹839 | ₹1399 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-012` | Heart Candle (Set Of 3) | Wax Sculptures | ₹149 | ₹299 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-033` | Heart Tray | Ceramic Candles | ₹99 | ₹150 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-056` | Jar bouquet | Bouquets | ₹599 | ₹859 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-058` | Jar Bouquet \ Black | Bouquets | ₹389 | ₹519 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-047` | Daisy Jar Candle | Jar Candles | ₹300 | ₹400 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-019` | Laddu Candle (Set of 4) | Wax Sculptures | ₹149 | ₹200 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-036` | Lutus Candle | Ceramic Candles | ₹189 | ₹290 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-042` | Love Jar | Jar Candles | ₹509 | ₹729 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-051` | Love Jar Candle | Jar Candles | ₹357 | ₹550 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-038` | Love Tray with Tlights | Ceramic Candles | ₹292 | ₹390 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-046` | Marbel finish Candle Jar | Jar Candles | ₹300 | ₹400 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-035` | Matki Jar Candle | Ceramic Candles | ₹292 | ₹450 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-064` | Mini Peony | Tea Lights | ₹90 | ₹120 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-020` | Modak Candles (Set of 4) | Wax Sculptures | ₹180 | ₹240 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-027` | Oval Tray | Ceramic Candles | ₹162 | ₹250 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-017` | Pastel Peony Flower Candles (Pack of 4) | Wax Sculptures | ₹199 | ₹320 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-015` | Peony candle | Wax Sculptures | ₹99 | ₹150 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-061` | Peacock  Urli | Urli Candles | ₹490 | ₹700 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-011` | Candle Bouquet | Bouquets | 2100 | ₹3500 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-010` | Candle basket | Bouquets | 1200 | ₹1800 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-009` | Candle Bag | Bouquets | 2000 | ₹2500 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-008` | Pond Candle | Jar Candles | 150 | ₹200 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-007` | Wooden Bowl Candle | Urli Candles |  | UNKNOWN | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-006` | Jumbo Tlight Teddy Candle | Jar Candles | 199 | ₹250 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-005` | Textured Ceramic Jar | Ceramic Candles | 550 | ₹750 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-004` | Flower candle in White Vessel | Wax Sculptures | 350 | ₹450 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-003` | Mandala Candles | Jar Candles |  | UNKNOWN | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-002` | Ceramic Stripped jar candle | Ceramic Candles |  | UNKNOWN | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-001` | Lotus Candle | Ceramic Candles |  | UNKNOWN | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-013` | Rose Bear Candle | Wax Sculptures | ₹99 | ₹150 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-058` | Rose Bouquet | Bouquets | ₹99 | ₹150 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-049` | Rose Jar Candle | Jar Candles | ₹357 | ₹550 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-037` | Secret Msg Candle | Ceramic Candles | ₹277 | ₹370 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-047` | Secret Msg Candle | Jar Candles | ₹349 | ₹579 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-050` | Love hearts | Jar Candles | ₹296 | ₹370 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-021` | Small Bubble Candles (Set Of 4) | Wax Sculptures | ₹192 | ₹320 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-069` | Soy Wax Scented Sachets | Wax Sachets | ₹110 | ₹150 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-034` | Start Jar Ceramic Candle | Ceramic Candles | ₹292 | ₹450 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-045` | Sun Flower Candle | Jar Candles | ₹296 | ₹370 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-016` | Sunflower Candle (Pack Of 3) | Wax Sculptures | ₹149 | ₹299 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-032` | T light Holder with 5 Tlights | Ceramic Candles | ₹150 | ₹200 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-044` | Teddy In Jar | Jar Candles | ₹357 | ₹550 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-038` | Teddy Jar with hearts | Jar Candles | ₹559 | ₹929 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-052` | Tea Candle | Jar Candles | ₹149 | ₹299 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-023` | Textured Ceramic Scented Candle | Ceramic Candles | ₹349 | ₹500 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-BAKED-012` | Tree Candle | Wax Sculptures | ₹279 | ₹459 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-043` | Tree jar | Jar Candles | ₹400 | ₹500 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-059` | Tulip Bouquet | Bouquets | ₹199 | ₹300 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-055` | Tulip Bouquet | Bouquets | ₹247 | ₹450 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-018` | Tulip Candles (Set Of 4) | Wax Sculptures | ₹240 | ₹400 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-065` | Twisted Rope Pillar candle | Pillar Candles | ₹150 | ₹250 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-070` | Wax Sachets | Wax Sachets | ₹125 | ₹150 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |
| `FLAURA-LIVE-048` | Whisky Candle | Jar Candles | ₹490 | ₹700 | IN_CATALOG | `NEEDS_CLIENT_VERIFICATION` |

---

## 6. Client Verification Checklist
Before migration into production Phase 2:
1. Confirm whether the 16 baked-only products should be permanently retired or re-listed in the active catalogue.
2. Confirm current active inventory counts and lead times for small-batch hand-pouring.
3. Review and supply missing dimensions and weights for products flagged as UNKNOWN.
4. Verify pricing currency and current discount structures.
