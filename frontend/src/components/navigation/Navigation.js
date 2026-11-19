/**
 * Navigation Component: Announcement Bar + Desktop Mega-Menu + Mobile Drawer + Mobile Dock
 */
import { TOKENS } from '../../styles/tokens.js';
import { CATEGORIES, COLLECTIONS } from '../../data/categories.js';

export function renderAnnouncementBar() {
  return `
    <div class="announcement-bar">
      <div class="container announcement-content">
        <div class="announcement-text">
          <span class="announcement-pill">Free Shipping</span>
          <span>Complimentary delivery across India on orders above ₹${TOKENS.policy.freeShippingThreshold} • Hand-poured Botanical Soy Wax</span>
        </div>
        <div class="announcement-contact">
          <a href="${TOKENS.whatsapp.conciergeUrl}" target="_blank" rel="noopener">
            <span>WhatsApp Concierge: ${TOKENS.whatsapp.formattedPhone}</span>
          </a>
        </div>
      </div>
    </div>
  `;
}

export function renderHeader(cartCount = 0) {
  const catItemsCol1 = CATEGORIES.slice(0, 3).map(c => `
    <li><a href="#/category/${c.slug}"><span>${c.name}</span> <span class="mega-item-count">${c.count}</span></a></li>
  `).join('');

  const catItemsCol2 = CATEGORIES.slice(3, 6).map(c => `
    <li><a href="#/category/${c.slug}"><span>${c.name}</span> <span class="mega-item-count">${c.count}</span></a></li>
  `).join('');

  const catItemsCol3 = CATEGORIES.slice(6, 9).map(c => `
    <li><a href="#/category/${c.slug}"><span>${c.name}</span> <span class="mega-item-count">${c.count}</span></a></li>
  `).join('');

  return `
    <header class="header">
      <div class="container header-inner">
        <!-- Mobile Hamburger Button -->
        <button class="nav-toggle-btn" id="mobileMenuOpenBtn" aria-label="Open Navigation Menu">
          <span></span>
          <span></span>
          <span></span>
        </button>

        <!-- Brand Logo -->
        <a href="#/" class="brand-logo-wrap">
          <img src="assets/logo/flaura_logo.png" alt="Flaura Scented Candles Logo" class="brand-logo-img">
          <div class="brand-logo-text">
            <span class="brand-title">Flaura</span>
            <span class="brand-subtitle">Scented Candles</span>
          </div>
        </a>

        <!-- Desktop Navigation -->
        <nav class="desktop-nav">
          <div class="nav-item">
            <a href="#/categories" class="nav-link">Shop Categories <span class="nav-badge">9</span></a>
            <!-- Mega Menu Dropdown -->
            <div class="mega-menu">
              <div class="mega-grid">
                <div>
                  <div class="mega-col-title">Signature Vessels</div>
                  <ul class="mega-link-list">${catItemsCol1}</ul>
                </div>
                <div>
                  <div class="mega-col-title">Artistic Shapes</div>
                  <ul class="mega-link-list">${catItemsCol2}</ul>
                </div>
                <div>
                  <div class="mega-col-title">Ambient Accents</div>
                  <ul class="mega-link-list">${catItemsCol3}</ul>
                </div>
                <div>
                  <div class="mega-col-title">Signature Collections</div>
                  <ul class="mega-link-list">
                    <li><a href="#/collection/ceramic-collection"><span>Ceramic Collection</span> <span class="mega-item-count">24</span></a></li>
                    <li><a href="#/collection/love-hamper"><span>Love Hamper Sets</span> <span class="mega-item-count">3</span></a></li>
                    <li><a href="#/products"><span>All 70 Creations</span></a></li>
                  </ul>
                </div>
                <div class="mega-featured-card">
                  <img src="products/Ceramic-Candles/textured-handcrafted-ceramic-candle_1.jpg" alt="Signature Ceramic Candle" loading="lazy">
                  <div class="mega-card-title">Handmade Pottery Vessels</div>
                  <div class="mega-card-text">Every ceramic jar is individually thrown and kiln-fired, designed for perpetual heirloom reuse.</div>
                </div>
              </div>
            </div>
          </div>
          <div class="nav-item">
            <a href="#/collections" class="nav-link">Collections</a>
          </div>
          <div class="nav-item">
            <a href="#/products" class="nav-link">All Products</a>
          </div>
          <div class="nav-item">
            <a href="#/story" class="nav-link">Studio Philosophy</a>
          </div>
          <div class="nav-item">
            <a href="#/reels" class="nav-link">Flaura Reels</a>
          </div>
        </nav>

        <!-- Header Actions -->
        <div class="header-actions">
          <button class="action-btn" id="cartOpenBtn" aria-label="View Shopping Cart">
            <span>Bag</span>
            <span class="cart-pill" id="cartBadgeCount">${cartCount}</span>
          </button>
          <a href="${TOKENS.whatsapp.conciergeUrl}" target="_blank" rel="noopener" class="header-order-cta">
            <span>WhatsApp Concierge</span>
          </a>
        </div>
      </div>
    </header>

    <!-- Mobile Navigation Drawer -->
    <div class="mobile-drawer-overlay" id="mobileDrawerOverlay"></div>
    <div class="mobile-drawer" id="mobileDrawer">
      <div class="mobile-drawer-header">
        <div class="brand-title" style="font-size:20px;">Flaura</div>
        <button class="close-btn" id="mobileMenuCloseBtn" aria-label="Close menu">✕</button>
      </div>
      <div class="mobile-menu-links">
        <a href="#/" class="mobile-menu-link">Home</a>
        <a href="#/categories" class="mobile-menu-link">Shop by Category (9)</a>
        <a href="#/collections" class="mobile-menu-link">Collections</a>
        <a href="#/products" class="mobile-menu-link">All 70 Candles</a>
        <a href="#/story" class="mobile-menu-link">Studio Story</a>
        <a href="#/reels" class="mobile-menu-link">Flaura Reels</a>
        <div style="margin-top:20px; padding-top:20px; border-top:1px solid var(--border-light);">
          <a href="${TOKENS.whatsapp.conciergeUrl}" target="_blank" rel="noopener" class="btn-gold" style="width:100%; justify-content:center;">WhatsApp Concierge</a>
        </div>
      </div>
    </div>

    <!-- Mobile Sticky Bottom Dock -->
    <div class="mobile-dock">
      <a href="#/" class="dock-btn">
        <span class="dock-icon">🏠</span>
        <span>Home</span>
      </a>
      <a href="#/products" class="dock-btn">
        <span class="dock-icon">🕯️</span>
        <span>Shop</span>
      </a>
      <button class="dock-btn" id="mobileDockCartBtn">
        <span class="dock-icon">🛍️</span>
        <span>Bag (<span id="mobileDockCartCount">${cartCount}</span>)</span>
      </button>
      <a href="${TOKENS.whatsapp.conciergeUrl}" target="_blank" rel="noopener" class="dock-btn" style="color:#25d366;">
        <span class="dock-icon">💬</span>
        <span>WhatsApp</span>
      </a>
    </div>
  `;
}
