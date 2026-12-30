import React from 'react';
import Link from 'next/link';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.grid}>
        <div className={styles.brandCol}>
          <div className={styles.brandRow}>
            <img
              src="/assets/logo/header_brand_logo.png"
              alt="FLAURA"
              className={styles.logo}
            />
            <div className={styles.brandText}>
              <span className={styles.brandName}>
                FLAURA
              </span>
              <span className={styles.brandSub}>
                SCENTED CANDLES
              </span>
            </div>
          </div>
          <p className={styles.brandDesc}>
            Handcrafted luxury soy candles, custom wedding hampers and corporate gift sets. Poured with devotion in India.
          </p>
        </div>

        <div>
          <h4 className={styles.heading}>Quick Navigation</h4>
          <ul className={styles.navList}>
            <li><Link href="/" className={styles.link}>Home</Link></li>
            <li><Link href="/shop" className={styles.link}>Shop All Candles</Link></li>
            <li><Link href="/custom-hamper" className={styles.link}>Gift Hampers</Link></li>
            <li><Link href="/about" className={styles.link}>Our Studio Story</Link></li>
            <li><Link href="/journal" className={styles.link}>Sanctuary Journal</Link></li>
            <li><Link href="/contact" className={styles.link}>Contact &amp; Support</Link></li>
            <li><Link href="/admin" className={styles.link}>Admin Portal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className={styles.heading}>Policies &amp; Concierge</h4>
          <ul className={styles.policyList}>
            <li><Link href="/privacy-policy" className={styles.link}>Privacy Policy (DPDP 2023)</Link></li>
            <li><Link href="/cookie-policy" className={styles.link}>Cookie Policy</Link></li>
            <li><Link href="/refund-policy" className={styles.link}>100% Non-Refundable Policy</Link></li>
            <li><Link href="/shipping-policy" className={styles.link}>Shipping Policy</Link></li>
            <li><Link href="/terms" className={styles.link}>Terms &amp; Conditions</Link></li>
            <li><Link href="/copyright" className={styles.link}>Copyright Notice</Link></li>
          </ul>
          <p className={styles.contactLine}>59, Govind Park, Near Jagat Puri, Delhi - 110051, India</p>
          <p className={styles.contactLine}>WhatsApp: +91 99992 17589</p>
          <p className={styles.contactLast}>Email: flaurascentedcandles@gmail.com</p>
          <a
            href="https://wa.me/919999217589"
            target="_blank"
            rel="noreferrer"
            className={styles.whatsappBtn}
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>
      <div className={styles.bottom}>
        © 2026 FLAURA Scented Candles. All rights reserved. Handcrafted botanical sanctuary.
      </div>
    </footer>
  );
}
