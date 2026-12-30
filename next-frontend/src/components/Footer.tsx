import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-[#0b0a08] border-t border-[#C9A46A]/15 py-16 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="space-y-4 md:col-span-2">
          <div className="flex items-center gap-3">
            <img
              src="/assets/logo/header_brand_logo.png"
              alt="FLAURA"
              className="h-10 w-10 rounded-full object-cover border border-[#665039]"
            />
            <div className="flex flex-col">
              <span className="font-serif text-xl tracking-[0.2em] text-[#F5EBDD] uppercase font-semibold">
                FLAURA
              </span>
              <span className="text-[8px] tracking-[0.3em] text-[#C9A46A] uppercase font-medium">
                SCENTED CANDLES
              </span>
            </div>
          </div>
          <p className="text-[#F5EBDD]/60 text-xs leading-relaxed max-w-sm">
            Handcrafted luxury soy candles, custom wedding hampers and corporate gift sets. Poured with devotion in India.
          </p>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-[#C9A46A] mb-4">Quick Navigation</h4>
          <ul className="space-y-2 text-xs text-[#F5EBDD]/70">
            <li><Link href="/" className="hover:text-[#C9A46A]">Home</Link></li>
            <li><Link href="/shop" className="hover:text-[#C9A46A]">Shop All Candles</Link></li>
            <li><Link href="/custom-hamper" className="hover:text-[#C9A46A]">Gift Hampers</Link></li>
            <li><Link href="/about" className="hover:text-[#C9A46A]">Our Studio Story</Link></li>
            <li><Link href="/journal" className="hover:text-[#C9A46A]">Sanctuary Journal</Link></li>
            <li><Link href="/contact" className="hover:text-[#C9A46A]">Contact &amp; Support</Link></li>
            <li><Link href="/admin" className="hover:text-[#C9A46A]">Admin Portal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-[#C9A46A] mb-4">Policies &amp; Concierge</h4>
          <ul className="space-y-1.5 text-xs text-[#F5EBDD]/70 mb-4">
            <li><Link href="/privacy-policy" className="hover:text-[#C9A46A]">Privacy Policy (DPDP 2023)</Link></li>
            <li><Link href="/cookie-policy" className="hover:text-[#C9A46A]">Cookie Policy</Link></li>
            <li><Link href="/refund-policy" className="hover:text-[#C9A46A]">100% Non-Refundable Policy</Link></li>
            <li><Link href="/shipping-policy" className="hover:text-[#C9A46A]">Shipping Policy</Link></li>
            <li><Link href="/terms" className="hover:text-[#C9A46A]">Terms &amp; Conditions</Link></li>
            <li><Link href="/copyright" className="hover:text-[#C9A46A]">Copyright Notice</Link></li>
          </ul>
          <p className="text-xs text-[#F5EBDD]/70 mb-1">Delhi, Delhi, India</p>
          <p className="text-xs text-[#F5EBDD]/70 mb-1">WhatsApp: +91 99992 17589</p>
          <p className="text-xs text-[#F5EBDD]/70 mb-4">Email: flaurascentedcandles@gmail.com</p>
          <a
            href="https://wa.me/919999217589"
            target="_blank"
            rel="noreferrer"
            className="inline-block bg-[#C9A46A]/10 border border-[#C9A46A] text-[#C9A46A] text-xs uppercase tracking-widest px-4 py-2 hover:bg-[#C9A46A] hover:text-black transition-all"
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>
      <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-[#C9A46A]/10 text-center text-[11px] text-[#F5EBDD]/40">
        © 2026 FLAURA Scented Candles. All rights reserved. Handcrafted botanical sanctuary.
      </div>
    </footer>
  );
}
