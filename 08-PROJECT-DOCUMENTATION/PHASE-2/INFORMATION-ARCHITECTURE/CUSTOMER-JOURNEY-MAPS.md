# Flaura Scented Candles — End-to-End Customer Journey Maps

**Project:** Flaura Scented Candles E-commerce Transformation  
**Phase:** Phase 2 — Milestone 2 (Customer Journey Mapping)  
**Role:** Senior UX Strategist & Conversion Rate Optimization Specialist, Tushar Labs  
**Date:** November 2026 (Updated Technical Consistency Pass)  
**Document Reference:** `08-PROJECT-DOCUMENTATION/PHASE-2/INFORMATION-ARCHITECTURE/CUSTOMER-JOURNEY-MAPS.md`  

---

## 1. Executive Summary & Journey Principles

To architect a frictionless customer experience, user flows must cater to diverse shopper mindsets: from quick repeat buyers to intimate romantic gifters and high-volume wedding coordinators.

### Core Conversion & Architecture Rules:
1. **Strict Release 1 Checkout Reality (`WHATSAPP_ONLY`):** In Release 1 (MVP), the storefront operates strictly on the assisted WhatsApp ordering funnel. To prevent broken user experiences, **no non-functional online payment buttons or dead checkout links are displayed**. The proposed online payment gateway flow is architected as a standby capability (Release 2 / Future Phased Expansion) and disabled in Release 1 until payment gateway credentials and merchant onboarding are client-approved.
2. **WhatsApp Event Integrity:** Client-side web analytics record **only** the outbound click event (`WHATSAPP_CLICKED`). An outbound click does *not* constitute a received conversation or confirmed sale. An inquiry is recorded only when the customer actually messages the studio (`INQUIRY_RECEIVED`), and an order is logged only when terms are agreed (`ORDER_CREATED`).
3. **Decoupled State Machines:** Order management strictly separates **Payment Status** (`UNPAID`, `PAID`, `FAILED`, `REFUNDED`) from **Fulfillment Status** (`UNFULFILLED`, `IN_PROGRESS`, `DISPATCHED`, `DELIVERED`, `CANCELLED`). A manual WhatsApp order cannot transition to `PAID` until the store owner verifies actual bank credit in the ICICI account.
4. **Evidential Claim Labeling:** All marketing and operational claims follow strict evidential labeling (`EXISTING WEBSITE CLAIM`, `CLIENT VERIFIED`, `PROPOSED`, `CLIENT APPROVAL REQUIRED`). Unverified claims are never presented as established facts.

---

## 2. Customer Journey 1: Homepage Discovery to WhatsApp Purchase (Release 1 Baseline)

**Shopper Persona:** General Visitor / Gift Explorer ("Discovers brand via Instagram ad or recommendation")

```mermaid
sequenceDiagram
    autonumber
    actor User as Shopper
    participant Web as Flaura Website
    participant PDP as Product Detail Page
    participant Cart as Cart Drawer
    participant WA as WhatsApp App / Web (wa.me)
    participant Admin as Admin Panel (Owner Priya Chugh)
    participant Bank as ICICI UPI Account

    User->>Web: Lands on Homepage (/)
    Note over Web: Sees Hero Showcase & Value Props<br/>("100% Soy Wax" - EXISTING WEBSITE CLAIM)
    User->>Web: Scrolls to "The ones that leave first" (Bestsellers)
    User->>Web: Clicks on "Rose Bear Candle" (₹99)
    Web->>PDP: Loads /products/rose-bear-candle
    User->>PDP: Views verified multi-image gallery & dimensions (5cm x 3.5cm)
    User->>PDP: Selects Fragrance ("Lavender")
    User->>PDP: Clicks "Add to Cart"
    PDP->>Cart: Opens Slide-Over Cart Drawer
    Note over Cart: Shows item, selected fragrance, subtotal (₹99)
    User->>Cart: Clicks "[💬 Order on WhatsApp]"
    Cart->>Web: Telemetry fires: WHATSAPP_CLICKED (Outbound intent only)
    Cart->>WA: Launches wa.me/919999217589 with pre-filled cart payload
    User->>WA: Hits 'Send' in WhatsApp chat
    Note over Admin: Event: INQUIRY_RECEIVED (Owner Priya reads message)
    Admin->>User: Owner confirms dispatch date, packaging, and sends ICICI UPI details
    Admin->>Admin: Creates order in Admin: payment=UNPAID, fulfillment=UNFULFILLED (ORDER_CREATED)
    User->>Bank: Customer sends ₹99 via UPI to priyachugh27@okicici
    User->>WA: Customer shares transaction screenshot & UTR number
    Admin->>Bank: Owner checks ICICI bank app to verify actual credit
    Admin->>Admin: Owner updates order: payment_status = PAID (verified)
    Admin->>Admin: Owner updates order: fulfillment_status = IN_PROGRESS (Studio pouring)
    Admin->>Admin: Owner updates order: fulfillment_status = DISPATCHED (Courier handed off)
    Admin->>WA: Owner shares courier tracking link with customer in chat
```

