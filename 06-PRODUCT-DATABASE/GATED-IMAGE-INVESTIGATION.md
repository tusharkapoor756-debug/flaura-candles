# Flaura Scented Candles — Gated Image Assets Investigation

**Audit Date:** November 2026  
**Auditor:** Digital Asset Migration Analyst, Tushar Labs  
**Inventory Reference:** `06-PRODUCT-DATABASE/image-inventory.csv`  
**Physical Directory:** `02-PRODUCT-IMAGES/`  

---

## 1. Executive Summary

During the binary format verification of the 286 downloaded files in `02-PRODUCT-IMAGES/`, **65 physical files** (corresponding to 66 inventory references due to 1 reused URL) were identified as HTML documents rather than authentic image binaries.

- **Total Affected Physical Files:** 65 (`VERIFIED`)
- **Total Associated Inventory Records:** 66 (`VERIFIED`)
- **Root Cause:** All 65 files originated from Google User Content CDN URLs (`https://lh3.googleusercontent.com/d/12KItA6ahC7A3fTgBftw360jLEo5WrAta`). Because the underlying Google Drive objects are set to restricted access, requests are redirected to `https://accounts.google.com/v3/signin/`. The automated crawler received HTTP 200 OK HTML sign-in pages and saved them with `.jpg` extensions.
- **Physical Preservation Rule:** In accordance with migration instructions, **none of these files were deleted, moved, or renamed.** They remain intact on disk for full auditability.

---

## 2. Product Impact & Primary Image Integrity Analysis

### 2.1. Active Live Products (70 Products)
- **Primary Image Validity:** **100% of the 70 active live products** have at least one authentic, valid, renderable image (`VERIFIED`).
- **Impact Scope:** For live products, the affected Google Drive files represent secondary gallery thumbnails or lifestyle angles only. **Zero active storefront products are without valid imagery.**

### 2.2. Historical / Baked Seed-Only Products (16 Products)
- **Impact Scope:** 15 of the 16 historical seed-only products exclusively referenced Google Drive URLs.
- **Status:** Because these 16 products are historical items pending client approval, their missing secondary images do not block Phase 2 information architecture or design wireframing.

---

## 3. Complete Inventory of Affected Files (Action Required by Client)

The following 66 image inventory records require original image asset replacement from the brand owner before final production catalogue publishing:

| Product Slug | Category | Local Filepath | Google Drive Doc ID | Source URL Preview |
| :--- | :--- | :--- | :--- | :--- |
| `daisy-flower-soy-wax-candle` | Wax-Sculptures | `02-PRODUCT-IMAGES\Wax-Sculptures\daisy-flower-soy-wax-candle_4.jpg` | `1KZGKlAUc0EjC7Q1W0RIGCpZWvEPtSJ59` | [https://lh3.googleusercontent.com/d/1KZGKlAUc0EjC7...](https://lh3.googleusercontent.com/d/1KZGKlAUc0EjC7Q1W0RIGCpZWvEPtSJ59) |
| `ceramic-jar-teddy-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-jar-teddy-candle_2.jpg` | `1n5eMPHNu4SAdSMf4r-r5S9-1FXVGCwYk` | [https://lh3.googleusercontent.com/d/1n5eMPHNu4SAdS...](https://lh3.googleusercontent.com/d/1n5eMPHNu4SAdSMf4r-r5S9-1FXVGCwYk) |
| `flower-vase-custom-colour-and-effects-handmade` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\flower-vase-custom-colour-and-effects-handmade_2.jpg` | `1X9ThONQTHlo1jytLbkNsHEXMQiDg3o0v` | [https://lh3.googleusercontent.com/d/1X9ThONQTHlo1j...](https://lh3.googleusercontent.com/d/1X9ThONQTHlo1jytLbkNsHEXMQiDg3o0v) |
| `ceramic-tray-candle-set` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-tray-candle-set_2.jpg` | `1EsX_B50sZ5oqqInRNRiUj1fsBXkdXTNb` | [https://lh3.googleusercontent.com/d/1EsX_B50sZ5oqq...](https://lh3.googleusercontent.com/d/1EsX_B50sZ5oqqInRNRiUj1fsBXkdXTNb) |
| `ceramic-tray-candle-set` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-tray-candle-set_3.jpg` | `1sX8E0i6IpG8lIT-L6A1U68v9Fks3S077` | [https://lh3.googleusercontent.com/d/1sX8E0i6IpG8lI...](https://lh3.googleusercontent.com/d/1sX8E0i6IpG8lIT-L6A1U68v9Fks3S077) |
| `ceramic-tray-candle-set` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-tray-candle-set_4.jpg` | `1hUjGVFyLOEFyMdFHsffE6_fyGTMz2KrT` | [https://lh3.googleusercontent.com/d/1hUjGVFyLOEFyM...](https://lh3.googleusercontent.com/d/1hUjGVFyLOEFyMdFHsffE6_fyGTMz2KrT) |
| `ceramic-tray-candle-set` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-tray-candle-set_5.jpg` | `1GakQZoqAE34tgtLOL5h8IW52VSIuJXqg` | [https://lh3.googleusercontent.com/d/1GakQZoqAE34tg...](https://lh3.googleusercontent.com/d/1GakQZoqAE34tgtLOL5h8IW52VSIuJXqg) |
| `ceramic-tray-candle-set` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-tray-candle-set_6.jpg` | `13DbRFlrWX2GXsMKEGy2YuOFZRoAaj672` | [https://lh3.googleusercontent.com/d/13DbRFlrWX2GXs...](https://lh3.googleusercontent.com/d/13DbRFlrWX2GXsMKEGy2YuOFZRoAaj672) |
| `t-light-holder-with-5-tlights` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\t-light-holder-with-5-tlights_2.jpg` | `1hbB8naw_mwVk2mfnYdPCf5mbmlWyMLWD` | [https://lh3.googleusercontent.com/d/1hbB8naw_mwVk2...](https://lh3.googleusercontent.com/d/1hbB8naw_mwVk2mfnYdPCf5mbmlWyMLWD) |
| `heart-tray` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\heart-tray_2.jpg` | `1ho4S7bcHcuXVzDZFZaRKiz8K2Cb_4AMy` | [https://lh3.googleusercontent.com/d/1ho4S7bcHcuXVz...](https://lh3.googleusercontent.com/d/1ho4S7bcHcuXVzDZFZaRKiz8K2Cb_4AMy) |
| `heart-tray` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\heart-tray_3.jpg` | `19IbYITjzSrFhcTS9uci0KozGaMUyIOns` | [https://lh3.googleusercontent.com/d/19IbYITjzSrFhc...](https://lh3.googleusercontent.com/d/19IbYITjzSrFhcTS9uci0KozGaMUyIOns) |
| `heart-tray` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\heart-tray_2.jpg` | `1ho4S7bcHcuXVzDZFZaRKiz8K2Cb_4AMy` | [https://lh3.googleusercontent.com/d/1ho4S7bcHcuXVz...](https://lh3.googleusercontent.com/d/1ho4S7bcHcuXVzDZFZaRKiz8K2Cb_4AMy) |
| `start-jar-ceramic-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\start-jar-ceramic-candle_2.jpg` | `1B7NFF14zqNZ-humDNbjE0TcNWjOTkz-D` | [https://lh3.googleusercontent.com/d/1B7NFF14zqNZ-h...](https://lh3.googleusercontent.com/d/1B7NFF14zqNZ-humDNbjE0TcNWjOTkz-D) |
| `love-tray-with-tlights` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\love-tray-with-tlights_2.jpg` | `1mt7VOTxjJDSpkklpiKDfBrnRXZB1MyxM` | [https://lh3.googleusercontent.com/d/1mt7VOTxjJDSpk...](https://lh3.googleusercontent.com/d/1mt7VOTxjJDSpkklpiKDfBrnRXZB1MyxM) |
| `tree-jar` | Jar-Candles | `02-PRODUCT-IMAGES\Jar-Candles\tree-jar_2.jpg` | `1QJ_JLS6IwSNyomXj3god0uPsRoj4zSQZ` | [https://lh3.googleusercontent.com/d/1QJ_JLS6IwSNyo...](https://lh3.googleusercontent.com/d/1QJ_JLS6IwSNyomXj3god0uPsRoj4zSQZ) |
| `teddy-in-jar` | Jar-Candles | `02-PRODUCT-IMAGES\Jar-Candles\teddy-in-jar_3.jpg` | `12HgOlJzv7YPapehHk81TITC7ujJrQ4nU` | [https://lh3.googleusercontent.com/d/12HgOlJzv7YPap...](https://lh3.googleusercontent.com/d/12HgOlJzv7YPapehHk81TITC7ujJrQ4nU) |
| `teddy-in-jar` | Jar-Candles | `02-PRODUCT-IMAGES\Jar-Candles\teddy-in-jar_4.jpg` | `167IUZz7kFp26BY8PggIm8gpFmA_05Rfo` | [https://lh3.googleusercontent.com/d/167IUZz7kFp26B...](https://lh3.googleusercontent.com/d/167IUZz7kFp26BY8PggIm8gpFmA_05Rfo) |
| `sun-flower-candle` | Jar-Candles | `02-PRODUCT-IMAGES\Jar-Candles\sun-flower-candle_2.jpg` | `1HfX8evZx9YJ6d9BwEQMJ41yxH1PpyqLZ` | [https://lh3.googleusercontent.com/d/1HfX8evZx9YJ6d...](https://lh3.googleusercontent.com/d/1HfX8evZx9YJ6d9BwEQMJ41yxH1PpyqLZ) |
| `daisy-bouquet-2-pc` | Bouquets | `02-PRODUCT-IMAGES\Bouquets\daisy-bouquet-2-pc_2.jpg` | `1CHrNBhdQvoRx41hZEmRHyuNfA1nnTI7L` | [https://lh3.googleusercontent.com/d/1CHrNBhdQvoRx4...](https://lh3.googleusercontent.com/d/1CHrNBhdQvoRx41hZEmRHyuNfA1nnTI7L) |
| `flower-bouquet-candle` | Bouquets | `02-PRODUCT-IMAGES\Bouquets\flower-bouquet-candle_5.jpg` | `1GsSXZastR1RaeynASTJ7vfabLZ2ddX8D` | [https://lh3.googleusercontent.com/d/1GsSXZastR1Rae...](https://lh3.googleusercontent.com/d/1GsSXZastR1RaeynASTJ7vfabLZ2ddX8D) |
| `ceramic-bouquet-3` | Bouquets | `02-PRODUCT-IMAGES\Bouquets\ceramic-bouquet-3_2.jpg` | `10eJunap4FGZG4p8Gu6nId84aoILPPbGL` | [https://lh3.googleusercontent.com/d/10eJunap4FGZG4...](https://lh3.googleusercontent.com/d/10eJunap4FGZG4p8Gu6nId84aoILPPbGL) |
| `fllower-urli` | Urli-Candles | `02-PRODUCT-IMAGES\Urli-Candles\fllower-urli_2.jpg` | `1NE4bznW79nT_k1fxHBaiABlALWHqkwJ4` | [https://lh3.googleusercontent.com/d/1NE4bznW79nT_k...](https://lh3.googleusercontent.com/d/1NE4bznW79nT_k1fxHBaiABlALWHqkwJ4) |
| `fllower-urli` | Urli-Candles | `02-PRODUCT-IMAGES\Urli-Candles\fllower-urli_3.jpg` | `1D74SAWlYx9iljzGNiMVA6mD2uZqMsbjq` | [https://lh3.googleusercontent.com/d/1D74SAWlYx9ilj...](https://lh3.googleusercontent.com/d/1D74SAWlYx9iljzGNiMVA6mD2uZqMsbjq) |
| `acrelic-t-light-candle` | Tea-Lights | `02-PRODUCT-IMAGES\Tea-Lights\acrelic-t-light-candle_2.jpg` | `1EYm96lrX69VZlx7Y5mp940Epbi-Fvngy` | [https://lh3.googleusercontent.com/d/1EYm96lrX69VZl...](https://lh3.googleusercontent.com/d/1EYm96lrX69VZlx7Y5mp940Epbi-Fvngy) |
| `birthday-cake-candle` | Other-Products | `02-PRODUCT-IMAGES\Other-Products\birthday-cake-candle_3.jpg` | `1LWPlJ6Ai9fyF0YK08Bv55dmSuTCbDb5t` | [https://lh3.googleusercontent.com/d/1LWPlJ6Ai9fyF0...](https://lh3.googleusercontent.com/d/1LWPlJ6Ai9fyF0YK08Bv55dmSuTCbDb5t) |
| `soy-wax-scented-sachets-gift-set` | Other-Products | `02-PRODUCT-IMAGES\Other-Products\soy-wax-scented-sachets-gift-set_2.jpg` | `1pyDJ8hdCUydgKYjKQZ3JsaI8VAx0vVw_` | [https://lh3.googleusercontent.com/d/1pyDJ8hdCUydgK...](https://lh3.googleusercontent.com/d/1pyDJ8hdCUydgKYjKQZ3JsaI8VAx0vVw_) |
| `soy-wax-scented-sachets-gift-set` | Other-Products | `02-PRODUCT-IMAGES\Other-Products\soy-wax-scented-sachets-gift-set_3.jpg` | `1bvaT1Dsm0EwpU5HOy_K0dzBtcMhi9_tI` | [https://lh3.googleusercontent.com/d/1bvaT1Dsm0EwpU...](https://lh3.googleusercontent.com/d/1bvaT1Dsm0EwpU5HOy_K0dzBtcMhi9_tI) |
| `soy-wax-scented-sachets-gift-set` | Other-Products | `02-PRODUCT-IMAGES\Other-Products\soy-wax-scented-sachets-gift-set_4.jpg` | `1uYzkmjqug3rrYyh68IHAoswlLUEsuBZu` | [https://lh3.googleusercontent.com/d/1uYzkmjqug3rrY...](https://lh3.googleusercontent.com/d/1uYzkmjqug3rrYyh68IHAoswlLUEsuBZu) |
| `soy-wax-scented-sachets-gift-set` | Other-Products | `02-PRODUCT-IMAGES\Other-Products\soy-wax-scented-sachets-gift-set_5.jpg` | `1zgvvhT9oVzm5xQ06owEG65ZFYCpUtk9S` | [https://lh3.googleusercontent.com/d/1zgvvhT9oVzm5x...](https://lh3.googleusercontent.com/d/1zgvvhT9oVzm5xQ06owEG65ZFYCpUtk9S) |
| `soy-wax-scented-sachets-gift-set` | Other-Products | `02-PRODUCT-IMAGES\Other-Products\soy-wax-scented-sachets-gift-set_6.jpg` | `12cyqnZSl5t1xUnL5xuXLJLbY7Jq4KLdd` | [https://lh3.googleusercontent.com/d/12cyqnZSl5t1xU...](https://lh3.googleusercontent.com/d/12cyqnZSl5t1xUnL5xuXLJLbY7Jq4KLdd) |
| `soy-wax-scented-sachets-gift-set` | Other-Products | `02-PRODUCT-IMAGES\Other-Products\soy-wax-scented-sachets-gift-set_7.jpg` | `12DrKO3QPJhS4fubF8aHm0WIuer0HxGV1` | [https://lh3.googleusercontent.com/d/12DrKO3QPJhS4f...](https://lh3.googleusercontent.com/d/12DrKO3QPJhS4fubF8aHm0WIuer0HxGV1) |
| `tree-candle` | Wax-Sculptures | `02-PRODUCT-IMAGES\Wax-Sculptures\tree-candle_1.jpg` | `1fGd6wpkrHxSA00H4VJMV8sMGxT_msLLe` | [https://lh3.googleusercontent.com/d/1fGd6wpkrHxSA0...](https://lh3.googleusercontent.com/d/1fGd6wpkrHxSA00H4VJMV8sMGxT_msLLe) |
| `ceramic-jar-flower-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-jar-flower-candle_1.jpg` | `1XqKjZmgor_fmifNMRMSKKSs0LEdHbBRK` | [https://lh3.googleusercontent.com/d/1XqKjZmgor_fmi...](https://lh3.googleusercontent.com/d/1XqKjZmgor_fmifNMRMSKKSs0LEdHbBRK) |
| `ceramic-jar-flower-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-jar-flower-candle_2.jpg` | `1aKB53VqFJMsjERekAblwh_v7HtjrMQtg` | [https://lh3.googleusercontent.com/d/1aKB53VqFJMsjE...](https://lh3.googleusercontent.com/d/1aKB53VqFJMsjERekAblwh_v7HtjrMQtg) |
| `ceramic-jar-flower-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-jar-flower-candle_3.jpg` | `1Z9_58dO0n88jR-VTOVztufEwcBd9l89v` | [https://lh3.googleusercontent.com/d/1Z9_58dO0n88jR...](https://lh3.googleusercontent.com/d/1Z9_58dO0n88jR-VTOVztufEwcBd9l89v) |
| `ceramic-jar-flower-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-jar-flower-candle_4.jpg` | `14mSRULpUmDTHjaSAVfYMAUGUUmEMCR4u` | [https://lh3.googleusercontent.com/d/14mSRULpUmDTHj...](https://lh3.googleusercontent.com/d/14mSRULpUmDTHjaSAVfYMAUGUUmEMCR4u) |
| `ceramic-jar-flower-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-jar-flower-candle_5.jpg` | `18TZtVdu158QjSCgu-tpTsWkZze-6yjQm` | [https://lh3.googleusercontent.com/d/18TZtVdu158QjS...](https://lh3.googleusercontent.com/d/18TZtVdu158QjSCgu-tpTsWkZze-6yjQm) |
| `ceramic-jar-flower-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-jar-flower-candle_6.jpg` | `1wR9ukFORKJqOAPBAI7wseERj2mWHyIAG` | [https://lh3.googleusercontent.com/d/1wR9ukFORKJqOA...](https://lh3.googleusercontent.com/d/1wR9ukFORKJqOAPBAI7wseERj2mWHyIAG) |
| `ceramic-jar-flower-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-jar-flower-candle_7.jpg` | `1VzbnSiczrj7Mq7zBGX6FALHi72v5p9uv` | [https://lh3.googleusercontent.com/d/1VzbnSiczrj7Mq...](https://lh3.googleusercontent.com/d/1VzbnSiczrj7Mq7zBGX6FALHi72v5p9uv) |
| `ceramic-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-candle_1.jpg` | `1LN8_OilHedL-TWg0Y11kfGoPuq69WpNh` | [https://lh3.googleusercontent.com/d/1LN8_OilHedL-T...](https://lh3.googleusercontent.com/d/1LN8_OilHedL-TWg0Y11kfGoPuq69WpNh) |
| `ceramic-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-candle_2.jpg` | `10pjaVk0YcoIYOAZ-xKwSBzb4tJ_pVkiB` | [https://lh3.googleusercontent.com/d/10pjaVk0YcoIYO...](https://lh3.googleusercontent.com/d/10pjaVk0YcoIYOAZ-xKwSBzb4tJ_pVkiB) |
| `ceramic-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-candle_3.jpg` | `1LxAIbU-ZAMws34zqLgSoeaEfUI0kOa90` | [https://lh3.googleusercontent.com/d/1LxAIbU-ZAMws3...](https://lh3.googleusercontent.com/d/1LxAIbU-ZAMws34zqLgSoeaEfUI0kOa90) |
| `ceramic-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-candle_4.jpg` | `1z9eY4zf9BmuVtWnafa_qJjKcvKRmIfcW` | [https://lh3.googleusercontent.com/d/1z9eY4zf9BmuVt...](https://lh3.googleusercontent.com/d/1z9eY4zf9BmuVtWnafa_qJjKcvKRmIfcW) |
| `ceramic-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\ceramic-candle_5.jpg` | `1mnhhgKjevP_IjLN8KCGsJVfELrTCjAfv` | [https://lh3.googleusercontent.com/d/1mnhhgKjevP_Ij...](https://lh3.googleusercontent.com/d/1mnhhgKjevP_IjLN8KCGsJVfELrTCjAfv) |
| `baby-shower-tray-candle` | Ceramic-Candles | `02-PRODUCT-IMAGES\Ceramic-Candles\baby-shower-tray-candle_1.jpg` | `1CgKURE_NdbFGzrHl-TvwL4WGn5MJT26d` | [https://lh3.googleusercontent.com/d/1CgKURE_NdbFGz...](https://lh3.googleusercontent.com/d/1CgKURE_NdbFGzrHl-TvwL4WGn5MJT26d) |
| `teddy-jar-with-hearts` | Jar-Candles | `02-PRODUCT-IMAGES\Jar-Candles\teddy-jar-with-hearts_1.jpg` | `11lU5qJx3KtGoFvmvIeHsiFZUd5Xet_0J` | [https://lh3.googleusercontent.com/d/11lU5qJx3KtGoF...](https://lh3.googleusercontent.com/d/11lU5qJx3KtGoFvmvIeHsiFZUd5Xet_0J) |
| `love-jar` | Jar-Candles | `02-PRODUCT-IMAGES\Jar-Candles\love-jar_1.jpg` | `1zM85clOq_KlLptaRyvBr5HXiEu110aej` | [https://lh3.googleusercontent.com/d/1zM85clOq_KlLp...](https://lh3.googleusercontent.com/d/1zM85clOq_KlLptaRyvBr5HXiEu110aej) |
| `glass-candle` | Jar-Candles | `02-PRODUCT-IMAGES\Jar-Candles\glass-candle_1.jpg` | `1pb6BwXykzRPyjS-J_ZHD5BiQ50YILoIX` | [https://lh3.googleusercontent.com/d/1pb6BwXykzRPyj...](https://lh3.googleusercontent.com/d/1pb6BwXykzRPyjS-J_ZHD5BiQ50YILoIX) |
| `glass-candle` | Jar-Candles | `02-PRODUCT-IMAGES\Jar-Candles\glass-candle_2.jpg` | `1OSd788sCDEMO-227yWPQ2rKwP_pZBdJ_` | [https://lh3.googleusercontent.com/d/1OSd788sCDEMO-...](https://lh3.googleusercontent.com/d/1OSd788sCDEMO-227yWPQ2rKwP_pZBdJ_) |
| `secret-msg-candle` | Jar-Candles | `02-PRODUCT-IMAGES\Jar-Candles\secret-msg-candle_1.jpg` | `11P3b2ofKXxIpcBOKpmMrWxWtrYd7bn4D` | [https://lh3.googleusercontent.com/d/11P3b2ofKXxIpc...](https://lh3.googleusercontent.com/d/11P3b2ofKXxIpcBOKpmMrWxWtrYd7bn4D) |
| `secret-msg-candle` | Jar-Candles | `02-PRODUCT-IMAGES\Jar-Candles\secret-msg-candle_2.jpg` | `1VoJOTWXwVxRdgZZhXx21zqfe919wZV3q` | [https://lh3.googleusercontent.com/d/1VoJOTWXwVxRdg...](https://lh3.googleusercontent.com/d/1VoJOTWXwVxRdgZZhXx21zqfe919wZV3q) |
| `secret-msg-candle` | Jar-Candles | `02-PRODUCT-IMAGES\Jar-Candles\secret-msg-candle_3.jpg` | `1AMbhQazCa5LPcChT241s-Qm7f8vzCjlG` | [https://lh3.googleusercontent.com/d/1AMbhQazCa5LPc...](https://lh3.googleusercontent.com/d/1AMbhQazCa5LPcChT241s-Qm7f8vzCjlG) |
| `ceramic-bouquet-2` | Bouquets | `02-PRODUCT-IMAGES\Bouquets\ceramic-bouquet-2_1.jpg` | `1aBPDUoY1mzadzeh7Fc8iPUJNtaz6g7ia` | [https://lh3.googleusercontent.com/d/1aBPDUoY1mzadz...](https://lh3.googleusercontent.com/d/1aBPDUoY1mzadzeh7Fc8iPUJNtaz6g7ia) |
| `ceramic-bouquet-2` | Bouquets | `02-PRODUCT-IMAGES\Bouquets\ceramic-bouquet-2_2.jpg` | `1K4sYUke8BqkPdWcza5O9ZArt2O927roe` | [https://lh3.googleusercontent.com/d/1K4sYUke8BqkPd...](https://lh3.googleusercontent.com/d/1K4sYUke8BqkPdWcza5O9ZArt2O927roe) |
| `ceramic-bouquet-2` | Bouquets | `02-PRODUCT-IMAGES\Bouquets\ceramic-bouquet-2_3.jpg` | `1-lWP9bAOAh-1qGZXgEWP9wx4rsG16ZPL` | [https://lh3.googleusercontent.com/d/1-lWP9bAOAh-1q...](https://lh3.googleusercontent.com/d/1-lWP9bAOAh-1qGZXgEWP9wx4rsG16ZPL) |
| `jar-bouquet` | Bouquets | `02-PRODUCT-IMAGES\Bouquets\jar-bouquet_1.jpg` | `1vY0Nfca5op5ex6QeEvUOrV13A4ItsKNv` | [https://lh3.googleusercontent.com/d/1vY0Nfca5op5ex...](https://lh3.googleusercontent.com/d/1vY0Nfca5op5ex6QeEvUOrV13A4ItsKNv) |
| `jar-bouquet` | Bouquets | `02-PRODUCT-IMAGES\Bouquets\jar-bouquet_2.jpg` | `1LAJu2bv7E7cGy7EHuxApZlP5Mu4Dtvz3` | [https://lh3.googleusercontent.com/d/1LAJu2bv7E7cGy...](https://lh3.googleusercontent.com/d/1LAJu2bv7E7cGy7EHuxApZlP5Mu4Dtvz3) |
| `jar-bouquet` | Bouquets | `02-PRODUCT-IMAGES\Bouquets\jar-bouquet_3.jpg` | `1r4RuFug4DWaRax4W5W8E8rnDOnkVK3jw` | [https://lh3.googleusercontent.com/d/1r4RuFug4DWaRa...](https://lh3.googleusercontent.com/d/1r4RuFug4DWaRax4W5W8E8rnDOnkVK3jw) |
| `ceramic-candle-2` | Bouquets | `02-PRODUCT-IMAGES\Bouquets\ceramic-candle-2_1.jpg` | `1CfB2wBdlNaRhal-UXPK5TebwBVwKY3pd` | [https://lh3.googleusercontent.com/d/1CfB2wBdlNaRha...](https://lh3.googleusercontent.com/d/1CfB2wBdlNaRhal-UXPK5TebwBVwKY3pd) |
| `ceramic-candle-2` | Bouquets | `02-PRODUCT-IMAGES\Bouquets\ceramic-candle-2_2.jpg` | `19N8wKJ20F7gY-ziLIBmxM_iHmaASAeSG` | [https://lh3.googleusercontent.com/d/19N8wKJ20F7gY-...](https://lh3.googleusercontent.com/d/19N8wKJ20F7gY-ziLIBmxM_iHmaASAeSG) |
| `jar-bouquet-black` | Bouquets | `02-PRODUCT-IMAGES\Bouquets\jar-bouquet-black_1.jpg` | `1gPbyUaspdJRz1ibFvFzn8LX1ElJ-lQy_` | [https://lh3.googleusercontent.com/d/1gPbyUaspdJRz1...](https://lh3.googleusercontent.com/d/1gPbyUaspdJRz1ibFvFzn8LX1ElJ-lQy_) |
| `ceramic-bubble-tray-and-pot-bouquet` | Bouquets | `02-PRODUCT-IMAGES\Bouquets\ceramic-bubble-tray-and-pot-bouquet_1.jpg` | `1uAQr14MaL4p4GQzWWcgRf3WdHoyE2dnE` | [https://lh3.googleusercontent.com/d/1uAQr14MaL4p4G...](https://lh3.googleusercontent.com/d/1uAQr14MaL4p4GQzWWcgRf3WdHoyE2dnE) |
| `ceramic-bubble-tray-and-pot-bouquet` | Bouquets | `02-PRODUCT-IMAGES\Bouquets\ceramic-bubble-tray-and-pot-bouquet_2.jpg` | `1x-WxlLoxMLVMpYsRw3j3Rx5x0Vt7oYVL` | [https://lh3.googleusercontent.com/d/1x-WxlLoxMLVMp...](https://lh3.googleusercontent.com/d/1x-WxlLoxMLVMpYsRw3j3Rx5x0Vt7oYVL) |
| `hammer-urli` | Urli-Candles | `02-PRODUCT-IMAGES\Urli-Candles\hammer-urli_1.jpg` | `1X1zMuSYaKH7kPDFliXsGjGx95HP7Zxyt` | [https://lh3.googleusercontent.com/d/1X1zMuSYaKH7kP...](https://lh3.googleusercontent.com/d/1X1zMuSYaKH7kPDFliXsGjGx95HP7Zxyt) |
| `hammer-urli` | Urli-Candles | `02-PRODUCT-IMAGES\Urli-Candles\hammer-urli_2.jpg` | `1aa5ifugw-mnESggl_IwhrlzfNajuA5mS` | [https://lh3.googleusercontent.com/d/1aa5ifugw-mnES...](https://lh3.googleusercontent.com/d/1aa5ifugw-mnESggl_IwhrlzfNajuA5mS) |
| `hammer-urli` | Urli-Candles | `02-PRODUCT-IMAGES\Urli-Candles\hammer-urli_3.jpg` | `12KItA6ahC7A3fTgBftw360jLEo5WrAta` | [https://lh3.googleusercontent.com/d/12KItA6ahC7A3f...](https://lh3.googleusercontent.com/d/12KItA6ahC7A3fTgBftw360jLEo5WrAta) |

---

## 4. Replacement Instructions for Brand Owner (Flaura)

1. **Direct Google Drive Access:** The brand owner should grant link-sharing access ("Anyone with the link can view") to the Google Drive folder containing these assets.
2. **Alternative Asset Delivery:** Alternatively, the original JPEG/PNG master files can be uploaded directly via the future dynamic Admin Panel once Phase 3 development begins.
