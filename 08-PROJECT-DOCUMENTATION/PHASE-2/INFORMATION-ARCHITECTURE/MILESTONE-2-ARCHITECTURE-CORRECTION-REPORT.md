# Flaura Scented Candles — Milestone 2 Architecture Correction Report

**Project:** Flaura Scented Candles E-commerce Transformation  
**Phase:** Phase 2 — Milestone 2 (Architecture Correction & Audit Gate)  
**Role:** Senior E-commerce Product Architect & Quality Assurance Strategist, Tushar Labs  
**Date:** November 2026  
**Document Reference:** `08-PROJECT-DOCUMENTATION/PHASE-2/INFORMATION-ARCHITECTURE/MILESTONE-2-ARCHITECTURE-CORRECTION-REPORT.md`  

---

## 1. Executive Summary & Purpose

This document provides a comprehensive review and formal correction pass of all seven architecture deliverables produced in Milestone 2. 

In strict adherence to the project guidelines:
1. Every business and operational claim across all documents has been audited and classified with evidential certainty (`CONFIRMED`, `PROPOSED`, or `CLIENT APPROVAL REQUIRED`).
2. Speculative operational capabilities (e.g. tracking WhatsApp click-out analytics, instant payment automation, complex multi-warehouse stock reservation) have been removed or downgraded to phased future proposals.
3. The scope for the initial Minimum Viable Product (MVP / Release 1) has been pruned to realistic, confirmed operational needs.
4. The client-side reality of URL hash fragments (`#`) has been corrected to prevent architectural failures during legacy site migration.
5. Strict approval gates have been erected before any wireframe or implementation work can proceed.

---

## 2. Comprehensive Correction Audit Across Milestone 2 Deliverables

### Correction 1: Business Claims, Policies & Specifications Audited
- **Original Issue:** Previous architecture documents treated site copy (e.g. 100% natural soy wax, 2-4 day dispatch, 4-7 day delivery, 24-hour breakage replacement, free shipping over ₹999) as established contractual facts.
- **Audited Correction:** 
  - All claims have been audited and categorized:
    - **`CONFIRMED (Source Copy Baseline)`:** The existing website copy explicitly states: *"Handcrafted 100% natural soy wax"*, *"Poured in small batches in India"*, and *"Bubble wrap and sturdy box packaging"*.
    - **`PROPOSED (Industry Standard UX)`:** Free delivery threshold at ₹999, interactive Scent Pyramids, and PIN code delivery calculators are *proposals* to boost average order value.
    - **`CLIENT APPROVAL REQUIRED`:** The exact domestic shipping fee (e.g. ₹70 vs ₹99), guaranteed dispatch service level agreement (24 vs 72 hours), transit courier partner, and formal 24-hour damage replacement protocol require formal client sign-off before publishing to storefront policy pages.

---

### Correction 2: Resolution Strategy for the 4 Unpriced Live Products
- **Original Issue:** Four products currently visible on the live storefront (`Lotus Candle`, `Ceramic Stripped jar candle`, `Mandala Candles`, `Wooden Bowl Candle`) have empty price attributes in the source database. Preliminary drafts suggested automatically showing them with an *"Inquire on WhatsApp"* button.
- **Audited Correction:**
  - Automatically approving an inquiry-only state without owner confirmation introduces pricing inconsistency on the storefront.
  - Three distinct options have been structured for the brand owner in `CLIENT-DECISIONS-REQUIRED.md`:
    - **Option A (Recommended):** Client provides active retail prices (and MRPs) before launch, allowing normal purchase.
    - **Option B (Inquiry-Only):** Explicitly mark these items as *"Price Upon Custom Request"* with a dedicated WhatsApp inquiry trigger, while disabling online cart addition.
    - **Option C (Draft / Quarantine):** Keep these 4 products in `DRAFT` status until commercial details are confirmed.
  - **Status:** **PENDING CLIENT SELECTION.** No price is invented, and no publishing mode is assumed.

