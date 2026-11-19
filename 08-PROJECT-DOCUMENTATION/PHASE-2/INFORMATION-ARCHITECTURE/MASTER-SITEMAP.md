# Flaura Scented Candles — Master Website Sitemap & Page Hierarchy

**Project:** Flaura Scented Candles E-commerce Transformation  
**Phase:** Phase 2 — Milestone 2 (Information Architecture)  
**Role:** Senior E-commerce Product Architect & UX Strategist, Tushar Labs  
**Date:** November 2026 (Updated Technical Consistency Pass)  
**Document Reference:** `08-PROJECT-DOCUMENTATION/PHASE-2/INFORMATION-ARCHITECTURE/MASTER-SITEMAP.md`  

---

## 1. Executive Summary & Sitemap Organization

The Flaura Master Sitemap defines the structural blueprint of the e-commerce platform. It is strictly organized into four operational tiers:

1. **Storefront (Customer-Facing Marketing & Catalog):** Public discovery, storytelling, and regulatory compliance.
2. **Shopping & Conversion Funnel:** Search, interactive filtering, customization, cart, and the Release 1 WhatsApp ordering funnel (with online checkout maintained as a Release 2 standby extension).
3. **Customer Account (Proposed Release 2 Extension):** Self-service profile, saved addresses, and shipment tracking (hidden during Release 1).
4. **Admin Panel (Back-Office Operations):** Database-driven management of products, inventory, settings, and orders with strict role-based access and decoupled state management.

Every page included has an explicit business and user purpose. No superfluous pages have been added.

---

## 2. Visual Sitemap Architecture (Mermaid Diagram)

```mermaid
graph TD
    Root["/ (Flaura Storefront Root)"]

    %% STOREFRONT
    Root --> Storefront["A. Storefront & Discovery"]
    Storefront --> Home["/ (Homepage)"]
    Storefront --> Shop["/shop (All Candles Catalog)"]
    Storefront --> Categories["/category/:slug (9 Category Pages)"]
    Storefront --> Collections["/collections/:slug (2 Verified Collections)"]
    Storefront --> PDP["/products/:slug (Product Detail Pages)"]
    Storefront --> About["/about (Brand Story & Pillars)"]
    Storefront --> Journal["/journal (Blog & Candle Guides)"]
    Storefront --> JournalPost["/journal/:slug (Article Detail)"]
    Storefront --> Contact["/contact (Contact, Studio & Inquiries)"]
    Storefront --> FAQs["/faqs (Ordering & Care FAQ)"]
    Storefront --> Policies["/policies/:slug (Policies & Terms)"]

    %% SHOPPING EXPERIENCE (RELEASE 1 vs RELEASE 2)
    Root --> ShopExp["B. Shopping & Conversion"]
    ShopExp --> Search["/search (Keyword Search Results)"]
    ShopExp --> Cart["/cart (Full Cart Drawer / View)"]
    ShopExp --> WACheckout["wa.me/... (WhatsApp Order Funnel - ACTIVE RELEASE 1)"]
    ShopExp --> OnlineCheckout["/checkout (Online Payment - RELEASE 2 STANDBY)"]
    OnlineCheckout --> OrderSuccess["/order/confirmation/:id (Order Success)"]
    OnlineCheckout --> OrderTrack["/order/track (Shipment Tracking)"]

    %% CUSTOMER ACCOUNT (RELEASE 2 STANDBY)
    Root --> Account["C. Customer Account (RELEASE 2 STANDBY)"]
    Account --> AccLogin["/account/login (Login & Magic Link)"]
    Account --> AccProfile["/account/profile (Saved Details)"]
    Account --> AccOrders["/account/orders (Past Order History)"]

    %% ADMIN PANEL
    Root --> Admin["D. Admin Panel (Back-Office)"]
    Admin --> AdminDash["/admin (Dashboard & Analytics)"]
    Admin --> AdminProducts["/admin/products (Catalog & Inventory)"]
    Admin --> AdminTaxonomy["/admin/taxonomy (Categories & Collections)"]
    Admin --> AdminOrders["/admin/orders (Order Management: Payment & Fulfillment)"]
    Admin --> AdminContent["/admin/content (Banners & Pages)"]
    Admin --> AdminSettings["/admin/settings (Storefront Mode, Standby Gateway, Standby Shipping)"]
```

---

## 3. Tier A: Storefront Hierarchy & Purpose

