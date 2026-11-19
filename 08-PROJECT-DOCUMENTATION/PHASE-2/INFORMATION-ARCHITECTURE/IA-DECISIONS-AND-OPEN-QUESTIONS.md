# Flaura Scented Candles — Information Architecture Decisions & Open Inconsistencies Log

**Project:** Flaura Scented Candles E-commerce Transformation  
**Phase:** Phase 2 — Milestone 2 (Information Architecture, Sitemap & Customer Journey)  
**Role:** Senior E-commerce Product Architect & UX Strategist, Tushar Labs  
**Date:** November 2026 (Updated & Fully Reconciled Technical Pass)  
**Document Reference:** `08-PROJECT-DOCUMENTATION/PHASE-2/INFORMATION-ARCHITECTURE/IA-DECISIONS-AND-OPEN-QUESTIONS.md`  

---

## 1. Executive Summary & Purpose

This document formally reconciles all data structures, terminology, and operational assumptions across the Phase 2 Information Architecture. 

In strict adherence to the technical consistency guidelines:
1. **Four Precise Evidential Labels** are enforced across all documentation:
   - `EXISTING WEBSITE CLAIM`: Text or claims present in legacy website source copy.
   - `CLIENT VERIFIED`: Factually confirmed by the brand owner or supported by verifiable documentation.
   - `PROPOSED`: Suggested architectural or UX feature for client evaluation.
   - `CLIENT APPROVAL REQUIRED`: Unresolved operational/business decision requiring owner sign-off.
2. **Release 1 Checkout Operational Reality:** Release 1 operates strictly under `WHATSAPP_ONLY` checkout mode. The `HYBRID` checkout architecture is preserved as a future-ready, disabled configuration option that will **never expose non-functional online payment buttons** to storefront shoppers until a gateway is integrated, tested, and client-approved.
3. **Discrete Order, Payment & Fulfillment States:** State tracking is partitioned into completely independent state machines with defined lifecycle transitions.
4. **Hardened Security Architecture:** Clear distinction between standard authenticated admin roles and privileged backend `service_role` operations.
5. **WhatsApp Event Integrity:** Explicit separation between outbound click telemetry, recorded inquiries, and confirmed orders.

---

## 2. Business Claim & Specification Evidential Audit

To avoid presenting unverified marketing copy as laboratory-tested or legally binding product facts, every claim is formally classified:

| Business Claim / Assertion | Current Source Copy Context | Strict Evidential Classification | Technical & Storefront Treatment |
| :--- | :--- | :---: | :--- |
| **"100% Natural Soy Wax"** | Stated on homepage meta, hero, and about sections. | `EXISTING WEBSITE CLAIM` | Displayed as brand marketing copy; **never** cited as independently laboratory-tested chemical composition until certified. |
| **"Small-Batch Hand Poured"** | Stated across about page (*"One pot of wax..."*). | `EXISTING WEBSITE CLAIM` | Reflected in lead-time notices; exact batch sizes remain unverified. |
| **Lead-Free Cotton Wick** | Stated in material comparison section. | `EXISTING WEBSITE CLAIM` | Displayed as brand marketing claim; client confirmation pending. |
| **Dispatch in 2-4 business days** | Stated in FAQ section. | `CLIENT APPROVAL REQUIRED` | Must be formally approved by Priya Chugh before publishing SLA. |
| **Delivery in 4-7 business days** | Stated in FAQ section. | `CLIENT APPROVAL REQUIRED` | Subject to domestic courier contracts (Delhivery/Shiprocket). |
| **Free Delivery on Orders > ₹999**| Marketing concept in Phase 2 drafts. | `PROPOSED` | Must not be displayed on storefront until approved by owner. |
| **Flat Domestic Shipping Rate** | Missing in legacy copy (handled via chat). | `CLIENT APPROVAL REQUIRED` | Client must specify exact rate (e.g. ₹70, ₹79, ₹99) for Release 1. |
| **24-Hour Breakage Guarantee** | Informal chat policy described in FAQ. | `CLIENT APPROVAL REQUIRED` | Formal replacement protocol requires client sign-off. |
| **Product Net Wax Weight (grams)**| Missing for 85 of 86 products in catalog. | `CLIENT APPROVAL REQUIRED` | **Strictly null/empty in DB.** Hidden from UI until client inputs data. |
| **Product Dimensions (cm)** | Populated for 59 items; missing for 27. | `EXISTING WEBSITE CLAIM` | Renders verified values; missing items remain null/hidden. |
| **12 Checkout Fragrances** | Dropdown options in legacy checkout. | `EXISTING WEBSITE CLAIM` | Retained as universal checkout choices; note pyramids are `PROPOSED`. |
| **4 Live Unpriced Items** | Blank prices in Supabase database. | `CLIENT APPROVAL REQUIRED` | Three explicit client options provided; no price invented. |
| **16 Historical Seed Items** | Quarantined from initial seed code. | `CLIENT APPROVAL REQUIRED` | Kept unpublished until client decides on release or archival. |

---

## 3. Operational Checkout Reality: Release 1 vs Future Phasing

### 3.1. Release 1 Baseline: `WHATSAPP_ONLY` (Operational)
- **Storefront Reality:** Storefront product detail pages and cart review drawers will render **exclusively the confirmed WhatsApp checkout action**:
  `[💬 Order on WhatsApp]`
- **Zero Broken UI Promise:** The storefront **will not display** a disabled, non-functional, or mocked "Pay Online" button in Release 1. 
- **Operational Channel:** Every purchase is initiated via a structured WhatsApp Business chat with Priya Chugh (`+91 99992 17589`), verified manually against ICICI bank UPI credits (`priyachugh27@okicici`), and fulfilled manually.

