'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import DynamicAnnouncementBar from '@/components/DynamicAnnouncementBar';

interface Product {
  id: string;
  sku?: string;
  name: string;
  slug: string;
  category: string;
  collection: string;
  discount_tag: string;
  price: number;
  original_price: number;
  description: string;
  primary_rel: string;
}

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const { addToCart, openCart, cartCount } = useCart();

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        } else {
          return fetch('/products.json').then(r => r.json()).then(d => Array.isArray(d) && setProducts(d));
        }
      })
      .catch(() => {
        fetch('/products.json')
          .then(res => res.json())
          .then(data => {
            if (Array.isArray(data)) setProducts(data);
          })
          .catch(err => console.error('Error loading products:', err));
      });
  }, []);

  const categories = [
    { label: 'All Products', value: 'ALL' },
    { label: '🎁 Custom Gift Hamper', value: 'HAMPER_LINK' },
    { label: 'Gift Hampers', value: 'Gift Hampers' },
    { label: 'Ceramic', value: 'Ceramic Candles' },
    { label: 'Jar Candles', value: 'Jar Candles' },
    { label: 'Sculptures', value: 'Wax Sculptures' },
    { label: 'Bouquets', value: 'Bouquets' },
    { label: 'Cakes', value: 'Cake Candles' },
    { label: 'Urli', value: 'Urli Candles' },
    { label: 'Tea Lights', value: 'Tea Lights' },
    { label: 'Sachets', value: 'Wax Sachets' },
    { label: 'Pillars', value: 'Pillar Candles' },
  ];

  const filteredProducts = products.filter(product => {
    const matchesCat =
      selectedCategory === 'ALL' ||
      product.category.toLowerCase().trim() === selectedCategory.toLowerCase().trim();
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div style={{ background: '#080705', minHeight: '100vh', color: '#F5EBDD' }}>
      {/* Dynamic Rotating Announcement Bar */}
      <DynamicAnnouncementBar />

      {/* Header with Live Cart Bag */}
      <header className="header-exact">
        <div className="container header-inner-exact">
          <Link href="/" className="brand-logo-real-wrap">
            <img
              src="/assets/logo/header_brand_logo.png"
              alt="FLAURA Scented Candles"
              className="brand-logo-img-real"
            />
            <div className="brand-logo-text-real">
              <span className="brand-name-real">FLAURA</span>
              <span className="brand-sub-real">SCENTED CANDLES</span>
            </div>
          </Link>

          <nav className="desktop-nav-exact">
            <Link href="/" className="nav-link-exact">Home</Link>
            <Link href="/shop" className="nav-link-exact active">Shop</Link>
            <Link href="/custom-hamper" className="nav-link-exact">Gift Hampers</Link>
            <Link href="/about" className="nav-link-exact">About</Link>
            <Link href="/journal" className="nav-link-exact">Journal</Link>
            <Link href="/contact" className="nav-link-exact">Contact</Link>
          </nav>

          <div className="header-actions-exact" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              onClick={openCart}
              type="button"
              className="header-icon-btn-exact"
              style={{
                position: 'relative',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: '#F5EBDD',
                padding: '6px'
              }}
              aria-label="View Shopping Bag"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#C9A46A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
              </svg>
              <span
                style={{
                  position: 'absolute',
                  top: '-2px',
                  right: '-4px',
                  background: '#C9A46A',
                  color: '#080705',
                  fontSize: '10px',
                  fontWeight: 700,
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Dedicated Shop Catalogue Section */}
      <section className="section-spacing" id="catalogue" style={{ paddingTop: '56px', paddingBottom: '96px' }}>
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span className="reels-dark-kicker">The Complete Sanctuary Atelier</span>
            <h1 className="section-title" style={{ fontSize: '3rem', margin: '14px 0', fontFamily: 'var(--font-display)' }}>
              All 70 <strong>Hand-Poured Creations</strong>
            </h1>
            <p className="section-subtitle" style={{ color: '#B8A896', maxWidth: '640px', margin: '0 auto' }}>
              Mindfully hand-poured in small studio batches across India. Click any candle to view full scent architecture or add directly to bag.
            </p>
          </div>

          {/* Horizontal Single-Line Scrollable Category Carousel */}
          <div className="catalogue-nav-wrap" style={{ marginBottom: '32px' }}>
            <div
              style={{
                width: '100%',
                overflowX: 'auto',
                WebkitOverflowScrolling: 'touch',
                paddingBottom: '8px',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none'
              }}
              className="no-scrollbar"
            >
              <div
                role="tablist"
                style={{
                  display: 'inline-flex',
                  gap: '10px',
                  whiteSpace: 'nowrap',
                  padding: '4px 2px'
                }}
              >
                {categories.map(cat => {
                  if (cat.value === 'HAMPER_LINK') {
                    return (
                      <Link
                        key={cat.value}
                        href="/custom-hamper"
                        className="filter-chip"
                        style={{
                          whiteSpace: 'nowrap',
                          flexShrink: 0,
                          textDecoration: 'none',
                          background: 'rgba(201, 164, 106, 0.15)',
                          border: '1px solid #C9A46A',
                          color: '#C9A46A'
                        }}
                      >
                        {cat.label} <span className="chip-count" style={{ background: '#C9A46A', color: '#080705' }}>Custom</span>
                      </Link>
                    );
                  }

                  const count = cat.value === 'ALL'
                    ? products.length
                    : products.filter(p => p.category.toLowerCase().trim() === cat.value.toLowerCase().trim()).length;
                  const isActive = selectedCategory === cat.value;
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      className={`filter-chip ${isActive ? 'active' : ''}`}
                      onClick={() => setSelectedCategory(cat.value)}
                      style={{
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}
                    >
                      {cat.label} <span className="chip-count">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Search Input & Count Info */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ fontSize: '13px', color: '#C9A46A', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Showing <strong style={{ color: '#F5EBDD' }}>{filteredProducts.length}</strong> Creations Available
              </div>

              <div style={{ position: 'relative', width: '100%', maxWidth: '320px' }}>
                <input
                  type="text"
                  placeholder="Search 70 candles..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    background: '#14110E',
                    border: '1px solid rgba(201, 164, 106, 0.3)',
                    color: '#F5EBDD',
                    padding: '10px 16px',
                    borderRadius: '4px',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>
          </div>

          {/* 70 Products Grid with direct Link to Product Page & Add to Bag */}
          {selectedCategory === 'Gift Hampers' && filteredProducts.length === 0 ? (
            <div
              style={{
                background: '#120F0C',
                border: '1px solid rgba(201, 164, 106, 0.3)',
                borderRadius: '14px',
                padding: '48px 24px',
                textAlign: 'center',
                maxWidth: '560px',
                margin: '24px auto'
              }}
            >
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>🎁</div>
              <h3 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '22px', color: '#F5EBDD', margin: '0 0 8px 0' }}>
                Create Your Bespoke Gift Hamper
              </h3>
              <p style={{ color: '#B8A896', fontSize: '13px', margin: '0 0 20px 0', lineHeight: 1.5 }}>
                Choose our Signature Hamper Bag or Navy Keepsake Box, hand-pick 2 to 6 candles, and personalize with a wax-sealed calligraphy note.
              </p>
              <Link
                href="/custom-hamper"
                style={{
                  display: 'inline-block',
                  background: '#C9A46A',
                  color: '#080705',
                  padding: '12px 24px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  textDecoration: 'none'
                }}
              >
                Open Gift Hamper Studio &rarr;
              </Link>
            </div>
          ) : (
          <div className="product-grid">
            {filteredProducts.map(product => (
              <div key={product.id} className="product-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Link
                  href={`/product/${product.slug || product.id}`}
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  <div className="product-thumb-wrap">
                    <img
                      src={
                        product.primary_rel.startsWith('/uploads') || product.primary_rel.startsWith('http')
                          ? product.primary_rel
                          : `/products/${product.primary_rel}`
                      }
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="product-thumb-img"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/assets/reference_crops/ref_col_floral_hd.webp';
                      }}
                    />
                    {product.discount_tag && (
                      <div className="product-badge-wrap">
                        <span className="badge-sale">
                          {product.discount_tag}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="product-info" style={{ padding: '16px 20px 8px 20px' }}>
                    <span className="product-cat-label">{product.category}</span>
                    <h3 className="product-name" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {product.name}
                    </h3>

                    <div className="product-pricing" style={{ margin: '8px 0' }}>
                      <span className="price-current">₹{product.price}</span>
                      {product.original_price > product.price && (
                        <span className="price-original">₹{product.original_price}</span>
                      )}
                    </div>
                  </div>
                </Link>

                {/* Single Action: Buy via WhatsApp (Auto Add to Bag & Open Checkout) */}
                <div style={{ padding: '0 20px 20px 20px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      addToCart({
                        id: product.id,
                        productId: product.id,
                        sku: product.sku,
                        name: product.name,
                        slug: product.slug,
                        price: product.price,
                        original_price: product.original_price,
                        primary_rel: product.primary_rel,
                        category: product.category
                      });
                      openCart();
                    }}
                    style={{
                      width: '100%',
                      background: '#25D366',
                      color: '#080705',
                      border: 'none',
                      padding: '11px 16px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: '0 4px 14px rgba(37, 211, 102, 0.25)',
                      transition: 'transform 0.2s ease'
                    }}
                  >
                    <span>💬 Buy via WhatsApp</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer-exact">
        <div className="container footer-exact-inner">
          <div className="footer-exact-left">
            <Link href="/" className="brand-logo-real-wrap">
              <img
                src="/assets/logo/header_brand_logo.png"
                alt="FLAURA Scented Candles"
                className="brand-logo-img-real"
                style={{ width: '38px', height: '38px' }}
              />
              <div className="brand-logo-text-real">
                <span className="brand-name-real" style={{ fontSize: '16px' }}>FLAURA</span>
                <span className="brand-sub-real" style={{ fontSize: '7.5px' }}>SCENTED CANDLES</span>
              </div>
            </Link>
          </div>

          <nav className="footer-exact-nav">
            <Link href="/shop">Shop</Link>
            <Link href="/about">About</Link>
            <Link href="/journal">Journal</Link>
            <Link href="/shipping-policy">Shipping</Link>
            <Link href="/refund-policy">Refund Policy</Link>
            <Link href="/privacy-policy">Privacy</Link>
            <Link href="/cookie-policy">Cookies</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/copyright">Copyright</Link>
            <Link href="/contact">Contact</Link>
          </nav>

          <div className="footer-exact-right">
            <span>Light up your moments. &hearts;</span>
          </div>
        </div>

        <div className="footer-credit-strip">
          <div>
            &copy; 2026 FLAURA Atelier &bull; All Rights Reserved
          </div>
          <div>
            Designed &amp; Developed with &#9829; by <a href="https://tusharlabs.in" target="_blank" rel="noopener" className="footer-credit-agency"><strong>tusharlabs.in</strong></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
