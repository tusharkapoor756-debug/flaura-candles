# Flaura Scented Candles — Admin Panel Information Architecture & Operational Schema

**Project:** Flaura Scented Candles E-commerce Transformation  
**Phase:** Phase 2 — Milestone 2 (Admin Panel Architecture)  
**Role:** Senior E-commerce Systems Architect & Back-Office Strategist, Tushar Labs  
**Date:** November 2026 (Updated Technical Consistency Pass)  
**Document Reference:** `08-PROJECT-DOCUMENTATION/PHASE-2/INFORMATION-ARCHITECTURE/ADMIN-PANEL-INFORMATION-ARCHITECTURE.md`  

---

## 1. Executive Summary & Phased Scope Strategy

The Flaura Admin Panel must provide the brand owner (Priya Chugh) and studio staff with complete, self-service operational autonomy. The store owner must be able to manage products, adjust availability, create collections, update announcement banners, and inspect incoming orders **without requiring software developer intervention**.

### Scope Division: Release 1 (MVP) vs. Release 2 (Scale)
To guarantee high stability and prevent project bloat, advanced features are cleanly segregated:
- **Release 1 (MVP Scope — Core Foundation):** Product Catalogue CRUD, Category & Collection Assigners, 3-State Inventory Toggles, Order Management with independent Payment and Fulfillment state machines, Outbound WhatsApp telemetry analytics, CMS Editorial Banners, Storefront Mode Settings (`WHATSAPP_ONLY` active, `HYBRID` standby), and Hardened Server-Side Admin Authentication.
- **Release 2 (Future Phased Scope):** Automated Payment Gateway Webhook Reconciliation, Shiprocket API Automated Label Generation, Customer Account Profiles, Multi-Tier Coupons, and Abandoned Cart Recovery.

---

## 2. Hardened Admin Security & Infrastructure Architecture

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                          ADMIN SECURITY ARCHITECTURE                           │
├────────────────────────────────────────────────────────────────────────────────┤
│ 1. Zero Exposure of service_role:                                              │
│    Supabase service_role key BYPASSES Row Level Security (RLS).                │
│    It MUST NEVER be bundled in client JavaScript, Vite bundles, or browser     │
│    code. It resides exclusively on trusted, server-side API runtimes           │
│    (Next.js Server Actions / Node.js backend).                                 │
│ 2. Authenticated Admin Identity via Supabase Auth:                             │
│    Admin users authenticate using verified email/password or OTP credentials.  │
│    Browser clients receive standard user JWTs scoped to the authenticated role.│
│ 3. Strict PostgreSQL Row Level Security (RLS):                                 │
│    Database policies enforce RBAC. Mutations (INSERT, UPDATE, DELETE) on       │
│    catalogue, orders, and settings tables require authenticated admin role.    │
│ 4. Cryptographic Webhook Security (Release 2 Readiness):                       │
│    Payment & shipping callbacks validate HMAC-SHA256 signatures server-side    │
│    before triggering state transitions.                                        │
│ 5. Immutable System Audit Log:                                                 │
│    All administrative mutations record timestamp, authenticated user ID,       │
│    action, and before/after entity diffs.                                      │
└────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Ground-Truth Data Sourcing for Admin Dashboard

To avoid fabricated or misleading metrics, every dashboard KPI is mapped to an authentic data source:

| Dashboard Metric | Data Source & Calculation Method | Operational Meaning | Evidential Label |
| :--- | :--- | :--- | :--- |
| **Total Realized Revenue** | `SUM(order_total)` where `payment_status = 'PAID'` in Orders table. | Realized bank revenue from verified orders. | `CONFIRMED` |
| **Order Volume** | `COUNT(order_id)` in Orders table. | Total orders created (online + manual WhatsApp). | `CONFIRMED` |
| **Average Order Value (AOV)** | `Total Realized Revenue / COUNT(orders WHERE payment_status = 'PAID')` | Realized average transaction size. | `CONFIRMED` |
| **Outbound WhatsApp Clicks** | Client-side tracking event on `"Order on WhatsApp"` button. | **Outbound click intent only.** Does *not* represent received chats or confirmed sales. | `CONFIRMED` (Telemetry) |
| **Inquiries Logged** | Count of manual inquiry records created by owner. | Actual buyer chats reviewed by studio. | `CONFIRMED` |
| **Manual WhatsApp Orders** | Orders manually entered into the admin panel by the brand owner. | Confirmed offline WhatsApp orders. | `CONFIRMED` |

---

## 4. Release 1 Admin Sitemap & Module Breakdown

