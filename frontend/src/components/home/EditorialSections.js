/**
 * Editorial Sections: 3-Pillars + Studio Philosophy Story + Footer
 */
import { TOKENS } from '../../styles/tokens.js';
import { CATEGORIES } from '../../data/categories.js';

export function renderValueProps() {
  return `
    <section class="value-props">
      <div class="container">
        <div class="props-grid">
          <div class="prop-item">
            <div class="prop-icon">🌿</div>
            <div>
              <div class="prop-title">100% Botanical Soy Wax</div>
              <div class="prop-desc">Pure, clean-burning soy wax free from paraffin, phthalates, and toxic additives. Clean flame with zero black soot.</div>
            </div>
          </div>
          <div class="prop-item">
            <div class="prop-icon">🏺</div>
            <div>
              <div class="prop-title">Kiln-Fired Reusable Vessels</div>
              <div class="prop-desc">Every handcrafted stoneware and ceramic jar is created for endless repurposing as planters, pencil holders, or tea ware.</div>
            </div>
          </div>
          <div class="prop-item">
            <div class="prop-icon">💬</div>
            <div>
              <div class="prop-title">Direct WhatsApp Concierge</div>
              <div class="prop-desc">Personalized gifting consultation, custom scent recommendations, and secure assisted checkout directly via WhatsApp.</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderEditorialStory() {
  return `
    <section class="story-section" id="story">
      <div class="container">
        <div class="story-grid">
          <div class="story-text-col">
            <span class="story-kicker">Sanctuary In Every Flame</span>
            <h2 class="story-headline">The Art of Slow Living <strong>& Hand-Poured Rituals</strong></h2>
            <p class="story-body">In an era of relentless speed, Flaura was born from a desire to reclaim stillness. We believe that lighting a candle is not merely introducing light into a room, but consecrating a moment of calm, contemplation, and sensual beauty.</p>
            <div class="story-quote">
              "We pour each candle by hand in conscious small batches, balancing pure botanical soy wax with bespoke fragrance notes designed to linger softly without overpowering your sanctuary."
            </div>
            <p class="story-body">From our textured ceramic vessels to our hand-carved botanical bouquets, every creation reflects our studio's commitment to clean ingredients, honest craftsmanship, and perpetual reuse.</p>
            <div class="story-signature">Flaura Candle Studio • Crafted in India</div>
          </div>
          <div class="story-media-col">
            <div class="story-media-frame">
              <img src="products/Ceramic-Candles/textured-handcrafted-ceramic-candle_1.jpg" alt="Flaura Studio Candle Pouring" loading="lazy">
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

export function renderFooter() {
  const catLinks = CATEGORIES.slice(0, 6).map(c => `
    <li><a href="#/category/${c.slug}"><span>${c.name} (${c.count})</span></a></li>
  `).join('');

  return `
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <!-- Col 1 -->
          <div>
            <div class="footer-col-title">Flaura Scented Candles</div>
            <p class="footer-about-text">Handcrafted luxury botanical soy wax sanctuary. Mindfully hand-poured in artisanal small batches across India. Designed to elevate daily contemplation through pure flame and evocative scent.</p>
            <div class="footer-notice">Official Storefront • Release 1 Concierge</div>
          </div>

          <!-- Col 2 -->
          <div>
            <div class="footer-col-title">Categories</div>
            <ul class="footer-links">${catLinks}</ul>
          </div>

          <!-- Col 3 -->
          <div>
            <div class="footer-col-title">Client Care & Concierge</div>
            <ul class="footer-links">
              <li><a href="${TOKENS.whatsapp.conciergeUrl}" target="_blank">Direct WhatsApp: ${TOKENS.whatsapp.formattedPhone}</a></li>
              <li><a href="#/story">Studio Ethics & Pure Soy</a></li>
              <li><a href="#/products">Dimensions & Sizing Verification</a></li>
              <li><a href="#/">Nationwide Shipping (Free &gt; ₹${TOKENS.policy.freeShippingThreshold})</a></li>
              <li><a href="https://wa.me/919999217589?text=Custom%20Gifting%20Inquiry" target="_blank">Corporate & Wedding Gifting</a></li>
            </ul>
          </div>

          <!-- Col 4 -->
          <div>
            <div class="footer-col-title">Sanctuary Circle</div>
            <p class="footer-about-text">Receive quiet notes on newly poured limited batches, seasonal fragrances, and studio events.</p>
            <form class="newsletter-form" onsubmit="event.preventDefault(); alert('Thank you for subscribing to Flaura Sanctuary Circle.');">
              <input type="email" placeholder="Your email address" class="newsletter-input" required>
              <button type="submit" class="newsletter-btn">Join Circle</button>
            </form>
          </div>
        </div>

        <div class="footer-bottom">
          <div>© 2026 Flaura Scented Candles. All rights reserved. Hand-poured with love in India.</div>
          <div>${TOKENS.policy.dimensionDisclaimer}</div>
        </div>
      </div>
    </footer>
  `;
}
