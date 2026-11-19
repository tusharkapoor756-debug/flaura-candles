/**
 * Categories Grid & Collections Showcase Components
 */
import { CATEGORIES, COLLECTIONS } from '../../data/categories.js';

export function renderCategoryDiscovery() {
  const cardsHtml = CATEGORIES.map(cat => `
    <div class="category-card" onclick="window.location.hash = '#/category/${cat.slug}'">
      <img src="${cat.image}" alt="${cat.name}" class="category-card-img" loading="lazy">
      <div class="category-overlay">
        <div class="category-count-badge">${cat.count} Verified Creations</div>
        <h3 class="category-card-name">${cat.name}</h3>
        <p class="category-card-tagline">${cat.tagline}</p>
        <span class="category-explore-link">Explore Collection →</span>
      </div>
    </div>
  `).join('');

  return `
    <section class="section-spacing" id="categories">
      <div class="container">
        <div class="section-header">
          <span class="section-kicker">Curated Olfactory Realms</span>
          <h2 class="section-title">Explore Our <strong>Nine Candle Categories</strong></h2>
          <p class="section-subtitle">Every form has been thoughtfully developed to cultivate peace, atmosphere, and sensory delight in your sanctuary.</p>
        </div>
        <div class="category-grid">
          ${cardsHtml}
        </div>
      </div>
    </section>
  `;
}

export function renderFeaturedCollections() {
  const ceramic = COLLECTIONS[0];
  const loveHamper = COLLECTIONS[1];

  return `
    <section class="section-spacing collections-section" id="collections">
      <div class="container">
        <div class="section-header">
          <span class="section-kicker">Signature Collections</span>
          <h2 class="section-title">Heirloom Pottery & <strong>Curated Hampers</strong></h2>
          <p class="section-subtitle">Explore our most requested specialty curations, crafted with extraordinary attention to tactile texture.</p>
        </div>

        <!-- Collection 1: The Ceramic Collection -->
        <div class="collection-banner-wrap">
          <div class="collection-info">
            <span class="collection-tag">✦ ${ceramic.tagline}</span>
            <h3 class="collection-heading">${ceramic.title} (${ceramic.count} Creations)</h3>
            <p class="collection-desc">${ceramic.description}</p>
            <div class="collection-stats">
              ${ceramic.stats.map(s => `
                <div class="stat-box">
                  <span class="stat-num">${s.num}</span>
                  <span class="stat-label">${s.label}</span>
                </div>
              `).join('')}
            </div>
            <div>
              <a href="#/collection/${ceramic.id}" class="btn-gold">View Ceramic Creations</a>
            </div>
          </div>
          <div class="collection-media">
            <img src="${ceramic.image}" alt="${ceramic.title}" loading="lazy">
          </div>
        </div>

        <!-- Collection 2: Love Hamper -->
        <div class="collection-banner-wrap" style="grid-template-columns: 0.9fr 1.1fr;">
          <div class="collection-media">
            <img src="${loveHamper.image}" alt="${loveHamper.title}" loading="lazy">
          </div>
          <div class="collection-info">
            <span class="collection-tag">✦ ${loveHamper.tagline}</span>
            <h3 class="collection-heading">${loveHamper.title} (${loveHamper.count} Curations)</h3>
            <p class="collection-desc">${loveHamper.description}</p>
            <div class="collection-stats">
              ${loveHamper.stats.map(s => `
                <div class="stat-box">
                  <span class="stat-num">${s.num}</span>
                  <span class="stat-label">${s.label}</span>
                </div>
              `).join('')}
            </div>
            <div>
              <a href="#/collection/${loveHamper.id}" class="btn-gold">Discover Gift Hampers</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}
