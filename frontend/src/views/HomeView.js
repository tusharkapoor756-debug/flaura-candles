/**
 * Home View (Milestone 1 Implementation)
 */
import { renderAnnouncementBar, renderHeader } from '../components/navigation/Navigation.js';
import { renderHeroSlider, initHeroSliderBehavior } from '../components/home/HeroSlider.js';
import { renderValueProps, renderEditorialStory, renderFooter } from '../components/home/EditorialSections.js';
import { renderCategoryDiscovery, renderFeaturedCollections } from '../components/home/HomeSections.js';

export function renderHomeView(container, cartCount = 0) {
  container.innerHTML = `
    ${renderAnnouncementBar()}
    ${renderHeader(cartCount)}
    <main>
      ${renderHeroSlider()}
      ${renderValueProps()}
      ${renderCategoryDiscovery()}
      ${renderFeaturedCollections()}
      ${renderEditorialStory()}
    </main>
    ${renderFooter()}
  `;

  // Initialize navigation listeners
  initNavigationListeners();
  
  // Initialize hero slider behavior
  initHeroSliderBehavior();
}

function initNavigationListeners() {
  const openBtn = document.getElementById('mobileMenuOpenBtn');
  const closeBtn = document.getElementById('mobileMenuCloseBtn');
  const drawer = document.getElementById('mobileDrawer');
  const overlay = document.getElementById('mobileDrawerOverlay');

  function openDrawer() {
    drawer.classList.add('open');
    overlay.classList.add('open');
  }

  function closeDrawer() {
    drawer.classList.remove('open');
    overlay.classList.remove('open');
  }

  if (openBtn) openBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);

  const mobileLinks = document.querySelectorAll('.mobile-menu-link');
  mobileLinks.forEach(link => {
    link.addEventListener('click', closeDrawer);
  });
}
