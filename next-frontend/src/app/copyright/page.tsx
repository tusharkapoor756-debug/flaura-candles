import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import GlobalNavbar from '@/components/GlobalNavbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Copyright & IP Notice | FLAURA Scented Candles',
  description:
    'Copyright and Intellectual Property notice for FLAURA Scented Candles.',
};

export default function CopyrightPage() {
  return (
    <div className="min-h-screen bg-[#080705] text-[#F5EBDD] flex flex-col">
      <GlobalNavbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <div className="mb-10 border-b border-[#C9A46A]/20 pb-6">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C9A46A] mb-2">
            Intellectual Property
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#F5EBDD]">
            Copyright &amp; Intellectual Property Notice
          </h1>
          <p className="text-xs text-[#B8A896] mt-2">
            &copy; 2026 FLAURA Scented Candles. All Rights Reserved.
          </p>
        </div>

        <div className="space-y-8 text-sm leading-relaxed text-[#F5EBDD]/85">
          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">1. Ownership of Content</h2>
            <p>
              All content published on this website—including the <strong>FLAURA</strong> brand name, logo, monogram wax seals, product photography, studio reels, scent descriptions, custom hamper builder visuals, and editorial copy—is the exclusive intellectual property of <strong>FLAURA Scented Candles</strong> (Delhi, India) and is protected under the Indian Copyright Act, 1957 and international copyright laws.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">2. Prohibited Use</h2>
            <p>
              No part of this website, its imagery, or brand assets may be reproduced, copied, resold, scraped, or used for commercial purposes without prior written permission from FLAURA Scented Candles.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">3. Licensing &amp; Inquiries</h2>
            <p>
              For press features, collaborations, or copyright inquiries, please reach out to{' '}
              <strong>flaurascentedcandles@gmail.com</strong>.
            </p>
          </section>

          <div className="pt-4">
            <Link href="/shop" className="text-xs uppercase tracking-widest text-[#C9A46A] hover:underline">
              &larr; Return to Shop
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
