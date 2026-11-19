/**
 * Application Entrypoint
 */
import { renderHomeView } from './views/HomeView.js';

class App {
  constructor() {
    this.appContainer = document.getElementById('app');
    this.cart = [];
    this.init();
  }

  init() {
    window.addEventListener('hashchange', () => this.handleRoute());
    this.handleRoute();
  }

  handleRoute() {
    const hash = window.location.hash || '#/';
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (hash === '#/' || hash === '' || hash.startsWith('#/hero')) {
      renderHomeView(this.appContainer, this.getCartCount());
    } else if (hash.startsWith('#/categories') || hash.startsWith('#/category')) {
      // For Milestone 1 fallback, scroll or render view
      renderHomeView(this.appContainer, this.getCartCount());
      const catSec = document.getElementById('categories');
      if (catSec) catSec.scrollIntoView({ behavior: 'smooth' });
    } else if (hash.startsWith('#/collections') || hash.startsWith('#/collection')) {
      renderHomeView(this.appContainer, this.getCartCount());
      const colSec = document.getElementById('collections');
      if (colSec) colSec.scrollIntoView({ behavior: 'smooth' });
    } else if (hash.startsWith('#/story')) {
      renderHomeView(this.appContainer, this.getCartCount());
      const storySec = document.getElementById('story');
      if (storySec) storySec.scrollIntoView({ behavior: 'smooth' });
    } else {
      renderHomeView(this.appContainer, this.getCartCount());
    }
  }

  getCartCount() {
    return this.cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new App();
});
