/**
 * Hero Slider Component
 */
export function renderHeroSlider() {
  return `
    <section class="hero-slider-wrap" id="hero">
      <div class="slider-track" id="heroSliderTrack">
        <!-- Slide 1 -->
        <div class="hero-slide" style="background-image: url('products/Ceramic-Candles/textured-handcrafted-ceramic-candle_1.jpg');">
          <div class="hero-slide-content">
            <div class="hero-eyebrow">Artisanal Pottery Sanctuary</div>
            <h1 class="hero-headline">Handmade Ceramic Vessels <strong>Poured With Pure Soy</strong></h1>
            <p class="hero-description">Discover 23 kiln-fired ceramic vessels cast in natural stoneware. Designed to bring tranquil olfactory ritual to your living sanctuary and live forever as heirloom vessels.</p>
            <div class="hero-btn-row">
              <a href="#/category/ceramic-candles" class="btn-gold">Explore Ceramic Vessels</a>
              <a href="#/story" class="btn-outline-wax">Our Studio Craft</a>
            </div>
          </div>
        </div>
        <!-- Slide 2 -->
        <div class="hero-slide" style="background-image: url('products/Bouquets/blushing-bloom-candle-bouquet_1.jpg');">
          <div class="hero-slide-content">
            <div class="hero-eyebrow">Everlasting Botanical Blooms</div>
            <h2 class="hero-headline">Hand-Carved Floral Bouquets <strong>That Never Wither</strong></h2>
            <p class="hero-description">Sculpted botanical petals delicately hand-poured in premium botanical soy wax. Eleven intricate bloom arrangements infusing ambient fragrance into your sacred interior.</p>
            <div class="hero-btn-row">
              <a href="#/category/bouquets" class="btn-gold">Discover Bouquets</a>
              <a href="#/collection/love-hamper" class="btn-outline-wax">View Love Hampers</a>
            </div>
          </div>
        </div>
        <!-- Slide 3 -->
        <div class="hero-slide" style="background-image: url('products/Wax-Sculptures/bubble-cube-geometric-candle_1.jpg');">
          <div class="hero-slide-content">
            <div class="hero-eyebrow">Geometric Contemporary Form</div>
            <h2 class="hero-headline">Sculptural Wax Art <strong>For The Modern Sanctuary</strong></h2>
            <p class="hero-description">Twelve geometric and figural wax sculptures designed as conversation-starting art pieces before releasing their warm botanical flame.</p>
            <div class="hero-btn-row">
              <a href="#/category/wax-sculptures" class="btn-gold">Shop Wax Sculptures</a>
              <a href="#/products" class="btn-outline-wax">Complete 70 Creations</a>
            </div>
          </div>
        </div>
      </div>

      <!-- Slide Navigation Arrows -->
      <div class="slider-nav-arrows">
        <button class="arrow-btn" id="prevHeroSlide" aria-label="Previous Slide">‹</button>
        <button class="arrow-btn" id="nextHeroSlide" aria-label="Next Slide">›</button>
      </div>

      <!-- Slide Indicators -->
      <div class="slider-dots">
        <div class="dot active" data-slide="0"></div>
        <div class="dot" data-slide="1"></div>
        <div class="dot" data-slide="2"></div>
      </div>
    </section>
  `;
}

export function initHeroSliderBehavior() {
  let currentSlide = 0;
  const totalSlides = 3;
  const track = document.getElementById('heroSliderTrack');
  const dots = document.querySelectorAll('.slider-dots .dot');
  const prevBtn = document.getElementById('prevHeroSlide');
  const nextBtn = document.getElementById('nextHeroSlide');

  function goToSlide(index) {
    currentSlide = (index + totalSlides) % totalSlides;
    if (track) {
      track.style.transform = `translateX(-${currentSlide * 33.333333}%)`;
    }
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentSlide);
    });
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => goToSlide(idx));
  });

  // Auto-advance
  return setInterval(() => goToSlide(currentSlide + 1), 6000);
}
