import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import GlobalNavbar from '@/components/GlobalNavbar';
import Footer from '@/components/Footer';
import styles from '@/components/LegalPolicy.module.css';

export const metadata: Metadata = {
  title: 'Shipping Policy | FLAURA Scented Candles',
  description:
    'Pan-India shipping details, dispatch timelines, and complimentary shipping above ₹999 from FLAURA Scented Candles, Delhi.',
};

export default function ShippingPolicyPage() {
  return (
    <div className={styles.page}>
      <GlobalNavbar />
      <main className={styles.main}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>
            Logistics &amp; Dispatch
          </p>
          <h1 className={styles.title}>
            Shipping &amp; Delivery Policy
          </h1>
          <p className={styles.subtitle}>
            Dispatched from Delhi, India &bull; Pan-India Courier Coverage
          </p>
        </div>

        <div className={styles.content}>
          <section>
            <h2 className={styles.sectionTitle}>1. Processing &amp; Pouring Time</h2>
            <p className={styles.paragraph}>
              All FLAURA candles and custom hampers are hand-poured in small batches at our studio in <strong>Delhi, India</strong>. Orders typically require <strong>1–2 business days</strong> for curing, quality checks, and cushioned packaging before dispatch. Bulk wedding or corporate orders may require additional lead time as confirmed via WhatsApp.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>2. Shipping Charges</h2>
            <ul className={styles.list}>
              <li><strong>Complimentary Free Shipping:</strong> On all orders of <strong>₹999 or above</strong> across India.</li>
              <li><strong>Standard Shipping:</strong> Flat <strong>₹99</strong> for orders below ₹999.</li>
            </ul>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>3. Delivery Timelines</h2>
            <p className={styles.paragraph}>
              Once handed over to our logistics partners (via Shiprocket courier network), standard delivery takes <strong>3–5 business days</strong> for metro cities and <strong>5–7 business days</strong> for rest of India, depending on your PIN code.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>4. Address Accuracy</h2>
            <p className={styles.paragraph}>
              Please ensure your full street address, landmark, active mobile number, and 6-digit PIN code are accurate at checkout. Re-delivery charges resulting from incomplete or incorrect address details will be borne by the customer.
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
