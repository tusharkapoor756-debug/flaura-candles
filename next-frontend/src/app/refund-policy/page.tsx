import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import GlobalNavbar from '@/components/GlobalNavbar';
import Footer from '@/components/Footer';
import styles from '@/components/LegalPolicy.module.css';

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy | FLAURA Scented Candles',
  description:
    'Strict 100% Non-Refundable, No Replacement & No Cancellation Policy — All Sales Final at FLAURA Scented Candles.',
};

export default function RefundPolicyPage() {
  return (
    <div className={styles.page}>
      <GlobalNavbar />
      <main className={styles.main}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>
            Store Policy
          </p>
          <h1 className={styles.title}>
            Refund, Replacement &amp; Cancellation Policy
          </h1>
          <p className={styles.subtitle}>
            Strict 100% Non-Refundable Policy &bull; All Sales Final
          </p>
        </div>

        <div className={styles.content}>
          <div className={styles.calloutHighlight}>
            <h2 className={styles.calloutTitle}>
              100% Non-Refundable &bull; No Returns &bull; No Replacements
            </h2>
            <p className={styles.paragraph}>
              Every FLAURA candle and bespoke gift hamper is <strong>hand-poured and personalized to order</strong> in small batches at our studio in Delhi, India. Because of the artisanal, made-to-order, and hygienic nature of scented botanical soy wax creations, <strong>all sales are 100% final</strong>.
            </p>
          </div>

          <section>
            <h2 className={styles.sectionTitle}>1. No Refunds</h2>
            <p className={styles.paragraph}>
              Once an order is placed and confirmed (via Razorpay online payment or WhatsApp Concierge / UPI), <strong>no monetary refunds</strong> (full or partial) will be issued under any circumstances, including change of mind, scent preference, or incorrect address provided by the buyer.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>2. No Replacements or Exchanges</h2>
            <p className={styles.paragraph}>
              We do not offer exchanges, returns, or replacements. Every order undergoes multi-layer protective cushioning and quality inspection prior to dispatch.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>3. No Cancellations</h2>
            <p className={styles.paragraph}>
              Orders enter our pouring and personalization queue immediately upon confirmation. Accordingly, orders cannot be cancelled or modified after placement.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>4. Concierge Support</h2>
            <p className={styles.paragraph}>
              Before placing your order, please verify your fragrance choice, packaging selection, delivery address, and PIN code carefully. For any pre-order assistance, contact our Delhi studio concierge at{' '}
              <strong>flaurascentedcandles@gmail.com</strong> or WhatsApp <strong>+91 99992 17589</strong>.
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
