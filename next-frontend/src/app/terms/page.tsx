import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import GlobalNavbar from '@/components/GlobalNavbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Terms & Conditions | FLAURA Scented Candles',
  description:
    'Terms and Conditions governing purchases and use of FLAURA Scented Candles website.',
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#080705] text-[#F5EBDD] flex flex-col">
      <GlobalNavbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <div className="mb-10 border-b border-[#C9A46A]/20 pb-6">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C9A46A] mb-2">
            Legal Agreement
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#F5EBDD]">
            Terms &amp; Conditions
          </h1>
          <p className="text-xs text-[#B8A896] mt-2">
            FLAURA Scented Candles &bull; 59, Govind Park, Near Jagat Puri, Delhi - 110051, India
          </p>
        </div>

        <div className="space-y-8 text-sm leading-relaxed text-[#F5EBDD]/85">
          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">1. Acceptance of Terms</h2>
            <p>
              By accessing or placing an order on <strong>FLAURA Scented Candles</strong>, you agree to be bound by these Terms &amp; Conditions, our{' '}
              <Link href="/privacy-policy" className="text-[#C9A46A] underline">Privacy Policy</Link>,{' '}
              <Link href="/refund-policy" className="text-[#C9A46A] underline">100% Non-Refundable Policy</Link>, and{' '}
              <Link href="/shipping-policy" className="text-[#C9A46A] underline">Shipping Policy</Link>.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">2. Handcrafted Botanical Variations</h2>
            <p>
              Our candles are hand-poured using 100% natural soy wax and botanical pigments. Slight natural variations in wax frosting, color tone, or floral placement are hallmarks of authentic handcrafted artistry and do not constitute defects.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">3. Pricing &amp; Payments</h2>
            <p>
              All prices are listed in Indian Rupees (INR). Optional packaging upgrades (such as Gift Packaging for single items or Keepsake Box upgrades for Gift Hampers) are clearly displayed prior to checkout. Payments are accepted via Razorpay or WhatsApp Concierge / UPI.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">4. All Sales Final</h2>
            <p>
              As detailed in our <Link href="/refund-policy" className="text-[#C9A46A] underline">Refund Policy</Link>, all orders are <strong>100% non-refundable, non-returnable, and non-cancellable</strong> once confirmed.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">5. Candle Safety</h2>
            <p>
              Always burn candles on a heat-resistant surface, trim wicks to 5mm before lighting, keep away from drafts, children, and pets, and never leave a burning candle unattended.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">6. Governing Law &amp; Jurisdiction</h2>
            <p>
              These terms are governed by the laws of India, and any disputes shall be subject to the exclusive jurisdiction of the courts in <strong>Delhi, India</strong>.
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
