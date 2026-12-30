'use client';

import React from 'react';
import Link from 'next/link';

export default function JournalPage() {
  const articles = [
    {
      id: 'botanical-soy-wax-benefits',
      title: 'The Art of Mindful Living: Why Pure Soy Wax Matters',
      category: 'Candle Care & Wellness',
      date: 'November 18, 2026',
      readTime: '4 min read',
      excerpt: 'Unlike paraffin candles derived from petroleum, pure soy wax burns cleaner, slower, and releases no harsh soot into your sanctuary.',
      image: '/assets/reference_crops/ref_col_jar_hd.webp'
    },
    {
      id: 'scent-layering-home',
      title: 'A Guide to Scent Layering Across Living Spaces',
      category: 'Fragrance Architecture',
      date: 'November 12, 2026',
      readTime: '6 min read',
      excerpt: 'From refreshing floral top notes in your foyer to grounding sandalwood and amber in the master suite—how to curate an olfactory sanctuary.',
      image: '/assets/reference_crops/story_candle_hd.webp'
    },
    {
      id: 'bespoke-wedding-favors',
      title: 'Curating Unforgettable Wedding Favors & Bespoke Hampers',
      category: 'Custom Gifting',
      date: 'October 29, 2026',
      readTime: '5 min read',
      excerpt: 'How personalised luxury scented hampers create cherished memories for your guests, handcrafted with customised seal cards and botanical elements.',
      image: '/assets/reference_crops/gifting_boxes_hd.webp'
    }
  ];

  return (
    <div style={{ background: '#080705', minHeight: '100vh', color: '#F5EBDD' }}>
      {/* Announcement Bar */}
      <div className="announcement-bar-exact">
        <div className="container text-center">
          <span className="announcement-text-exact">✦ Free Shipping on Orders Above ₹999</span>
        </div>
      </div>

      {/* Header */}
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
            <Link href="/shop" className="nav-link-exact">Shop</Link>
            <Link href="/custom-hamper" className="nav-link-exact">Gift Hampers</Link>
            <Link href="/about" className="nav-link-exact">About</Link>
            <Link href="/journal" className="nav-link-exact active">Journal</Link>
            <Link href="/contact" className="nav-link-exact">Contact</Link>
          </nav>

          <div className="header-actions-exact">
            <a
              href="https://wa.me/919999217589?text=Hello%20Flaura,%20I%20would%20like%20to%20inquire%20about%20my%20order"
              target="_blank"
              rel="noopener"
              className="header-icon-btn-exact"
              aria-label="Customer Account Concierge"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </a>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section style={{ padding: '80px 0 60px', textAlign: 'center', borderBottom: '1px solid rgba(201, 164, 106, 0.22)', background: '#0b0a08' }}>
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <span className="reels-dark-kicker" style={{ display: 'block', marginBottom: '14px' }}>
            The Sanctuary Journal
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.4rem, 4vw, 3.5rem)', color: '#F5EBDD', fontWeight: 400, lineHeight: 1.15, marginBottom: '16px' }}>
            Stories of Craft, Fragrance &amp; Mindful Living
          </h1>
          <p style={{ color: '#B8A896', fontSize: '15px', lineHeight: 1.7, maxWidth: '640px', margin: '0 auto' }}>
            Discover artisanal candle care, botanical secrets, scent pairing guides, and glimpses into the Flaura pouring studio.
          </p>
        </div>
      </section>

      {/* Articles Grid */}
      <main className="container" style={{ padding: '80px 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '32px' }}>
          {articles.map(article => (
            <article
              key={article.id}
              style={{
                background: '#14110E',
                border: '1px solid rgba(201, 164, 106, 0.22)',
                borderRadius: '8px',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                transition: 'all 0.3s ease',
                boxShadow: '0 10px 30px rgba(0,0,0,0.4)'
              }}
            >
              {/* Image Frame */}
              <div style={{ position: 'relative', width: '100%', height: '240px', overflow: 'hidden' }}>
                <img
                  src={article.image}
                  alt={article.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    top: '14px',
                    left: '14px',
                    background: 'rgba(8, 7, 5, 0.85)',
                    backdropFilter: 'blur(4px)',
                    color: '#C9A46A',
                    fontSize: '10px',
                    fontWeight: 600,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    padding: '6px 12px',
                    border: '1px solid rgba(201, 164, 106, 0.3)',
                    borderRadius: '3px'
                  }}
                >
                  {article.category}
                </span>
              </div>

              {/* Text Body */}
              <div style={{ padding: '28px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#8E7D6D', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '14px' }}>
                    <span>{article.date}</span>
                    <span>{article.readTime}</span>
                  </div>

                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', color: '#F5EBDD', fontWeight: 500, lineHeight: 1.35, marginBottom: '14px' }}>
                    {article.title}
                  </h2>

                  <p style={{ color: '#B8A896', fontSize: '13.5px', lineHeight: 1.65, fontWeight: 300, marginBottom: '24px' }}>
                    {article.excerpt}
                  </p>
                </div>

                <div style={{ borderTop: '1px solid rgba(201, 164, 106, 0.15)', paddingTop: '16px' }}>
                  <span style={{ color: '#C9A46A', fontSize: '11px', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    Read Article &rarr;
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="footer-exact">
        <div className="container footer-exact-inner">
          <div className="footer-exact-left">
            <Link href="/" className="brand-logo-real-wrap">
              <img
                src="/assets/logo/header_brand_logo.png"
                alt="FLAURA"
                className="brand-logo-img-real"
                style={{ width: '38px', height: '38px' }}
              />
              <div className="brand-logo-text-real">
                <span className="brand-name-real" style={{ fontSize: '16px' }}>FLAURA</span>
                <span className="brand-sub-real" style={{ fontSize: '7.5px' }}>SCENTED CANDLES</span>
              </div>
            </Link>
            <p className="footer-exact-tagline">
              Handcrafted luxury soy candles, custom wedding hampers and corporate gift sets. Poured with devotion in India.
            </p>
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
