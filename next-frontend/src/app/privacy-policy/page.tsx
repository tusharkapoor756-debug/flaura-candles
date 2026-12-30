import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import GlobalNavbar from '@/components/GlobalNavbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Privacy Policy (DPDP Act 2023) | FLAURA Scented Candles',
  description:
    'Privacy Policy of FLAURA Scented Candles compliant with India Digital Personal Data Protection Act, 2023 (DPDP Act 2023).',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#080705] text-[#F5EBDD] flex flex-col">
      <GlobalNavbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <div className="mb-10 border-b border-[#C9A46A]/20 pb-6">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C9A46A] mb-2">
            Legal &amp; Data Protection
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#F5EBDD]">
            Privacy Policy (DPDP Act 2023)
          </h1>
          <p className="text-xs text-[#B8A896] mt-2">
            Last Updated: December 2026 &bull; Applicable across India under the Digital Personal Data Protection Act, 2023
          </p>
        </div>

        <div className="space-y-8 text-sm leading-relaxed text-[#F5EBDD]/85">
          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">1. Data Fiduciary</h2>
            <p>
              <strong>FLAURA Scented Candles</strong> (&ldquo;FLAURA&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;), operating from{' '}
              <strong>59, Govind Park, Near Jagat Puri, Delhi - 110051, India</strong>, is the Data Fiduciary responsible for the collection, processing, and protection of your personal data in accordance with India&apos;s{' '}
              <strong>Digital Personal Data Protection Act, 2023 (DPDP Act 2023)</strong> and applicable Information Technology Rules.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">2. Personal Data We Collect</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Identity &amp; Contact Information:</strong> Full name, WhatsApp / mobile phone number, and email address (if provided).</li>
              <li><strong>Delivery &amp; Billing Information:</strong> Shipping address, city, state, and 6-digit PIN code.</li>
              <li><strong>Order &amp; Personalization Details:</strong> Selected fragrances, gift notes, packaging choices, and transaction references.</li>
              <li><strong>Technical Data:</strong> Essential browser storage (such as your shopping bag in <code>localStorage</code>) and standard server security logs.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">3. Purpose &amp; Lawful Basis of Processing</h2>
            <p>
              We process your personal data strictly on the basis of your explicit consent and for legitimate fulfillment purposes:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 mt-2">
              <li>Hand-pouring, personalizing, and dispatching your candle and hamper orders.</li>
              <li>Processing secure payments and preventing fraud.</li>
              <li>Sending order confirmations, invoices, and courier tracking updates via WhatsApp or SMS.</li>
              <li>Complying with Indian tax, accounting, and legal obligations.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">4. Third-Party Data Processors</h2>
            <p>
              To fulfill your orders reliably, we share only the minimum required data with trusted service providers:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 mt-2">
              <li><strong>Razorpay:</strong> Secure payment gateway processing UPI, cards, and net-banking transactions. We never store your full card/UPI credentials on our servers.</li>
              <li><strong>Shiprocket:</strong> Logistics and courier aggregation for Pan-India dispatch and shipment tracking.</li>
              <li><strong>Supabase:</strong> Encrypted cloud database infrastructure used for order records and catalog management.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">5. Your Rights as a Data Principal (DPDP Act 2023)</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Right to Access:</strong> Request a summary of the personal data we hold about you.</li>
              <li><strong>Right to Correction &amp; Erasure:</strong> Request correction of inaccurate details or deletion of your personal data (subject to statutory retention requirements).</li>
              <li><strong>Right to Withdraw Consent:</strong> Withdraw consent for future communications at any time.</li>
              <li><strong>Right of Grievance Redressal:</strong> Lodge a complaint with our Grievance Officer below.</li>
            </ul>
          </section>

          <section className="p-5 rounded-lg bg-[#120F0C] border border-[#C9A46A]/25">
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">6. Grievance Officer</h2>
            <p className="text-xs text-[#F5EBDD]/80 space-y-1">
              <span className="block"><strong>Entity:</strong> FLAURA Scented Candles</span>
              <span className="block"><strong>Location:</strong> 59, Govind Park, Near Jagat Puri, Delhi - 110051, India</span>
              <span className="block"><strong>Email:</strong> flaurascentedcandles@gmail.com</span>
              <span className="block"><strong>Phone / WhatsApp:</strong> +91 99992 17589</span>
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
