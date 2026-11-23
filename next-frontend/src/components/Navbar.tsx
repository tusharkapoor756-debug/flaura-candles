import React from 'react';
import Link from 'next/link';

interface NavbarProps {
  activePage?: 'home' | 'shop' | 'about' | 'journal' | 'contact' | 'admin';
  cartCount?: number;
  onOpenCart?: () => void;
}

export default function Navbar({ activePage = 'home', cartCount = 0, onOpenCart }: NavbarProps) {
  return (
    <>
      {/* 1. Exact Announcement Bar */}
      <div className="announcement-bar-exact">
        <div className="container text-center">
          <span className="announcement-text-exact">✦ Free Shipping on Orders Above ₹999</span>
        </div>
      </div>

      {/* 2. Exact Header Lockup */}
      <header className="header-exact">
        <div className="container header-inner-exact">
          {/* Authentic FLAURA Brand Logo Lockup */}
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

          {/* Center Desktop Navigation Links */}
          <nav className="desktop-nav-exact">
            <Link
              href="/"
              className={`nav-link-exact ${activePage === 'home' ? 'active' : ''}`}
            >
              Home
            </Link>
            <Link
              href="/shop"
              className={`nav-link-exact ${activePage === 'shop' ? 'active' : ''}`}
            >
              Shop
            </Link>
            <Link
              href="/about"
              className={`nav-link-exact ${activePage === 'about' ? 'active' : ''}`}
            >
              About
            </Link>
            <Link
              href="/journal"
              className={`nav-link-exact ${activePage === 'journal' ? 'active' : ''}`}
            >
              Journal
            </Link>
            <Link
              href="/contact"
              className={`nav-link-exact ${activePage === 'contact' ? 'active' : ''}`}
            >
              Contact
            </Link>
          </nav>

          {/* Right Header Actions */}
          <div className="header-actions-exact">
            <Link
              href="/admin"
              className="text-xs uppercase tracking-widest text-[#C9A46A] border border-[#C9A46A]/40 px-3 py-1.5 rounded hover:bg-[#C9A46A] hover:text-black transition-all"
            >
              Admin Portal
            </Link>

            {onOpenCart && (
              <button
                className="header-icon-btn-exact bag-btn-exact"
                onClick={onOpenCart}
                aria-label="Shopping Bag"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
                <span className="cart-pill-exact">{cartCount}</span>
              </button>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
