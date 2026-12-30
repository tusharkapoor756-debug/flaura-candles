import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import GlobalNavbar from '@/components/GlobalNavbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Cookie Policy | FLAURA Scented Candles',
  description:
    'Cookie and browser storage policy for FLAURA Scented Candles, compliant with India DPDP Act 2023.',
};

export default function CookiePolicyPage() {
  return (
    <div className="min-h-screen bg-[#080705] text-[#F5EBDD] flex flex-col">
      <GlobalNavbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <div className="mb-10 border-b border-[#C9A46A]/20 pb-6">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C9A46A] mb-2">
            Legal &amp; Browser Preferences
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#F5EBDD]">
            Cookie Policy
          </h1>
          <p className="text-xs text-[#B8A896] mt-2">
            Last Updated: December 2026 &bull; FLAURA Scented Candles (India)
          </p>
        </div>

        <div className="space-y-8 text-sm leading-relaxed text-[#F5EBDD]/85">
          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">1. What Are Cookies &amp; Local Storage?</h2>
            <p>
              Cookies and browser local storage are small text files stored on your device when you visit{' '}
              <strong>FLAURA Scented Candles</strong>. They help keep your shopping bag intact, remember your
              policy preferences, and ensure secure checkout.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">2. Types of Storage We Use</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Essential Functional Storage (Strictly Necessary):</strong> Used to preserve your
                selected candles and custom hampers in your shopping bag (<code>localStorage</code>), your policy
                consent choice, and secure admin session tokens (<code>HttpOnly</code> cookie on the admin portal).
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
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">3. Managing Your Preferences</h2>
            <p>
              You can accept all store policies or choose essential-only storage via our consent banner, and you
              can clear or block cookies anytime from your browser settings. Please note that disabling essential
              storage may prevent your shopping bag from saving items between pages.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">4. Related Policies</h2>
            <div className="flex flex-wrap gap-4 text-xs">
              <Link href="/privacy-policy" className="text-[#C9A46A] underline">Privacy Policy (DPDP 2023)</Link>
              <Link href="/refund-policy" className="text-[#C9A46A] underline">100% Non-Refundable Policy</Link>
              <Link href="/shipping-policy" className="text-[#C9A46A] underline">Shipping Policy</Link>
              <Link href="/terms" className="text-[#C9A46A] underline">Terms &amp; Conditions</Link>
              <Link href="/copyright" className="text-[#C9A46A] underline">Copyright Notice</Link>
            </div>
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
