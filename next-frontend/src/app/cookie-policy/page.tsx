import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import GlobalNavbar from '@/components/GlobalNavbar';
import Footer from '@/components/Footer';
import styles from '@/components/LegalPolicy.module.css';

export const metadata: Metadata = {
  title: 'Cookie Policy | FLAURA Scented Candles',
  description:
    'Cookie and browser storage policy for FLAURA Scented Candles, compliant with India DPDP Act 2023.',
};

export default function CookiePolicyPage() {
  return (
    <div className={styles.page}>
      <GlobalNavbar />
      <main className={styles.main}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>
            Legal &amp; Browser Preferences
          </p>
          <h1 className={styles.title}>
            Cookie Policy
          </h1>
          <p className={styles.subtitle}>
            Last Updated: December 2026 &bull; FLAURA Scented Candles (India)
          </p>
        </div>

        <div className={styles.content}>
          <section>
            <h2 className={styles.sectionTitle}>1. What Are Cookies &amp; Local Storage?</h2>
            <p className={styles.paragraph}>
              Cookies and browser local storage are small text files stored on your device when you visit{' '}
              <strong>FLAURA Scented Candles</strong>. They help keep your shopping bag intact, remember your
              policy preferences, and ensure secure checkout.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>2. Types of Storage We Use</h2>
            <ul className={styles.list}>
              <li>
                <strong>Essential Functional Storage (Strictly Necessary):</strong> Used to preserve your
                selected candles and custom hampers in your shopping bag (<code className={styles.code}>localStorage</code>), your policy
                consent choice, and secure admin session tokens (<code className={styles.code}>HttpOnly</code> cookie on the admin portal).
              </li>
              <li>
                <strong>Payment Security (Razorpay):</strong> When you choose online payment, Razorpay may set
                essential security/fraud-prevention cookies required to complete UPI, card, or net-banking
                verification safely.
              </li>
              <li>
                <strong>No Invasive Ad-Tracking:</strong> We do not sell your personal browsing data to
                third-party advertising brokers.
              </li>
            </ul>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>3. Managing Your Preferences</h2>
            <p className={styles.paragraph}>
              You can accept all store policies or choose essential-only storage via our consent banner, and you
              can clear or block cookies anytime from your browser settings. Please note that disabling essential
              storage may prevent your shopping bag from saving items between pages.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>4. Related Policies</h2>
            <div className={styles.relatedLinks}>
              <Link href="/privacy-policy" className={styles.inlineLink}>Privacy Policy (DPDP 2023)</Link>
              <Link href="/refund-policy" className={styles.inlineLink}>100% Non-Refundable Policy</Link>
              <Link href="/shipping-policy" className={styles.inlineLink}>Shipping Policy</Link>
              <Link href="/terms" className={styles.inlineLink}>Terms &amp; Conditions</Link>
              <Link href="/copyright" className={styles.inlineLink}>Copyright Notice</Link>
            </div>
          </section>

          <div className={styles.backWrap}>
            <Link href="/shop" className={styles.backLink}>
              &larr; Return to Shop
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