---

### Correction 3: Rigorous Separation of WhatsApp Inquiries from Confirmed Orders
- **Original Issue:** Prior drafts casually conflated WhatsApp messages and payment screenshots with confirmed orders.
- **Audited Correction:**
  - A click on a WhatsApp link or the receipt of a customer payment screenshot **never automatically marks an order as confirmed or paid**.
  - A strict, explicit 5-stage lifecycle is defined for all WhatsApp transactions:
    ```
    [1. Inquiry Received] 
           │ (Customer sends pre-filled chat via wa.me)
           ▼
    [2. Owner Review] 
           │ (Owner checks artisanal batch schedule, vessel availability & delivery address)
           ▼
    [3. Manual Order Created in Admin] 
           │ (Status: UNPAID / PENDING_PAYMENT)
           ▼
    [4. Manual Payment Verification] 
           │ (Owner physically verifies ICICI bank credit for Priya Chugh UPI; updates status: PAID)
           ▼
    [5. Fulfillment & Dispatch] 
           │ (Status: POURED -> DISPATCHED -> DELIVERED; tracking shared via chat)
    ```
  - WhatsApp click-outs from the website are strictly classified as **Lead / Inquiries**, completely isolated from transactional order records.

---

### Correction 4: Simplified Inventory Architecture (Availability vs Stock Counts)
- **Original Issue:** Preliminary drafts proposed complex e-commerce stock reservations, cart-hold timers, and real-time inventory decrementing.
- **Audited Correction:**
  - Flaura operates as a small-batch, hand-poured artisanal studio where candles are frequently poured to order rather than picked from massive warehouse pallet racks.
  - Implementing complex stock reservation before understanding the client's actual pouring cycle causes operational paralysis.
  - **Release 1 Inventory Model:**
    - Replaced with a lightweight, robust 3-state availability toggle:
      1. `IN_STOCK` (Ready to ship immediate batch).
      2. `MADE_TO_ORDER` (Default studio state; displays transparent crafting lead time, e.g. *"Hand-poured to order — dispatches in 2-4 days"*).
      3. `OUT_OF_STOCK` (Vessel or mold unavailable; disables ordering).
    - True numerical stock counts and automated reservations are deferred to Phase 3 pending client workflow audit.

---

### Correction 5: Hardened Admin Security & Infrastructure Controls
- **Original Issue:** The legacy website exposed database publishable keys, a client-side passcode hash (`PASS_HASH`), and session flags in public browser memory. Early architecture drafts lacked strict server-side authorization boundaries.
- **Audited Correction:**
  - **Zero Credential Exposure:** All payment gateway secrets (Razorpay Key Secret), webhook signing secrets, and courier API tokens must reside exclusively in server-side environment variables or encrypted database vaults. **Zero secrets in frontend bundles.**
  - **Server-Side Role-Based Access Control (RBAC):** Admin endpoints require authenticated session tokens verified on the server. Frontend UI gates are purely cosmetic; the API strictly rejects unauthenticated or unauthorized mutations.
  - **Database Row Level Security (RLS):** Production PostgreSQL database policies will restrict `INSERT`, `UPDATE`, and `DELETE` on all catalogue and order tables strictly to verified `service_role` or authenticated admin users.
  - **Cryptographic Webhook Verification:** Payment gateway and courier webhooks must validate HMAC-SHA256 signatures before updating any order state.
  - **Immutable System Audit Logging:** All price changes, inventory toggles, and order status updates record timestamp, staff user ID, prior value, and new value.

---