### 3.2. Future Phasing: `HYBRID` Checkout (Configuration Ready)
- The architecture preserves the data schema and admin configuration toggle for `HYBRID` mode.
- **Activation Gate:** The online payment gateway flow (`/checkout`, Razorpay/PhonePe modal, automated order confirmation) will remain completely disabled at the system level until:
  1. The client establishes a merchant gateway account.
  2. Server-side webhook endpoints are implemented and cryptographically tested.
  3. The brand owner explicitly toggles `Storefront Checkout Mode` to `HYBRID` in the Admin Panel.

---

## 4. WhatsApp Event & Telemetry Integrity

To prevent inaccurate sales attribution and false funnel conversion metrics, the system strictly distinguishes three distinct lifecycle events:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                          WHATSAPP TELEMETRY & DATA BOUNDARIES                          │
├───────────────────────────────┬───────────────────────────────┬────────────────────────┤
│ 1. WHATSAPP_CLICKED           │ 2. INQUIRY_RECEIVED           │ 3. ORDER_CREATED       │
├───────────────────────────────┼───────────────────────────────┼────────────────────────┤
│ • Origin: Client browser.     │ • Origin: WhatsApp app chat.  │ • Origin: Admin Panel. │
│ • Event: User clicks          │ • Event: Customer actually    │ • Event: Owner inputs  │
│   "Order on WhatsApp" button. │   sends message to Priya.     │   confirmed order.     │
│ • Classification: Outbound    │ • Logged: Manually logged in  │ • Initial State:       │
│   intent telemetry ONLY.      │   Admin as a Lead.            │   Payment: UNPAID      │
│ • Never represents a chat or  │ • Captures: Customer phone    │   Fulfillment:         │
│   inquiry received.           │   number, requested candle.   │   UNFULFILLED          │
└───────────────────────────────┴───────────────────────────────┴────────────────────────┘
```

---

## 5. Independent Order, Payment & Fulfillment State Machines

Payment and fulfillment must never be collapsed into a single hybrid status field. They represent independent operational domains with strictly enforced state transitions:

### 5.1. Payment State Machine (`payment_status`)
- **Allowed States:** `UNPAID`, `PAID`, `FAILED`, `REFUNDED`.
- **Transitions & Authorizations:**
  - `UNPAID` -> `PAID`: 
    - *Manual WhatsApp Order:* Performed strictly by **Admin User** after physical verification of ICICI bank statement credit.
    - *Automated Gateway Order (Phase 2):* Performed strictly by **Server-side Webhook** after verifying HMAC-SHA256 signature from Razorpay/PhonePe.
  - `UNPAID` -> `FAILED`: Automatically set if customer cancels or gateway times out.
  - `PAID` -> `REFUNDED`: Performed strictly by **Super Admin** upon issuing bank/UPI reversal for transit breakage.

### 5.2. Fulfillment State Machine (`fulfillment_status`)
- **Allowed States:** `UNFULFILLED`, `IN_PROGRESS`, `DISPATCHED`, `DELIVERED`, `CANCELLED`.
- **Transitions & Authorizations:**
  - `UNFULFILLED` -> `IN_PROGRESS`: Performed by **Studio Staff / Admin** when small-batch wax pouring begins.
  - `IN_PROGRESS` -> `DISPATCHED`: Performed by **Studio Staff / Admin** when parcel is packaged in bubble wrap and handed to courier; requires recording Courier Name and Tracking Number.
  - `DISPATCHED` -> `DELIVERED`: Performed by **Admin** or automated courier webhook upon delivery confirmation.
  - Any state prior to `DISPATCHED` -> `CANCELLED`: Performed by **Admin** upon customer cancellation before parcel dispatch.

---

## 6. Hardened Supabase & Backend Security Architecture

To correct previous architectural descriptions regarding backend security:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        SUPABASE SECURITY & ROLE ARCHITECTURE                           │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ 1. Privileged 'service_role' Secret Isolation:                                         │
│    • 'service_role' completely BYPASSES Row Level Security (RLS).                      │
│    • It is an internal master key, NOT an ordinary admin login mechanism.              │
│    • STRICT RULE: It must NEVER be injected into browser bundles or client-side code.  │
│    • Used exclusively in trusted, isolated server-side processes (webhooks, cron).     │
│                                                                                        │
│ 2. Standard Admin Identity & Authorization:                                            │
│    • Human store managers log in via Supabase Auth (email + password / OTP).           │
│    • Assigned verified roles ('super_admin', 'fulfillment') stored in secure table.     │
│    • Client browsers hold ONLY the publishable anonymous token + user session JWT.     │
│                                                                                        │
│ 3. Restrictive Row Level Security (RLS) on PostgreSQL:                                 │
│    • Public Anonymous Role ('anon'): Can ONLY SELECT from 'products' and 'categories'  │
│      where status = 'LIVE_ACTIVE'. Zero write access to any table.                     │
│    • Authenticated Role ('authenticated'): Permissions enforced via custom claims or   │
│      join against 'admin_users' table. Non-admin users cannot mutate catalogue/orders. │
│                                                                                        │
│ 4. Immutable Administrative Audit Logging:                                             │
│    • Every catalogue price change, inventory toggle, and order status update triggers   │
│      a PostgreSQL audit trigger logging: timestamp, user_id, action, old_data, new_data│
└────────────────────────────────────────────────────────────────────────────────────────┘
```
