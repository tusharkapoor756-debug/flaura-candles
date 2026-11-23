'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';

export default function GlobalNavbar() {
  const { openCart, cartCount } = useCart();

  return (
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
          <Link href="/about" className="nav-link-exact">About</Link>
          <Link href="/journal" className="nav-link-exact">Journal</Link>
          <Link href="/contact" className="nav-link-exact">Contact</Link>
        </nav>

        <div className="header-actions-exact" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {/* Cart Bag Icon with Live Badge */}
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
              display: 'flex',
              alignItems: 'center',
              padding: '6px'
            }}
            aria-label="View Shopping Bag"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#C9A46A"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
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
                justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(0,0,0,0.4)'
              }}
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