---

## 3. Customer Journey 2: Category Browsing to Multi-Item WhatsApp Purchase

**Shopper Persona:** The Mindful Home Decorator ("Looking to furnish living room with ceramics")

```mermaid
graph TD
    A["Lands on Homepage or Google Search"] --> B["Clicks Nav: 'Ceramic Candles' (/category/ceramic-candles)"]
    B --> C["Views 23 Curated Ceramic Products in Responsive Grid"]
    C --> D["Applies Faceted Filter: Sort by 'Price: Low to High'"]
    D --> E["Selects 'Bubble Tray' (₹162) & Adds to Cart"]
    E --> F["Browse related candles in same category: Selects 'Floral Ceramic Bowl' (₹1,499)"]
    F --> G["Opens Cart Drawer: Total Order = ₹1,661"]
    G --> H["Clicks '[💬 Order on WhatsApp]' (Fires WHATSAPP_CLICKED)"]
    H --> I["WhatsApp opens with combined multi-item manifest pre-filled"]
    I --> J["Customer sends manifest: INQUIRY_RECEIVED"]
    J --> K["Owner reviews stock & creates order in Admin: ORDER_CREATED"]
```

---

## 4. Customer Journey 3: Keyword Search to Purchase

**Shopper Persona:** Specific Intent Shopper ("Needs a housewarming candle today")

```mermaid
graph TD
    A["Shopper clicks Search Icon in Header"] --> B["Types 'peony' or 'bouquet' in predictive search bar"]
    B --> C["Instant Dropdown surfaces top product matches with thumbnails & prices"]
    C --> D["Shopper clicks 'Peony Candle' or hits Enter for full /search?q=peony"]
    D --> E["Lands on Product Detail Page"]
    E --> F["Selects Fragrance & Adds Optional Gift Note"]
    F --> G["Clicks '[💬 Order on WhatsApp]' (Fires WHATSAPP_CLICKED)"]
    G --> H["Assisted WhatsApp ordering flow initiates"]
```

---

## 5. Customer Journey 4: Bespoke Personalization & Gift Gifting

**Shopper Persona:** Anniversary Gifter ("Wants custom initials on a Love Hamper")

```mermaid
graph LR
    A["Browses /collections/love-hamper"] --> B["Selects 'Heart Shaped Candle' or Gift Box"]
    B --> C["Checks Toggle: 'Add Personalized Message Card'"]
    C --> D["Inputs Recipient Name & 120-char Custom Message"]
    D --> E["Selects Scent: 'Rose'"]
    E --> F["Adds to Cart: Line item displays Custom Message preview"]
    F --> G["Clicks '[💬 Order on WhatsApp]' (Fires WHATSAPP_CLICKED)"]
    G --> H["WhatsApp chat receives pre-filled gift message & custom requests"]
```

---

## 6. Customer Journey 5: WhatsApp Verified Lifecycle & Independent State Machine (Release 1 Baseline)

**Status:** CONFIRMED BASELINE CHANNEL (Assisted Manual Workflow)

```mermaid
stateDiagram-v2
    direction TB

    state "Stage 1: Website Intent" as S1 {
        [*] --> WHATSAPP_CLICKED : Customer clicks "Order on WhatsApp" on PDP or Cart
        note right of WHATSAPP_CLICKED : Telemetry event ONLY.\nNot an order. Not an inquiry yet.
    }

    state "Stage 2: Customer Contact" as S2 {
        WHATSAPP_CLICKED --> INQUIRY_RECEIVED : Customer transmits message to wa.me/919999217589
        note right of INQUIRY_RECEIVED : Manually received by Owner Priya Chugh.\nAssesses batch stock & delivery pin code.
    }

    state "Stage 3: Admin Order Creation" as S3 {
        INQUIRY_RECEIVED --> ORDER_CREATED : Owner creates Order record in Admin Console
        state "Initial State" as Init {
            Payment: UNPAID
            Fulfillment: UNFULFILLED
        }
    }

    state "Stage 4: Payment Verification" as S4 {
        ORDER_CREATED --> CustomerTransfers : Owner shares ICICI UPI ID & QR
        CustomerTransfers --> ScreenshotShared : Customer shares UTR / screenshot
        ScreenshotShared --> BankCheck : Owner inspects ICICI bank statement
        BankCheck --> PaymentPaid : Credit verified in bank account
        note right of PaymentPaid : payment_status = PAID\n(Owner manual transition only)
        BankCheck --> PaymentFailed : Credit NOT received / invalid UTR
        PaymentFailed --> PaymentPaid : Resolved
    }

    state "Stage 5: Fulfillment Lifecycle" as S5 {
        PaymentPaid --> FulfillmentInProgress : Candle poured / cured / bubble-wrapped\nfulfillment_status = IN_PROGRESS
        FulfillmentInProgress --> FulfillmentDispatched : Handed to courier\nfulfillment_status = DISPATCHED
        note right of FulfillmentDispatched : Tracking link shared with customer via WhatsApp
        FulfillmentDispatched --> FulfillmentDelivered : Courier delivers parcel\nfulfillment_status = DELIVERED
    }

    PaymentPaid --> FulfillmentCancelled : Customer cancels before dispatch
    FulfillmentCancelled --> PaymentRefunded : Owner issues refund via UPI\npayment_status = REFUNDED
```

