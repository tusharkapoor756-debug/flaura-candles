'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    cityPincode: '',
    need: 'A single candle order',
    message: ''
  });

  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const faqs = [
    {
      q: 'How do I place an order?',
      a: 'You can explore our 70 creations on the Shop page and tap "Buy via WhatsApp", or send a message directly with the candles you would like. We confirm your fragrance notes and share studio dispatch details instantly.'
    },
    {
      q: 'Do you offer custom wedding favours and bespoke corporate hampers?',
      a: 'Yes. We specialise in personalised wax stamps, customized botanical note cards, and bespoke vessel selections for celebrations and corporate gifting. Please message us on WhatsApp with your event date and quantity.'
    },
    {
      q: 'What is your shipping timeline and policy?',
      a: 'All orders above ₹999 qualify for complimentary pan-India shipping. Because every candle is hand-poured in small numbered batches, dispatch takes 24-48 hours and arrives within 3-5 business days in shock-absorbent luxury packaging.'
    },
    {
      q: 'Why 100% botanical soy wax instead of paraffin?',
      a: 'Pure soy wax is non-toxic, pet-safe, burns 40-50% slower, and releases no harmful black soot into your sanctuary compared to commercial paraffin.'
    }
  ];

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = `Hello Flaura Studio!\n\n• Name: ${formData.name}\n• City & Pincode: ${formData.cityPincode}\n• Need: ${formData.need}\n• Details: ${formData.message}\n\nPlease let me know availability!`;
    window.open(`https://wa.me/919999217589?text=${encodeURIComponent(msg)}`, '_blank');
  };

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
            <Link href="/journal" className="nav-link-exact">Journal</Link>
            <Link href="/contact" className="nav-link-exact active">Contact</Link>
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
            Direct Studio Line
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.4rem, 4vw, 3.5rem)', color: '#F5EBDD', fontWeight: 400, lineHeight: 1.15, marginBottom: '16px' }}>
            Talk to the people who pour it.
          </h1>
          <p style={{ color: '#B8A896', fontSize: '15px', lineHeight: 1.7, maxWidth: '640px', margin: '0 auto' }}>
            No ticket number, no bots. Messages reach the studio directly and are usually answered within the hour between 10am and 8pm IST.
          </p>
        </div>
      </section>

      {/* Main Section */}
      <main className="container" style={{ padding: '80px 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '48px', alignItems: 'start' }}>
          {/* Enquiry Form */}
          <div style={{ background: '#14110E', border: '1px solid rgba(201, 164, 106, 0.22)', borderRadius: '8px', padding: '36px', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', color: '#F5EBDD', marginBottom: '8px', fontWeight: 500 }}>
              Send an enquiry
            </h2>
            <p style={{ fontSize: '13px', color: '#B8A896', marginBottom: '28px' }}>
              Fill this, and we will continue directly on WhatsApp in one tap.
            </p>

            <form onSubmit={handleSendWhatsApp} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#C9A46A', fontWeight: 600, marginBottom: '8px' }}>
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Radhika Sharma"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  style={{
                    width: '100%',
                    background: '#080705',
                    border: '1px solid rgba(201, 164, 106, 0.25)',
                    color: '#F5EBDD',
                    padding: '12px 16px',
                    borderRadius: '4px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#C9A46A', fontWeight: 600, marginBottom: '8px' }}>
                  City &amp; Pincode *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mumbai, 400018"
                  value={formData.cityPincode}
                  onChange={e => setFormData({ ...formData, cityPincode: e.target.value })}
                  style={{
                    width: '100%',
                    background: '#080705',
                    border: '1px solid rgba(201, 164, 106, 0.25)',
                    color: '#F5EBDD',
                    padding: '12px 16px',
                    borderRadius: '4px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#C9A46A', fontWeight: 600, marginBottom: '8px' }}>
                  What do you need?
                </label>
                <select
                  value={formData.need}
                  onChange={e => setFormData({ ...formData, need: e.target.value })}
                  style={{
                    width: '100%',
                    background: '#080705',
                    border: '1px solid rgba(201, 164, 106, 0.25)',
                    color: '#F5EBDD',
                    padding: '12px 16px',
                    borderRadius: '4px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                >
                  <option value="A single candle order">A single candle order</option>
                  <option value="A gift hamper">A gift hamper</option>
                  <option value="Bulk or corporate gifting">Bulk or corporate gifting</option>
                  <option value="Wedding or event favours">Wedding or event favours</option>
                  <option value="Custom / personalised candles">Custom / personalised candles</option>
                  <option value="Question about an existing order">Question about an existing order</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#C9A46A', fontWeight: 600, marginBottom: '8px' }}>
                  Tell us more (Optional)
                </label>
                <textarea
                  rows={4}
                  placeholder="Specific fragrances, required delivery date, or special message..."
                  value={formData.message}
                  onChange={e => setFormData({ ...formData, message: e.target.value })}
                  style={{
                    width: '100%',
                    background: '#080705',
                    border: '1px solid rgba(201, 164, 106, 0.25)',
                    color: '#F5EBDD',
                    padding: '12px 16px',
                    borderRadius: '4px',
                    fontSize: '14px',
                    outline: 'none'
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  background: '#C9A46A',
                  color: '#080705',
                  fontWeight: 600,
                  fontSize: '12px',
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  padding: '14px',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  marginTop: '10px',
                  transition: 'background 0.2s ease'
                }}
              >
                Send on WhatsApp &rarr;
              </button>
            </form>
          </div>

          {/* Right Column: Reach Us Cards & Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div style={{ background: '#14110E', border: '1px solid rgba(201, 164, 106, 0.22)', borderRadius: '8px', padding: '36px', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', color: '#F5EBDD', marginBottom: '24px', fontWeight: 500 }}>
                Reach us
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ background: '#080705', border: '1px solid rgba(201, 164, 106, 0.15)', borderRadius: '6px', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#F5EBDD', fontWeight: 600, marginBottom: '4px' }}>WhatsApp</h3>
                    <p style={{ fontSize: '12.5px', color: '#B8A896', marginBottom: '6px' }}>Fastest way to order &amp; inquire</p>
                    <p style={{ fontSize: '14px', color: '#C9A46A', fontWeight: 600 }}>+91 99992 17589</p>
                  </div>
                  <a
                    href="https://wa.me/919999217589"
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      background: 'rgba(201, 164, 106, 0.15)',
                      border: '1px solid rgba(201, 164, 106, 0.3)',
                      color: '#C9A46A',
                      fontSize: '11px',
                      fontWeight: 600,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      padding: '8px 16px',
                      borderRadius: '4px',
                      textDecoration: 'none'
                    }}
                  >
                    Start Chat
                  </a>
                </div>

                <div style={{ background: '#080705', border: '1px solid rgba(201, 164, 106, 0.15)', borderRadius: '6px', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#F5EBDD', fontWeight: 600, marginBottom: '4px' }}>Instagram</h3>
                    <p style={{ fontSize: '12.5px', color: '#B8A896', marginBottom: '6px' }}>Every new batch goes up here first</p>
                    <p style={{ fontSize: '14px', color: '#C9A46A', fontWeight: 600 }}>@flaura_co</p>
                  </div>
                  <a
                    href="https://instagram.com/flaura_co"
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      background: 'rgba(201, 164, 106, 0.15)',
                      border: '1px solid rgba(201, 164, 106, 0.3)',
                      color: '#C9A46A',
                      fontSize: '11px',
                      fontWeight: 600,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      padding: '8px 16px',
                      borderRadius: '4px',
                      textDecoration: 'none'
                    }}
                  >
                    Visit Page
                  </a>
                </div>

                <div style={{ background: '#080705', border: '1px solid rgba(201, 164, 106, 0.15)', borderRadius: '6px', padding: '20px' }}>
                  <h3 style={{ fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#F5EBDD', fontWeight: 600, marginBottom: '4px' }}>Studio &amp; Shipping</h3>
                  <p style={{ fontSize: '13px', color: '#F5EBDD', fontWeight: 500, lineHeight: 1.6, marginBottom: '6px' }}>59, Govind Park, Near Jagat Puri, Delhi - 110051, India</p>
                  <p style={{ fontSize: '13px', color: '#B8A896', lineHeight: 1.6 }}>Poured to order in Delhi. We dispatch pan-India in custom damage-proof packaging.</p>
                  <h4 style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#C9A46A', fontWeight: 600, marginTop: '14px', marginBottom: '4px' }}>Operating Hours</h4>
                  <p style={{ fontSize: '13px', color: '#B8A896' }}>Monday to Saturday, 10am to 8pm IST. Sunday inquiries are answered Monday morning.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <section style={{ marginTop: '80px', paddingTop: '60px', borderTop: '1px solid rgba(201, 164, 106, 0.22)' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <span className="reels-dark-kicker" style={{ display: 'block', marginBottom: '12px' }}>Before You Ask</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', color: '#F5EBDD', fontWeight: 400 }}>
              Shipping, Orders &amp; FAQ
            </h2>
          </div>

          <div style={{ maxWidth: '840px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                style={{
                  background: '#14110E',
                  border: '1px solid rgba(201, 164, 106, 0.2)',
                  borderRadius: '6px',
                  overflow: 'hidden'
                }}
              >
                <button
                  type="button"
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  style={{
                    width: '100%',
                    padding: '20px 24px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'none',
                    border: 'none',
                    color: '#F5EBDD',
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.1rem',
                    textAlign: 'left',
                    cursor: 'pointer'
                  }}
                >
                  <span>{faq.q}</span>
                  <span style={{ color: '#C9A46A', fontSize: '1.4rem' }}>
                    {activeFaq === idx ? '−' : '+'}
                  </span>
                </button>
                {activeFaq === idx && (
                  <div style={{ padding: '0 24px 20px', color: '#B8A896', fontSize: '14px', lineHeight: 1.7, borderTop: '1px solid rgba(201, 164, 106, 0.1)', paddingTop: '16px' }}>
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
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
