import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import GlobalNavbar from '@/components/GlobalNavbar';
import Footer from '@/components/Footer';
import styles from '@/components/LegalPolicy.module.css';

export const metadata: Metadata = {
  title: 'Copyright & IP Notice | FLAURA Scented Candles',
  description:
    'Copyright and Intellectual Property notice for FLAURA Scented Candles.',
};

export default function CopyrightPage() {
  return (
    <div className={styles.page}>
      <GlobalNavbar />
      <main className={styles.main}>
        <div className={styles.header}>
          <p className={styles.eyebrow}>
            Intellectual Property
          </p>
          <h1 className={styles.title}>
            Copyright &amp; Intellectual Property Notice
          </h1>
          <p className={styles.subtitle}>
            &copy; 2026 FLAURA Scented Candles. All Rights Reserved.
          </p>
        </div>

        <div className={styles.content}>
          <section>
            <h2 className={styles.sectionTitle}>1. Ownership of Content</h2>
            <p className={styles.paragraph}>
              All content published on this website—including the <strong>FLAURA</strong> brand name, logo, monogram wax seals, product photography, studio reels, scent descriptions, custom hamper builder visuals, and editorial copy—is the exclusive intellectual property of <strong>FLAURA Scented Candles</strong> (Delhi, India) and is protected under the Indian Copyright Act, 1957 and international copyright laws.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>2. Prohibited Use</h2>
            <p className={styles.paragraph}>
              No part of this website, its imagery, or brand assets may be reproduced, copied, resold, scraped, or used for commercial purposes without prior written permission from FLAURA Scented Candles.
            </p>
          </section>

          <section>
            <h2 className={styles.sectionTitle}>3. Licensing &amp; Inquiries</h2>
            <p className={styles.paragraph}>
              For press features, collaborations, or copyright inquiries, please reach out to{' '}
              <strong>flaurascentedcandles@gmail.com</strong>.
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
