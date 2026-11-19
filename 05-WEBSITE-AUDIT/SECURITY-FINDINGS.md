# Flaura Scented Candles — Supabase Security Investigation & Architectural Review

**Audit Date:** November 2026  
**Auditor:** Digital Asset & Security Research Analyst, Tushar Labs  
**Target:** `https://flaurascentedcandles.in/` (Archived client-side source & live sync configuration)  
**Document Classification:** Internal Technical Audit  

---

## 1. Executive Summary & Scope

During the initial audit of the Flaura website, inline scripts and client-side storage mechanisms were observed managing database synchronization and asset uploads with Supabase (`https://eqpjtteivvulqhaluyyt.supabase.co`).

This investigation evaluated the exposed client configuration, credential privilege tier, client-side authentication mechanisms, and storage bucket accessibility using **non-destructive, passive source code analysis and standard public endpoint inspection**.

> [!NOTE]
> **Boundary Limitation:** Server-side PostgreSQL configuration, active Row Level Security (RLS) policies, and administrative role grants inside the Supabase project dashboard are not directly accessible from frontend artifacts alone. Definitive validation of database-level RLS requires administrative dashboard access.

---

## 2. Key Findings & Evidence Analysis

### 2.1. API Key Classification: Publishable / Anonymous Key
- **Evidence Label:** `VERIFIED`
- **Observed Configuration:**
  - `SUPABASE_URL`: `https://eqpjtteivvulqhaluyyt.supabase.co`
  - `SUPABASE_KEY`: Format matches standard Supabase publishable client token prefix (`sb_publishable_...`).
- **Privilege Assessment:**
  - This token is an anonymous/publishable API key designed for client-side distribution in browser SPAs.
  - **No `service_role` or secret master key is exposed** anywhere in the client codebase or JavaScript bundles (`VERIFIED`).
  - By itself, exposing a publishable key is standard Supabase architectural practice *provided* backend Row Level Security (RLS) is strictly enforced.

### 2.2. Row Level Security (RLS) & Table Operation Analysis
- **Evidence Label:** `OBSERVED` (with architectural risks identified)
- **Database Model:**
  - The live website synchronizes through a single table and record:
    - Table: `site_state`
    - Primary Key: `id = 'main'`
    - Columns: `data` (JSONB storing `{ v, catalog, content }`), `updated_at` (TIMESTAMPTZ)
- **Public Read Access:**
  - Public anonymous users execute `c.from("site_state").select("data, updated_at").eq("id", "main").maybeSingle()`.
  - This allows anyone to fetch published products and site content, which is expected for an eCommerce storefront.
- **Write / Update Vulnerability Risk:**
  - In `script_3.js`, update operations are executed directly from the client:
    ```javascript
    c.from("site_state").update({ data: payload, updated_at: nowIso }).eq("id", "main")
    ```
  - **Critical Observation:** While `script_3.js` contains a client-side gate checking `adminReady` (which requires `c.auth.signInWithPassword`), **client-side gate checks offer zero security against direct API requests**.
  - If RLS is **not enabled** or if an `UPDATE` policy was configured granting public/anon update access to `site_state`, an unauthorized actor using the publishable key could overwrite `catalog` (e.g., modifying prices, product listings, or the UPI ID `priyachugh27@okicici`).
  - **Client Verification Requirement:** The owner must verify in the Supabase Dashboard (`Table Editor -> site_state -> Policies`) whether `UPDATE` permissions are strictly restricted to `authenticated` users with verified admin user IDs.

### 2.3. Dual Client-Side Admin Bypass Mechanism
- **Evidence Label:** `VERIFIED`
- **Observed Architecture:**
  - The admin interface supports two login methods:
    1. Supabase Auth via `c.auth.signInWithPassword({ email, password })`.
    2. A fallback client-side passcode mechanism using a static password hash (`PASS_HASH`) verified entirely in JavaScript:
       ```javascript
       if (hash(inp.value.trim()) === PASS_HASH) { setOpen(true); window.FLAURA_VIEWS.admin(); }
       ```
    3. Session storage flags (`sessionStorage.setItem("flaura_admin_open", "1")` and `sessionStorage.setItem("supa_use_passcode", "1")`).
- **Security Implication:**
  - An operator logging in via the local passcode bypasses Supabase Auth. If the Supabase database policy requires an authenticated session (`auth.uid() IS NOT NULL`), saves made via the local passcode bypass will fail at the database layer. Conversely, if saves succeed without Supabase Auth, it confirms that the database table permits unauthenticated updates.

### 2.4. Storage Bucket Accessibility (`site-images`)
- **Evidence Label:** `VERIFIED`
- **Observed Mechanism:**
  - Image uploads target a Supabase Storage bucket named `site-images`:
    ```javascript
    var IMG_BUCKET = "site-images";
    c.storage.from(IMG_BUCKET).upload(path, blob, { contentType: blob.type, upsert: false })
    ```
- **Public Visibility:**
  - The bucket is configured with public read access (`getPublicUrl`), which is correct and necessary for serving product photography.
  - **Upload Permission Concern:** If storage bucket policies allow unauthenticated anonymous uploads, external parties could upload arbitrary files into the storage quota.

---

## 3. Summary of Security Classifications

| Security Domain | Status / Classification | Evidence Level | Impact |
| :--- | :--- | :--- | :--- |
| **Service Role Secret Key** | **SECURE** — Not exposed | `VERIFIED` | Zero exposure of database root credentials. |
| **Publishable Anon Key** | **NORMAL** — Standard client token | `VERIFIED` | Intended for public distribution. |
| **Client-Side Admin Logic** | **INSECURE** — Passcode & flags in JS | `VERIFIED` | Client UI can be unlocked locally; relies on server RLS. |
| **Database RLS on `site_state`** | **POTENTIAL RISK** — Unverified | `OBSERVED` | Risk of catalog alteration if RLS policy is permissive. |
| **Storage Bucket Write Policy**| **POTENTIAL RISK** — Unverified | `OBSERVED` | Storage quota abuse if write policy allows anon uploads. |

---

## 4. Recommended Actions for Phase 2 Implementation

1. **Verify Supabase RLS Policies (Immediate):**
   - Access the Supabase dashboard and ensure `site_state` has RLS enabled.
   - Restrict `INSERT`, `UPDATE`, and `DELETE` on `site_state` to authenticated users only (`role = 'authenticated'`).
2. **Decommission Client-Side Passcode Bypass:**
   - Eliminate client-side password hashing and `sessionStorage` gates.
   - Route all administrative management strictly through authenticated identity sessions.
3. **Migrate to Next-Gen Headless / Server-Side Architecture:**
   - For Phase 2, move catalog mutations and payment processing behind a secure server-side API or headless eCommerce backend (Shopify, Medusa, or Next.js server actions) so client browsers never hold direct database mutation rights.
