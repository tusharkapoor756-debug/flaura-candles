# Flaura Scented Candles — URL Architecture & Routing Strategy

**Project:** Flaura Scented Candles E-commerce Transformation  
**Phase:** Phase 2 — Milestone 2 (Information Architecture)  
**Role:** Senior E-commerce Product Architect & SEO Strategist, Tushar Labs  
**Date:** November 2026 (Updated & Corrected Pass)  
**Document Reference:** `08-PROJECT-DOCUMENTATION/PHASE-2/INFORMATION-ARCHITECTURE/URL-ROUTING-STRATEGY.md`  

---

## 1. Executive Summary & SEO Modernization Goals

The existing Flaura website operates on a legacy Single Page Application (SPA) architecture utilizing **hash-based routing** (e.g. `#/shop`, `#/product/:slug`, `#/blog/:slug`).

### Severe Limitations of Current Hash URLs:
1. **Unindexable by Web Search Crawlers:** Standard search engine spiders (Googlebot, Bingbot) treat everything after the `#` symbol as internal document fragment identifiers. Consequently, **individual product titles, descriptions, and journal posts are completely invisible in Google organic search results**.
2. **Broken Open Graph (OG) Previews:** Social sharing on WhatsApp, Instagram DMs, and iMessage fails to display rich product image cards and price tags because scrapers do not execute client-side hash routing.
3. **Analytics Blindness:** Web analytics (Google Analytics 4) cannot track standard page-view transitions without custom virtual page-view hacks.

### Modernization Objective:
Transition Flaura to a clean, hierarchical, path-based routing structure (`/products/:slug`, `/category/:slug`, `/journal/:slug`) supported by clean canonical URLs, strict client-side redirection rules for legacy hash bookmarks, and dynamic Open Graph meta tags.

---

## 2. Canonical URL Structure & Taxonomy Rules

All storefront routes must adhere to the following standard formatting:
- **Lowercase Only:** URLs must strictly enforce lowercase characters. Any uppercase request must automatically 301-redirect to lowercase (`/Products/Rose-Bear` -> `/products/rose-bear`).
- **Hyphenated Delimiters:** Use hyphens (`-`) to separate words; underscores (`_`) or URL-encoded spaces (`%20`) are prohibited.
- **Trailing Slash Standardization:** Standardize on **no trailing slashes** across all routes (e.g. `/shop` instead of `/shop/`).
- **Clean Root-Level Product Routing:** Products are mapped to `/products/:slug` (not nested deep inside categories) to ensure canonical stability even if a product is reassigned to a different category or seasonal collection.

### Master Route Mapping Table:

| Resource Type | Canonical Clean Route Pattern | Example Live Production URL | Notes & SEO Value |
| :--- | :--- | :--- | :--- |
| **Homepage** | `/` | `https://flaurascentedcandles.in` | Root domain. Canonical self-reference. |
| **Full Shop** | `/shop` | `https://flaurascentedcandles.in/shop` | Main catalogue root. |
| **Category** | `/category/:category-slug` | `https://flaurascentedcandles.in/category/ceramic-candles` | Targeted category landing page. |
| **Collection** | `/collections/:collection-slug` | `https://flaurascentedcandles.in/collections/love-hamper` | Curated gift collection hub. |
| **Product (PDP)**| `/products/:product-slug` | `https://flaurascentedcandles.in/products/heart-shaped-candle` | Canonical product URL. |
| **Search** | `/search?q=:query` | `https://flaurascentedcandles.in/search?q=lavender` | Search results (marked `noindex, follow`). |
| **About Page** | `/about` | `https://flaurascentedcandles.in/about` | Brand origin, artisan pillars, studio ethos. |
| **Journal Hub** | `/journal` | `https://flaurascentedcandles.in/journal` | Blog and candle education archive. |
| **Journal Post** | `/journal/:post-slug` | `https://flaurascentedcandles.in/journal/why-your-candle-tunnels` | High-value organic SEO article. |
| **Contact** | `/contact` | `https://flaurascentedcandles.in/contact` | Studio contact, WhatsApp, bulk order inquiry. |
| **FAQs** | `/faqs` | `https://flaurascentedcandles.in/faqs` | Ordering, payment, and candle care FAQs. |
| **Policies** | `/policies/:policy-slug` | `https://flaurascentedcandles.in/policies/shipping-and-delivery` | Legal, shipping, return compliance. |

---

## 3. Query Parameter Strategy (Filtering, Sorting & Pagination)

To avoid duplicate content penalties from search engines while preserving shareable filter states for shoppers:

### 3.1. Faceted Filtering & Sorting Syntax
Filtering and sorting on the master `/shop` and `/category/:slug` pages will utilize clean query string parameters:
- **Price Range:** `?min_price=200&max_price=500`
- **Scent Filter:** `?scent=lavender`
- **Sort Order:** `?sort=price_asc`, `?sort=price_desc`, `?sort=newest`
- **Example Combined Query:**
  `/category/ceramic-candles?sort=price_asc&min_price=300`