| URL Route | Page Title | Core Purpose & Functionality | Evidential / Scope Status |
| :--- | :--- | :--- | :--- |
| `/` | **Home · Flaura Scented Candles** | Brand narrative hook, hero showcase, bestsellers grid, craft process (*Melt, Scent, Pour, Cure*), customer WhatsApp testimonials. | `CONFIRMED` (Release 1) |
| `/shop` | **Shop All Candles · Flaura** | Master product listing page. Displays all 70 active storefront products with category chips, sorting, and multi-facet filtering. | `CONFIRMED` (Release 1) |
| `/category/wax-sculptures` | **Wax Sculptures · Flaura** | Category view for 12 live shaped candles (Rose Bear, Peony, Daisy, Bubble cubes). | `CONFIRMED` (Release 1) |
| `/category/ceramic-candles`| **Ceramic Candles · Flaura** | Category view for 23 live reusable ceramic vessels, trays, and bowl candles. | `CONFIRMED` (Release 1) |
| `/category/jar-candles` | **Jar Candles · Flaura** | Category view for 13 live apothecary jars and ambient room containers. | `CONFIRMED` (Release 1) |
| `/category/bouquets` | **Candle Bouquets · Flaura** | Category view for 11 live botanical flower arrangements in Kraft cones and baskets. | `CONFIRMED` (Release 1) |
| `/category/urli-candles` | **Urli Candles · Flaura** | Category view for 3 live festive seated and floating urlis. | `CONFIRMED` (Release 1) |
| `/category/tea-lights` | **Tea Lights · Flaura** | Category view for 2 live multi-color rainbow tea light packs (set of 10). | `CONFIRMED` (Release 1) |
| `/category/cake-candles` | **Cake Candles · Flaura** | Category view for 3 live decorative celebration candles. | `CONFIRMED` (Release 1) |
| `/category/wax-sachets` | **Wax Sachets · Flaura** | Category view for 2 live wardrobe and drawer aroma fresheners. | `CONFIRMED` (Release 1) |
| `/category/pillar-candles` | **Pillar Candles · Flaura** | Category view for 1 live twisted rope pillar candle. | `CONFIRMED` (Release 1) |
| `/collections/ceramic-collection` | **The Ceramic Collection · Flaura** | Curated collection of 27 live stoneware trays, ribbed pots, and reusable vessels. | `CONFIRMED` (Release 1) |
| `/collections/love-hamper` | **Love Hamper Collection · Flaura** | Curated romantic gift collection of 4 live floral and heart curations. | `CONFIRMED` (Release 1) |
| `/products/:slug` | **[Product Name] · Flaura** | Product Detail Page (PDP). Multi-image gallery, price, dimensions, scent selector, personalization note, and single WhatsApp order button. | `CONFIRMED` (Release 1) |
| `/about` | **Our Story & Mission · Flaura** | Brand origin, 4 core quality checks, and artisan small-batch philosophy. | `CONFIRMED` (Release 1) |
| `/journal` | **The Flaura Journal · Articles & Care**| Educational hub covering candle maintenance, wax science, and gifting ideas. | `CONFIRMED` (Release 1) |
| `/journal/:slug` | **[Article Title] · The Flaura Journal** | Individual educational posts (`candle-care`, `soy-vs-paraffin`, `gifting-guide`). | `CONFIRMED` (Release 1) |
| `/contact` | **Contact & Studio Inquiries · Flaura** | Direct WhatsApp link, studio hours, Instagram handle (`@flaura_co`), email, and bulk inquiry form. | `CONFIRMED` (Release 1) |
| `/faqs` | **Frequently Asked Questions · Flaura** | Comprehensive accordions covering dispatch timelines, transit packaging, soy wax characteristics, and return policies. | `CONFIRMED` (Release 1) |
| `/policies/shipping-and-delivery` | **Shipping & Delivery Policy · Flaura**| Detailed dispatch times (2-4 business days), domestic delivery timelines (4-7 days), and protective packaging standards. | `CLIENT APPROVAL REQUIRED` (Exact timelines) |
| `/policies/returns-and-refunds` | **Returns & Replacement Policy · Flaura**| Transit breakage policy (24-hr unboxing video/photo requirement) and replacement terms. | `CLIENT VERIFIED` (Breakage guarantee) |
| `/policies/privacy-policy` | **Privacy Policy · Flaura** | Customer data handling, cookie disclosures, and communication consent. | `CONFIRMED` (Release 1) |
| `/policies/terms-and-conditions` | **Terms & Conditions · Flaura** | Intellectual property, small-batch handmade variance disclaimers, and dispute jurisdiction. | `CONFIRMED` (Release 1) |

---

## 4. Tier B: Shopping & Conversion Funnel

