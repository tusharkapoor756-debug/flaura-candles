import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import GlobalNavbar from '@/components/GlobalNavbar';
import Footer from '@/components/Footer';
import styles from '@/components/LegalPolicy.module.css';

export const metadata: Metadata = {
  title: 'Terms & Conditions | FLAURA Scented Candles',
  description:
    'Terms and Conditions governing purchases and use of FLAURA Scented Candles website.',
};

export default function TermsPage() {
  return (
    <div className={styles.page}>
      <GlobalNavbar />
      <main className={styles.main}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>
            Legal Agreement
          </p>
          <h1 className={styles.title}>
            Terms &amp; Conditions
          </h1>
          <p className={styles.subtitle}>
            FLAURA Scented Candles &bull; 59, Govind Park, Near Jagat Puri, Delhi - 110051, India
          </p>
        </div>

        <div className={styles.content}>
          <section>
            <h2 className={styles.sectionTitle}>1. Acceptance of Terms</h2>
            <p className={styles.paragraph}>
              By accessing or placing an order on <strong>FLAURA Scented Candles</strong>, you agree to be bound by these Terms &amp; Conditions, our{' '}
              <Link href="/privacy-policy" className={styles.inlineLink}>Privacy Policy</Link>,{' '}
              <Link href="/refund-policy" className={styles.inlineLink}>100% Non-Refundable Policy</Link>, and{' '}
              <Link href="/shipping-policy" className={styles.inlineLink}>Shipping Policy</Link>.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>2. Handcrafted Botanical Variations</h2>
            <p className={styles.paragraph}>
              Our candles are hand-poured using 100% natural soy wax and botanical pigments. Slight natural variations in wax frosting, color tone, or floral placement are hallmarks of authentic handcrafted artistry and do not constitute defects.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>3. Pricing &amp; Payments</h2>
            <p className={styles.paragraph}>
              All prices are listed in Indian Rupees (INR). Optional packaging upgrades (such as Gift Packaging for single items or Keepsake Box upgrades for Gift Hampers) are clearly displayed prior to checkout. Payments are accepted via Razorpay or WhatsApp Concierge / UPI.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>4. All Sales Final</h2>
            <p className={styles.paragraph}>
              As detailed in our <Link href="/refund-policy" className={styles.inlineLink}>Refund Policy</Link>, all orders are <strong>100% non-refundable, non-returnable, and non-cancellable</strong> once confirmed.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>5. Candle Safety</h2>
            <p className={styles.paragraph}>
              Always burn candles on a heat-resistant surface, trim wicks to 5mm before lighting, keep away from drafts, children, and pets, and never leave a burning candle unattended.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>6. Governing Law &amp; Jurisdiction</h2>
            <p className={styles.paragraph}>
              These terms are governed by the laws of India, and any disputes shall be subject to the exclusive jurisdiction of the courts in <strong>Delhi, India</strong>.
            </p>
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
