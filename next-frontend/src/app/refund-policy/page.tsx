import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import GlobalNavbar from '@/components/GlobalNavbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy | FLAURA Scented Candles',
  description:
    'Strict 100% Non-Refundable, No Replacement & No Cancellation Policy — All Sales Final at FLAURA Scented Candles.',
};

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-[#080705] text-[#F5EBDD] flex flex-col">
      <GlobalNavbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <div className="mb-10 border-b border-[#C9A46A]/20 pb-6">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C9A46A] mb-2">
            Store Policy
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#F5EBDD]">
            Refund, Replacement &amp; Cancellation Policy
          </h1>
          <p className="text-xs text-[#B8A896] mt-2">
            Strict 100% Non-Refundable Policy &bull; All Sales Final
          </p>
        </div>

        <div className="space-y-8 text-sm leading-relaxed text-[#F5EBDD]/85">
          <div className="p-5 rounded-lg bg-[#18120C] border border-[#C9A46A]/40">
            <h2 className="font-serif text-lg text-[#C9A46A] mb-2">
              100% Non-Refundable &bull; No Returns &bull; No Replacements
            </h2>
            <p>
              Every FLAURA candle and bespoke gift hamper is <strong>hand-poured and personalized to order</strong> in small batches at our studio in Delhi, India. Because of the artisanal, made-to-order, and hygienic nature of scented botanical soy wax creations, <strong>all sales are 100% final</strong>.
            </p>
          </div>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">1. No Refunds</h2>
            <p>
              Once an order is placed and confirmed (via Razorpay online payment or WhatsApp Concierge / UPI), <strong>no monetary refunds</strong> (full or partial) will be issued under any circumstances, including change of mind, scent preference, or incorrect address provided by the buyer.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">2. No Replacements or Exchanges</h2>
            <p>
              We do not offer exchanges, returns, or replacements. Every order undergoes multi-layer protective cushioning and quality inspection prior to dispatch.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">3. No Cancellations</h2>
            <p>
              Orders enter our pouring and personalization queue immediately upon confirmation. Accordingly, orders cannot be cancelled or modified after placement.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">4. Concierge Support</h2>
            <p>
              Before placing your order, please verify your fragrance choice, packaging selection, delivery address, and PIN code carefully. For any pre-order assistance, contact our Delhi studio concierge at{' '}
              <strong>flaurascentedcandles@gmail.com</strong> or WhatsApp <strong>+91 99992 17589</strong>.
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
