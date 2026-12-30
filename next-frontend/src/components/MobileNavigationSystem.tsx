'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';

export default function MobileNavigationSystem() {
  const pathname = usePathname();
  const { openCart, cartCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  // Hook into the existing header's #mobileMenuOpenBtn on pages
  React.useEffect(() => {
    if (pathname && pathname.startsWith('/admin')) {
      return;
    }
    const handleToggleClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('#mobileMenuOpenBtn, .nav-toggle-btn');
      if (target) {
        e.preventDefault();
        setMenuOpen(true);
      }
    };
    document.addEventListener('click', handleToggleClick);
    return () => document.removeEventListener('click', handleToggleClick);
  }, [pathname]);

  // Never render the public customer dock inside /admin
  if (pathname && pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      {/* 1. Mobile Fixed Bottom Dock */}
      <div className="flaura-mobile-dock">
        <Link
          href="/"
          className={`flaura-dock-btn ${pathname === '/' ? 'active' : ''}`}
        >
          <svg className="dock-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          <span className="flaura-dock-label">Home</span>
        </Link>

        <Link
          href="/shop"
          className={`flaura-dock-btn ${pathname === '/shop' ? 'active' : ''}`}
        >
          <svg className="dock-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
            <polyline points="2 17 12 22 22 17"></polyline>
            <polyline points="2 12 12 17 22 12"></polyline>
          </svg>
          <span className="flaura-dock-label">Shop</span>
        </Link>

        <button
          onClick={openCart}
          type="button"
          className="flaura-dock-btn"
          aria-label="Open Shopping Bag"
        >
          <div style={{ position: 'relative' }}>
            <svg className="dock-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            {cartCount > 0 && <span className="flaura-dock-badge">{cartCount}</span>}
          </div>
          <span className="flaura-dock-label">Bag</span>
        </button>

        <a
          href="https://wa.me/919999217589?text=Hello%20Flaura,%20I%20would%20like%20to%20inquire%20about%20candles"
          target="_blank"
          rel="noreferrer"
          className="flaura-dock-btn"
        >
          <svg className="dock-svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
          </svg>
          <span className="flaura-dock-label">Chat</span>
        </a>
      </div>

      {/* 2. Luxury Slide-Over Side Drawer Navigation */}
      <div className={`flaura-mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <div className="flaura-mobile-backdrop" onClick={() => setMenuOpen(false)} />
        <div className="flaura-mobile-panel">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(201, 164, 106, 0.2)', paddingBottom: '16px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img
                  src="/assets/logo/header_brand_logo.png"
                  alt="FLAURA"
                  style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1px solid #C9A46A' }}
                />
                <div>
                  <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '15px', letterSpacing: '0.12em', color: '#F5EBDD', fontWeight: 700 }}>
                    FLAURA
                  </div>
                  <div style={{ fontSize: '8px', letterSpacing: '0.15em', color: '#C9A46A', textTransform: 'uppercase' }}>
                    Scented Candles
                  </div>
                </div>
              </div>
              <button
                onClick={() => setMenuOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#C9A46A', fontSize: '20px', cursor: 'pointer', padding: '4px' }}
              >
                ✕
              </button>
            </div>

            <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {[
                { label: 'Home', href: '/' },
                { label: 'Complete Shop (70 Creations)', href: '/shop' },
                { label: '🎁 Gift Hampers', href: '/custom-hamper' },
                { label: 'Studio Reels', href: '/#reels' },
                { label: 'About Atelier', href: '/about' },
                { label: 'The Journal', href: '/journal' },
                { label: 'Contact Studio', href: '/contact' }
              ].map(item => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: '6px',
                    color: pathname === item.href ? '#C9A46A' : '#F5EBDD',
                    textDecoration: 'none',
                    fontSize: '13px',
                    fontFamily: 'Playfair Display, Georgia, serif',
                    letterSpacing: '0.04em',
                    background: pathname === item.href ? 'rgba(201, 164, 106, 0.1)' : 'transparent',
                    borderLeft: pathname === item.href ? '2px solid #C9A46A' : '2px solid transparent'
                  }}
                >
                  <span>{item.label}</span>
                  <span style={{ fontSize: '12px', opacity: 0.5 }}>&rarr;</span>
                </Link>
              ))}
            </nav>
          </div>

          <div style={{ borderTop: '1px solid rgba(201, 164, 106, 0.15)', paddingTop: '16px' }}>
            <div style={{ fontSize: '10px', color: '#B8A896', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>
              Direct Studio Line
            </div>
            <a
              href="https://wa.me/919999217589"
              target="_blank"
              rel="noreferrer"
              style={{
                display: 'block',
                background: '#25D366',
                color: '#080705',
                textAlign: 'center',
                padding: '10px',
                borderRadius: '6px',
                fontWeight: 700,
                fontSize: '11px',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                textDecoration: 'none'
              }}
            >
              💬 WhatsApp Concierge
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