```mermaid
graph TD
    AdminRoot["/admin (Admin Console Root)"]

    %% RELEASE 1 MODULES
    AdminRoot --> Dash["1. Dashboard & Verified Analytics (/admin)"]
    AdminRoot --> Products["2. Products & Catalogue (/admin/products)"]
    AdminRoot --> Taxonomy["3. Categories & Collections (/admin/taxonomy)"]
    AdminRoot --> Orders["4. Orders & Inquiries (/admin/orders)"]
    AdminRoot --> Inventory["5. Availability Toggles (/admin/inventory)"]
    AdminRoot --> Content["6. CMS & Storefront Content (/admin/content)"]
    AdminRoot --> Settings["7. Global Store Settings (/admin/settings)"]

    %% SUB-MODULE DETAILS
    Products --> ProdList["/admin/products (Product Table & Filters)"]
    Products --> ProdEdit["/admin/products/:id (Create & Edit Form)"]

    Orders --> OrderList["/admin/orders (Order List with Separate Payment/Fulfillment Filters)"]
    Orders --> OrderDetail["/admin/orders/:id (State Transitions & Customer Manifest)"]

    Content --> Banners["/admin/content/banners (Homepage Slider & Announcement)"]
    Content --> Pages["/admin/content/pages (About, FAQs, Policies)"]

    Settings --> StoreSettings["/admin/settings/store (Checkout Mode & UPI ID)"]
    Settings --> PaymentHook["/admin/settings/payments (Standby Gateway Keys - Release 2)"]
    Settings --> ShippingHook["/admin/settings/shipping (Standby Shipping Rules - Release 2)"]
    Settings --> AuditLogs["/admin/settings/audit (Immutable Activity Log)"]
```

---

## 5. Detailed Administrative Module Capabilities (Release 1)

### 5.1. Module 1: Dashboard (`/admin`)
- Displays verified sales metrics calculated strictly from authenticated database tables.
- Surfaces operational alerts: Unpriced live products, out-of-stock items, unfulfilled orders.
- Distinguishes outbound WhatsApp click telemetry from verified manual orders.

### 5.2. Module 2: Products & Catalogue Manager (`/admin/products`)
- Full CRUD operations across all 86 products (70 `LIVE_ACTIVE`, 16 `HISTORICAL_PENDING_APPROVAL`).
- Edit titles, slugs, prices, MRPs, discount tags, and multi-image galleries.
- Enforces strict publishing validation before allowing status = `LIVE_ACTIVE`:
  - Product Name (min 3 chars).
  - Category assigned (one of the 9 validated categories).
  - Price > 0 (or explicitly flagged as inquiry-only if client selects Option B).
  - At least one verified primary image binary path.

### 5.3. Module 3: Taxonomy & Collections (`/admin/taxonomy`)
- Manage the 9 core categories.
- Manage verified collections (*The Ceramic Collection*, *Love Hamper*) and create new seasonal curations without developer assistance.
- Multi-product bulk assignment.

### 5.4. Module 4: Order & Inquiry Management (`/admin/orders`)
- **Independent State Machine Enforcement:**
  - **`payment_status`**: `UNPAID`, `PAID`, `FAILED`, `REFUNDED`.
  - **`fulfillment_status`**: `UNFULFILLED`, `IN_PROGRESS`, `DISPATCHED`, `DELIVERED`, `CANCELLED`.
- **Manual Order Creation Workflow:**
  - Owner creates order from customer WhatsApp message.
  - Initial state: `payment_status = UNPAID`, `fulfillment_status = UNFULFILLED`.
  - **Strict Payment Verification Rule:** A manual order must **never** transition to `PAID` until the store owner verifies actual credit in the ICICI bank account (`priyachugh27@okicici`). Screenshots alone are not considered verification.
  - Fulfillment transitions: `UNFULFILLED` → `IN_PROGRESS` (wax poured/cured) → `DISPATCHED` (tracking generated) → `DELIVERED`.
- Displays customer personalization text notes and delivery details.

### 5.5. Module 5: Simplified Inventory Toggles (`/admin/inventory`)
- Replaces complex real-time stock reservation with a robust 3-state studio toggle:
  1. `IN_STOCK`: Ready-to-ship batch.
  2. `MADE_TO_ORDER`: Default state (displays crafting lead time, e.g. 2-4 business days).
  3. `OUT_OF_STOCK`: Disables checkout / displays inquiry notice.

### 5.6. Module 6: CMS & Editorial Content (`/admin/content`)
- **Top Announcement Bar:** Edit live marquee text; toggle visibility (`ON` / `OFF`).
- **Homepage Hero Slider:** Add, edit, reorder slides; upload mobile and desktop banners.
- **Policies & FAQs:** Update shipping policies, breakage guarantees, and candle care instructions.

### 5.7. Module 7: Global Store Settings & Standby Integration Hooks (`/admin/settings`)
- **Master Storefront Mode:**
  - Default Active Mode: `WHATSAPP_ONLY` (Release 1 MVP).
  - Standby Configurable Modes: `HYBRID` or `PAYMENT_GATEWAY_ONLY` (Release 2).
- **UPI Details:** Manage ICICI UPI ID (`priyachugh27@okicici`) and studio phone number.
- **Standby Payment Gateway Form (Release 2):** Inputs for Razorpay / PhonePe Key ID & Secret (stored encrypted server-side; ready for activation when client merchant account is approved).
- **Standby Shipping Form (Release 2):** Inputs for Flat Shipping Rate, Free Delivery Minimum, and Shiprocket API credentials.
- **Immutable Audit Log:** Records all administrative updates with user ID, timestamp, and field diffs.