### Transition Authority Table:

| State Transition | Permitted Roles | Prerequisite Condition |
| :--- | :--- | :--- |
| `[None]` → `ORDER_CREATED` | Owner, Admin | Customer sent WhatsApp order details and delivery address. |
| `payment: UNPAID` → `PAID` | Owner, Admin | **Physical bank statement or ICICI merchant notification verification.** Screenshots alone are insufficient. |
| `payment: UNPAID` → `FAILED` | Owner, Admin | Customer payment attempt timed out or bounced. |
| `payment: PAID` → `REFUNDED` | Owner Only | Goods out of stock or cancelled; verified reversal executed. |
| `fulfillment: UNFULFILLED` → `IN_PROGRESS` | Owner, Studio Staff | Order is `PAID` (or COD confirmed if ever enabled). Wax melting / pouring started. |
| `fulfillment: IN_PROGRESS` → `DISPATCHED` | Owner, Studio Staff | Tracking AWB generated, parcel packed with protective wrapping. |
| `fulfillment: DISPATCHED` → `DELIVERED` | Owner, Studio Staff | Carrier confirms delivery POD. |
| Any Fulfillment → `CANCELLED` | Owner Only | Order aborted prior to final delivery. |

---

## 7. Customer Journey 6: Future Proposed Online Payment Gateway Funnel (Release 2 / Standby)

**Status:** PROPOSED STRATEGIC EXTENSION (DISABLED IN RELEASE 1 — Subject to Client Approval & Gateway Activation)

> [!NOTE]
> This journey represents the target state for **Release 2** or once the client formally approves online payment gateway merchant onboarding. In **Release 1 (MVP)**, this pathway is **hidden on the storefront** to ensure zero non-functional buttons or broken checkout pages exist.

```mermaid
graph TD
    A["Shopper clicks 'Pay Online' from Cart Drawer (FUTURE RELEASE 2 ONLY)"] --> B["Lands on /checkout (Single-Page Form)"]
    B --> C["Step 1: Enters Customer Phone Number & Email"]
    C --> D["Step 2: Enters Shipping Address & Pin Code"]
    D --> E["Step 3: Clicks 'Proceed to Payment' -> Razorpay / PhonePe Modal Opens"]
    E --> F["Customer authorizes payment via UPI, Card, or Netbanking"]
    F --> G["Server verifies HMAC-SHA256 webhook signature from Gateway -> Updates Order: payment_status = PAID"]
    G --> H["Order created in Admin: payment_status = PAID, fulfillment_status = UNFULFILLED"]
    H --> I["Lands on /order/confirmation/:orderId with order summary & WhatsApp support link"]
    I --> J["Automated order confirmation notification dispatched to customer and studio"]
```

---

## 8. Customer Journey 7: Bulk Wedding, Return Favors & Corporate Inquiries

**Shopper Persona:** Event Host / Corporate Buyer ("Needs 150 pieces of custom scented diyas")

```mermaid
graph TD
    A["Event Host visits /contact or clicks 'Bulk & Wedding Favors'"] --> B["Views dedicated B2B Bulk Favors information section"]
    B --> C["Submits Quick Inquiry Form: Name, Event Date, Quantity (50-500+), Preferred Category"]
    C --> D["Lead recorded in Admin Leads: INQUIRY_RECEIVED and dispatched to Owner via WhatsApp alert"]
    D --> E["Brand Owner Priya Chugh initiates direct phone/chat consultation for volume tier pricing & custom packaging"]
    E --> F["Owner enters custom bespoke order into Admin: ORDER_CREATED"]
```