| URL Route / Interface | Component / Page | Core Functionality & UX Scope | Release Status |
| :--- | :--- | :--- | :--- |
| `/search?q=:query` | **Search Results Page** | Keyword query matching product titles, descriptions, categories, and fragrance tags with zero-result fallback recommendations. | `CONFIRMED` (Release 1) |
| `/cart` (and slide-over drawer) | **Shopping Cart Drawer / View** | Line-item review, quantity adjustments, selected fragrance badge, custom gift note preview, and `[💬 Order on WhatsApp]` button. | `CONFIRMED` (Release 1) |
| `wa.me/919999217589?...` | **WhatsApp Checkout** | Pre-formatted URL trigger delivering structured order details (items, scents, notes, prices, total) directly into the studio WhatsApp chat. Fires `WHATSAPP_CLICKED`. | `CONFIRMED` (Release 1 Baseline) |
| `/checkout` | **Online Checkout** | Single-page checkout collecting delivery address and triggering Razorpay / PhonePe payment gateway modal. | `PROPOSED` (Release 2 Standby) |
| `/order/confirmation/:orderId` | **Order Confirmation Page** | Displays order ID, summarized items, delivery address, estimated arrival window, and WhatsApp support link. | `PROPOSED` (Release 2 Standby) |
| `/order/track` | **Shipment Tracking Lookup** | Input tracking number or phone number to view live carrier status (Shiprocket webhook hook). | `PROPOSED` (Release 2 Standby) |

---

## 5. Tier C: Customer Account Experience (Release 2 Standby)

| URL Route | Page Title | Core Purpose & Functionality | Release Status |
| :--- | :--- | :--- | :--- |
| `/account/login` | **Customer Login · Flaura** | Passwordless OTP or Magic Link authentication via mobile phone number or email. | `PROPOSED` (Release 2 Standby) |
| `/account/profile` | **My Profile & Address Book** | Manage default shipping address, phone number, and recipient gift addresses. | `PROPOSED` (Release 2 Standby) |
| `/account/orders` | **Order History · Flaura** | Chronological record of all past online orders with invoice download and tracking links. | `PROPOSED` (Release 2 Standby) |

---

## 6. Tier D: Admin Panel (Back-Office Operations)

| URL Route | Admin Module | Management Capabilities & Administrative Controls | Release Status |
| :--- | :--- | :--- | :--- |
| `/admin` | **Dashboard & Store Overview** | High-level metrics: total realized revenue, order volume, average order value, top-selling candles, and outbound WhatsApp clicks. | `CONFIRMED` (Release 1) |
| `/admin/products` | **Product Catalogue Manager** | Full CRUD on products: edit titles, slugs, prices, MRPs, discounts; upload multi-image galleries; manage stock availability. | `CONFIRMED` (Release 1) |
| `/admin/taxonomy` | **Categories & Collections** | Create, reorder, and rename categories and seasonal collections; assign products to collections. | `CONFIRMED` (Release 1) |
| `/admin/inventory` | **Inventory & Availability** | Batch inventory updates: toggle `IN_STOCK`, `MADE_TO_ORDER`, `OUT_OF_STOCK`; set crafting lead times (e.g. 2-4 days). | `CONFIRMED` (Release 1) |
| `/admin/orders` | **Order Management System** | Decoupled state management (`payment_status`: `UNPAID`, `PAID`, `FAILED`, `REFUNDED`; `fulfillment_status`: `UNFULFILLED`, `IN_PROGRESS`, `DISPATCHED`, `DELIVERED`, `CANCELLED`). | `CONFIRMED` (Release 1) |
| `/admin/content` | **CMS & Editorial Manager** | Update top announcement bar text and toggle; edit homepage hero slides; edit FAQs, policies, and journal articles. | `CONFIRMED` (Release 1) |
| `/admin/settings/store` | **Storefront Mode Settings** | **Master Checkout Toggle**: `WHATSAPP_ONLY` (Active), `HYBRID`, or `GATEWAY_ONLY`. Set WhatsApp business number and UPI ID. | `CONFIRMED` (Release 1) |
| `/admin/settings/payments` | **Payment Gateway Integration** | Configuration inputs for Razorpay / PhonePe Key ID and Key Secret (stored securely encrypted server-side). | `PROPOSED` (Release 2 Standby) |
| `/admin/settings/shipping` | **Shipping & Courier Rules** | Set flat shipping rate, free shipping threshold, and enter Shiprocket API credentials. | `PROPOSED` (Release 2 Standby) |
| `/admin/settings/users` | **Admin Access & Audit Logs** | Manage staff accounts and inspect immutable system audit logs for price/inventory changes. | `CONFIRMED` (Release 1) |
