import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import GlobalNavbar from '@/components/GlobalNavbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Shipping Policy | FLAURA Scented Candles',
  description:
    'Pan-India shipping details, dispatch timelines, and complimentary shipping above ₹999 from FLAURA Scented Candles, Delhi.',
};

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-[#080705] text-[#F5EBDD] flex flex-col">
      <GlobalNavbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-16">
        <div className="mb-10 border-b border-[#C9A46A]/20 pb-6">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#C9A46A] mb-2">
            Logistics &amp; Dispatch
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#F5EBDD]">
            Shipping &amp; Delivery Policy
          </h1>
          <p className="text-xs text-[#B8A896] mt-2">
            Dispatched from Delhi, India &bull; Pan-India Courier Coverage
          </p>
        </div>

        <div className="space-y-8 text-sm leading-relaxed text-[#F5EBDD]/85">
          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">1. Processing &amp; Pouring Time</h2>
            <p>
              All FLAURA candles and custom hampers are hand-poured in small batches at our studio in <strong>Delhi, India</strong>. Orders typically require <strong>1–2 business days</strong> for curing, quality checks, and cushioned packaging before dispatch. Bulk wedding or corporate orders may require additional lead time as confirmed via WhatsApp.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">2. Shipping Charges</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Complimentary Free Shipping:</strong> On all orders of <strong>₹999 or above</strong> across India.</li>
              <li><strong>Standard Shipping:</strong> Flat <strong>₹99</strong> for orders below ₹999.</li>
            </ul>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">3. Delivery Timelines</h2>
            <p>
              Once handed over to our logistics partners (via Shiprocket courier network), standard delivery takes <strong>3–5 business days</strong> for metro cities and <strong>5–7 business days</strong> for rest of India, depending on your PIN code.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-[#C9A46A] mb-2">4. Address Accuracy</h2>
            <p>
              Please ensure your full street address, landmark, active mobile number, and 6-digit PIN code are accurate at checkout. Re-delivery charges resulting from incomplete or incorrect address details will be borne by the customer.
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