### Correction 6: Ground-Truth Sourcing for Dashboard Metrics
- **Original Issue:** Draft sitemaps included dashboard analytics showing "Pending WhatsApp inquiries" without defining how an off-site WhatsApp chat could be captured.
- **Audited Correction:**
  - Because WhatsApp chats happen outside the website in a third-party encrypted app, the web server **cannot** know if a chat was actually sent, read, or completed unless manually logged.
  - **Data Source Definitions for Dashboard:**
    - **Total Revenue:** Sum of orders marked `PAID` in the Admin Orders database.
    - **Order Volume:** Total records in Admin Orders database.
    - **Average Order Value (AOV):** Calculated as `Total Paid Revenue / Total Paid Orders`.
    - **Website WhatsApp Clicks (Outbound Intent):** Client-side analytics event triggered when a user clicks the *"Order on WhatsApp"* button (strictly labeled as *"Outbound WhatsApp Click Intents"*, NOT completed inquiries or orders).
    - **Manual WhatsApp Orders:** Count of orders manually input into the admin console by the owner.

---

### Correction 7: Technical Realities of Legacy Hash URL Migration
- **Original Issue:** Early routing documents suggested configuring server-side 301 redirects (via Nginx or edge routers) for legacy hash URLs like `/#/shop/ceramic`.
- **Audited Correction:**
  - **Fundamental Web Architecture Principle:** RFC 3986 specifies that URL fragments (everything following `#`) **are never sent by web browsers in HTTP request headers to web servers**.
  - A server-side redirect (e.g. in `.htaccess` or Next.js edge middleware) cannot see or intercept `#/shop/ceramic`.
  - **The Real Migration Solution:**
    - A lightweight client-side JavaScript redirect shim must be deployed on the legacy root page (`index.html`).
    - Upon execution, the script inspects `window.location.hash`, parses the legacy route, and triggers a clean client-side replace:
      ```javascript
      if (window.location.hash) {
        var route = window.location.hash.replace(/^#\/?/, '');
        var target = HASH_MAP[route] || '/shop';
        window.location.replace(target);
      }
      ```
    - Search engines will index the new clean canonical URLs (`/category/ceramic-candles`) as they crawl internal links and sitemaps.

---

### Correction 8: Pruning First-Release (MVP) Admin Scope
- **Original Issue:** Preliminary admin sitemaps overloaded Release 1 with enterprise CRM, multi-tier loyalty coupons, customer account management, and automated courier booking.
- **Audited Correction:**
  - To prevent project delays and bloated complexity, the scope is divided into **Release 1 (MVP Foundation)** and **Release 2 (Automated Scale)**:
    - **Release 1 Scope:** Product Catalogue CRUD, Category & Collection Assigners, Manual Order & Inquiries Tracker, CMS Banners & Policies, Storefront Mode Settings (`WHATSAPP_ONLY` vs `HYBRID`), and Secure Admin Authentication.
    - **Release 2 (Post-Launch) Scope:** Customer Login/Profiles, Automated Gateway Webhooks, Automated Shiprocket Shipping Label Generation, Discount Coupon Engine, and Abandoned Cart Recovery.

---

### Correction 9: Strict Preservation of Phase 1 Reconciled Ground Truth
- **Re-Affirmed Integrity Rules:**
  1. **86 Total Products:** 70 `LIVE_ACTIVE` products and 16 `HISTORICAL_PENDING_APPROVAL` products.
  2. **16 Historical Products Remain Quarantined:** Hidden from storefront navigation, search, and XML sitemaps.
  3. **Strictly 2 Verified Collections:** `Ceramic Collection` (30 products) and `Love Hamper` (4 products). Zero fabricated third collections.
  4. **Zero Attribute Fabrication:** Missing prices (4 live items), net weights (85 items), and dimensions (27 items) remain strictly `null` in the database.
  5. **Authentic Binary Image Guarantee:** Only verified JPEG, AVIF, and WebP images are served. The 65 Google Drive HTML sign-in redirects remain quarantined.

---

## 3. Summary of Document Status

All seven core architecture documents have been reconciled with these 9 foundational corrections. No unverified claim remains presented as an established fact. Milestone 2 is placed in **PENDING CLIENT REVIEW** status.
