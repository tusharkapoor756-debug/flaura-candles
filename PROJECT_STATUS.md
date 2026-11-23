# 🕯️ FLAURA SCENTED CANDLES — PROJECT STATUS & HANDOVER ROADMAP

> **Document Created:** 24 November 2026  
> **Repository:** [https://github.com/tusharkapoor756-debug/flaura-candles.git](https://github.com/tusharkapoor756-debug/flaura-candles.git)  
> **Live Production Store:** [https://flaura-candles.vercel.app](https://flaura-candles.vercel.app)  
> **Admin Sanctuary Console:** [https://flaura-candles.vercel.app/admin](https://flaura-candles.vercel.app/admin)  
> **Tech Stack:** Next.js 16 (App Router + Turbopack), TypeScript, CSS3 Luxury Design System, WebP Sharp Optimization Engine, Supabase / JSON Storage.

---

## 📌 PROJECT OVERVIEW & GOAL
FLAURA is a high-end luxury botanical wax sanctuary brand specializing in hand-poured pure soy wax candles, artisanal sculptural pieces, and bespoke gifting hampers. The project features a complete storefront and an executive studio operations console (`/admin`).

---

## ✅ COMPLETED WORK (ABHI TAK KYA-KYA HO CHUKA HAI)

### 1. 🚀 Extreme Performance & Image Optimization (85% Size Drop)
* **WebP Next-Gen Format:** Converted all raw high-res JPG banner and card assets (`hero_candle_full_scene`, `story_candle_hd`, `gifting_boxes_hd`, and all 4 collection cards) from ~5.0 MB down to **~530 KB total**.
* **Zero Visible Quality Loss:** Razor-sharp luxury aesthetics maintained.
* **Instant Mobile Loading:** Page load latency dropped from 5-7 seconds to near-instantaneous on standard 4G/5G networks.

### 2. 📱 Universal Multi-Device & Mobile Responsiveness
* **Admin Drawer Navigation:** 
  * Replaced desktop sidebar on mobile and folded screens with a gold-accented sliding off-canvas drawer with backdrop blur.
  * Toggled via hamburger button (`☰`) and auto-closes on module switch.
* **Table to Native Cards Replacement:**
  * Replaced horizontal overflow table swipe in both **Catalog & Inventory** and **Orders & Commissions** with luxury touch-friendly native cards.
  * Product visuals, SKU codes, selling prices, original prices, stock tags, and action buttons (`Edit` / `Delete`) are immediately accessible within one-hand thumb reach.
* **Overview Section Mobile Polish:**
  * Cleaned up recent order cards and fixed WhatsApp inquiry message wrapping (`word-break: break-word`) so text never clips on ultra-compact devices (e.g. Samsung Galaxy Z Fold outer screens).
* **Storefront Mobile Dock Isolation:**
  * Ensured public customer bottom dock (`Home`, `Shop`, `Bag`, `Chat`) never displays inside `/admin`.

### 3. 🔍 Smart Admin Search Engine
* Upgraded search engine in `/admin` Catalog to dynamically filter across:
  * **SKU / Item Code** (e.g. `FL-TEA-001`, `FL-SCU`, `FL-CAK`).
  * **Product ID** (`FLAURA-LIVE-*`).
  * **Candle Name / Title** (`Rose`, `Whisky`, `Bubble`, `Cake`, etc.).
  * **Fragrance Notes & Collection** (`Botanical Series`, `Luxury Jars`).
  * **Selling Price** (`99`, `490`, `799`).
  * Added instant reset button (`✕`) for quick clearing.

### 4. 🧾 Inventory-Linked Tax Invoice Generator
* **Searchable Item Dropdown:** Replaced manual typing of item names and prices with a dynamic inventory picker.
* **SKU Search Input:** Allows typing SKU code or name to instantly filter the dropdown.
* **Auto-Filled Data:** Automatically populates exact candle title and real catalog price upon item selection.
* **Custom Overrides:** Allows adjusting quantity or typing bespoke custom gift hampers.
* **Print / PDF Slip:** Generates printable A4 tax invoice slips with GST breakdown for customer parcels.

### 5. 🎨 Brand Assets & Social Integration
* **Authentic Brand Logos:** Committed official `header_brand_logo.png` and `header_brand_logo.webp` with versioned cache-busting (`?v=3`) and image `onError` fallbacks.
* **Favicon & Social Meta:** Verified `favicon.png` and OpenGraph `og-image.jpg` with WhatsApp/Instagram share card previews.
* **Studio Reels Studio:** Video storytelling module supporting both Instagram Reel embeds (0 MB storage footprint) and direct video uploads.
* **Custom Hamper Studio:** Dynamic box selection, capacity limits, and bundle discount threshold controls.

---

## ⏳ PENDING WORK & PRODUCTION ROADMAP (DOBARA SHURU KARNE PAR KYA KARNA HAI)

When resuming work on FLAURA, complete these remaining tasks in this exact order:

### 🔴 High Priority (Launch Blockers)
1. **Fix 4 Products with ₹0 Price in Catalog:**
   * `Wooden Bowl Candle` (SKU: `FL-URL-003`) ➔ Needs correct selling price.
   * `Mandala Candles` (SKU: `FL-JAR-006`) ➔ Needs correct selling price.
   * `Ceramic Stripped jar candle` (SKU: `FL-CER-018`) ➔ Needs correct selling price.
   * `Lotus Candle` (SKU: `FL-CER-019`) ➔ Needs correct selling price.
2. **SEO & Google Search Files:**
   * Create `public/robots.txt` allowing search crawlers.
   * Add dynamic `src/app/sitemap.ts` to index all 70+ candle URLs on Google Search automatically.
3. **Mandatory E-Commerce Legal Policies:**
   * Create `/shipping-policy` (dispatch timelines, delivery partners, charges).
   * Create `/refund-policy` (handmade candle return/replacement criteria).
   * Create `/terms-and-conditions` & `/privacy-policy`.

### 🟡 Medium Priority (Enhancements)
4. **Admin Panel Security Gate (Passcode / Auth):**
   * Protect `/admin` route with a PIN passcode or session check so unauthorized visitors cannot edit products or view invoices.
5. **Direct Online Payment Gateway (Razorpay / Cashfree):**
   * *Current Status:* Customers checkout via WhatsApp Concierge with auto-formatted SKU orders.
   * *Upcoming:* If direct automated online payment is required, integrate Razorpay for UPI, NetBanking, and Card checkout.

---

## 🛠️ KEY PROJECT COMMANDS & DIRECTORIES

* **Run Dev Server Locally:**
  ```bash
  cd next-frontend
  npm run dev
  ```
* **Verify Production Build:**
  ```bash
  cd next-frontend
  npm run build
  ```
* **Deploy Changes:**
  ```bash
  git add .
  git commit -m "your update message"
  git push origin main
  # (Vercel automatically builds and deploys upon pushing to origin/main)
  ```

---
*FLAURA Scented Candles Atelier — Codebase & Production Handover Ready.*