### 3.2. SEO Canonical Enforcement on Parameterized Views
- Every parameterized URL (e.g. `/category/ceramic-candles?sort=price_asc`) **must specify the base unparameterized URL as its canonical tag**:
  ```html
  <link rel="canonical" href="https://flaurascentedcandles.in/category/ceramic-candles" />
  ```
- This guarantees that Google indexes only the primary category page and does not dilute ranking equity across thousands of sorting and filtering combinations.

### 3.3. Pagination Architecture
- The catalog will support smooth infinite scroll or "Load More" on mobile, paired with URL pagination for crawlers and desktop:
  `/shop?page=2`
- Paginated pages will include `rel="prev"` and `rel="next"` link tags, with the canonical pointing to the current page.

---

## 4. Legacy Hash URL Migration Technical Reality (Client-Side Shim)

### Technical Constraint:
RFC 3986 specifies that **URL fragments (everything following `#`) are never transmitted in HTTP request headers from the browser to the web server**. Consequently, server-side configuration rules (such as Nginx rewrites, Apache `.htaccess`, or Next.js edge middleware redirects) **cannot intercept or redirect legacy URLs like `https://flaurascentedcandles.in/#/shop/ceramic`**.

### The Real Client-Side Migration Solution:
To ensure existing customer bookmarks, Instagram bio links, and shared WhatsApp links do not land on a blank page:
1. The root landing template (`index.html`) must execute an immediate, lightweight client-side redirection shim before DOM rendering:
   ```javascript
   (function () {
     var hash = window.location.hash;
     if (!hash || hash.length < 2) return;
     
     var HASH_MAP = {
       '#/shop': '/shop',
       '#/shop/sculptures': '/category/wax-sculptures',
       '#/shop/ceramic': '/category/ceramic-candles',
       '#/shop/jar': '/category/jar-candles',
       '#/shop/bouquets': '/category/bouquets',
       '#/shop/urli': '/category/urli-candles',
       '#/shop/tlight': '/category/tea-lights',
       '#/shop/cake': '/category/cake-candles',
       '#/shop/sachets': '/category/wax-sachets',
       '#/shop/pillar': '/category/pillar-candles',
       '#/collections/ceramic': '/collections/ceramic-collection',
       '#/collections/love-hamper': '/collections/love-hamper',
       '#/about': '/about',
       '#/about/mission': '/about',
       '#/blog': '/journal',
       '#/blog-candle-care': '/journal/why-your-candle-tunnels',
       '#/blog-soy-vs-paraffin': '/journal/soy-wax-vs-paraffin',
       '#/blog-gifting-guide': '/journal/what-to-gift-guide',
       '#/contact': '/contact',
       '#/contact/faq': '/faqs',
       '#/cart': '/cart'
     };
     
     // Handle dynamic product route: #/product/:slug
     if (hash.indexOf('#/product/') === 0) {
       var slug = hash.replace('#/product/', '');
       window.location.replace('/products/' + slug);
       return;
     }
     
     // Handle dynamic blog route: #/post/:slug
     if (hash.indexOf('#/post/') === 0) {
       var postSlug = hash.replace('#/post/', '');
       window.location.replace('/journal/' + postSlug);
       return;
     }
     
     var target = HASH_MAP[hash];
     if (target) {
       window.location.replace(target);
     }
   })();
   ```
2. As search engines crawl the new internal links and XML sitemaps, Google will progressively index the clean canonical URLs.

---

## 5. 404 Handling & Unavailable Product Strategy

To prevent dead ends and bounce rates when products go out of stock or URLs are mistyped:

### 5.1. Handling Discontinued vs Out-of-Stock Products
1. **Temporarily Out of Stock (`MADE_TO_ORDER` / `OUT_OF_STOCK`):**
   - The product page remains live (`HTTP 200 OK`).
   - The primary checkout button switches to an in-page **"Notify Me on WhatsApp When Back"** trigger or a pre-order lead capture form.
   - Preserves Google ranking equity and organic traffic.
2. **Permanently Retired / Historical Seed Products:**
   - If an unauthorized slug or retired product is requested, return an `HTTP 301 Permanent Redirect` to its parent category or `/shop`, accompanied by a polite toast banner (*"The candle you were looking for has been retired. Explore our latest arrivals below."*).

### 5.2. Custom Branded 404 Error Page (`/404`)
- Clean, on-brand graphic: An illustration of a gently extinguished candle with the tagline: *"This flame has gone out — but we have many more to discover."*
- Prominent search bar.
- Direct quick links to bestsellers: *Wax Sculptures, Ceramic Candles, Candle Bouquets*.
- Returns strict `HTTP 404 Not Found` header to search engines to prevent soft-404 indexing penalties.
