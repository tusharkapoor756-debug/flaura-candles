'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const CONSENT_STORAGE_KEY = 'flaura_policy_consent_v1';

export default function CookieConsentBanner() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, []);

  if (!visible || pathname?.startsWith('/admin')) {
    return null;
  }

  const saveConsent = (mode: 'all' | 'essential') => {
    try {
      localStorage.setItem(
        CONSENT_STORAGE_KEY,
        JSON.stringify({
          mode,
          acceptedAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie and Policy Consent"
      className="flaura-cookie-banner"
      style={{
        position: 'fixed',
        bottom: '16px',
        left: '16px',
        right: '16px',
        maxWidth: '540px',
        margin: '0 auto',
        zIndex: 9990,
        background: 'rgba(18, 15, 12, 0.97)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(201, 164, 106, 0.45)',
        borderRadius: '12px',
        padding: '16px 18px',
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.75)',
        color: '#F5EBDD',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
        <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#C9A46A' }}>
          Cookies &amp; Store Policies
        </span>
        <button
          type="button"
          onClick={() => saveConsent('essential')}
          aria-label="Close cookie banner"
          style={{
            background: 'transparent',
            border: 'none',
            color: '#B8A896',
            fontSize: '14px',
            cursor: 'pointer',
            lineHeight: 1,
            padding: '2px',
          }}
        >
          ✕
        </button>
      </div>

      <p style={{ fontSize: '12px', lineHeight: 1.5, color: '#E5D5BE', margin: '0 0 12px 0' }}>
        We use essential cookies &amp; local storage to save your shopping bag and checkout preferences. By continuing, you acknowledge our{' '}
        <Link href="/cookie-policy" style={{ color: '#C9A46A', textDecoration: 'underline' }}>Cookie Policy</Link>,{' '}
        <Link href="/privacy-policy" style={{ color: '#C9A46A', textDecoration: 'underline' }}>Privacy Policy</Link>,{' '}
        <Link href="/refund-policy" style={{ color: '#C9A46A', textDecoration: 'underline' }}>Non-Refundable Policy</Link>, and{' '}
        <Link href="/terms" style={{ color: '#C9A46A', textDecoration: 'underline' }}>Terms</Link>.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'flex-end' }}>
        <button
          type="button"
          onClick={() => saveConsent('essential')}
          style={{
            background: 'transparent',
            border: '1px solid rgba(201, 164, 106, 0.35)',
            color: '#E5D5BE',
            padding: '8px 14px',
            borderRadius: '6px',
            fontSize: '11px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => saveConsent('all')}
          style={{
            background: '#C9A46A',
            border: 'none',
            color: '#080705',
            padding: '8px 16px',
            borderRadius: '6px',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
        >
          Accept All Policies
        </button>
      </div>
    </div>
  );
}
