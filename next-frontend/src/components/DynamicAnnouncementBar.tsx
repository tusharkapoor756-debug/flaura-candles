'use client';

import React, { useState, useEffect } from 'react';

interface AnnouncementBarProps {
  initialConfig?: {
    announcement?: string;
    announcements?: string[];
    announcementMode?: 'slider' | 'marquee';
  };
}

export default function DynamicAnnouncementBar({ initialConfig }: AnnouncementBarProps) {
  const [announcements, setAnnouncements] = useState<string[]>(
    initialConfig?.announcements && initialConfig.announcements.length > 0
      ? initialConfig.announcements
      : [
          '✦ FREE PAN-INDIA COURIER ON ORDERS ABOVE ₹999 ✦',
          '✦ HAND-POURED WITH 100% BOTANICAL SOY WAX & RARE ESSENCES ✦',
          '✦ COMPLIMENTARY GOLD WAX SEAL ON ALL BESPOKE GIFT HAMPERS ✦',
          '✦ USE CODE \'SANCTUARY10\' FOR 10% OFF ON YOUR FIRST ORDER ✦'
        ]
  );
  const [mode, setMode] = useState<'slider' | 'marquee'>(initialConfig?.announcementMode || 'slider');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fadeState, setFadeState] = useState<'fade-in' | 'fade-out'>('fade-in');

  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (data) {
          if (Array.isArray(data.announcements) && data.announcements.length > 0) {
            setAnnouncements(data.announcements);
          } else if (data.announcement) {
            setAnnouncements([data.announcement]);
          }
          if (data.announcementMode) {
            setMode(data.announcementMode);
          }
        }
      })
      .catch(err => console.warn('Announcement bar load:', err));
  }, []);

  // Automatic Rotation Timer for Slider mode (every 3.8s)
  useEffect(() => {
    if (mode !== 'slider' || announcements.length <= 1) return;

    const interval = setInterval(() => {
      setFadeState('fade-out');
      setTimeout(() => {
        setCurrentIndex(prev => (prev + 1) % announcements.length);
        setFadeState('fade-in');
      }, 350);
    }, 3800);

    return () => clearInterval(interval);
  }, [mode, announcements]);

  const handlePrev = () => {
    setFadeState('fade-out');
    setTimeout(() => {
      setCurrentIndex(prev => (prev - 1 + announcements.length) % announcements.length);
      setFadeState('fade-in');
    }, 200);
  };

  const handleNext = () => {
    setFadeState('fade-out');
    setTimeout(() => {
      setCurrentIndex(prev => (prev + 1) % announcements.length);
      setFadeState('fade-in');
    }, 200);
  };

  return (
    <div
      className="announcement-bar-exact"
      style={{
        background: '#0B0907',
        borderBottom: '1px solid rgba(201, 164, 106, 0.25)',
        position: 'relative',
        zIndex: 40,
        height: '34px',
        boxSizing: 'border-box',
        overflow: 'hidden'
      }}
    >
      <style>{`
        @keyframes marqueeLinear {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .flaura-marquee-track {
          display: inline-flex;
          white-space: nowrap;
          will-change: transform;
          animation: marqueeLinear 28s linear infinite;
        }
        .flaura-marquee-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      {mode === 'marquee' ? (
        /* ================= CONTINUOUS INFINITE RUNNING MARQUEE ================= */
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
          <div className="flaura-marquee-track">
            {/* Repeat group 1 */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '32px', paddingRight: '32px' }}>
              {announcements.map((text, idx) => (
                <span
                  key={`m1-${idx}`}
                  style={{
                    fontSize: '11px',
                    letterSpacing: '0.12em',
                    fontWeight: 500,
                    color: '#F5EBDD',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  <span>{text}</span>
                  <span style={{ color: '#C9A46A', opacity: 0.6 }}>•</span>
                </span>
              ))}
            </div>

            {/* Repeat group 2 for seamless 100% loop */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '32px', paddingRight: '32px' }}>
              {announcements.map((text, idx) => (
                <span
                  key={`m2-${idx}`}
                  style={{
                    fontSize: '11px',
                    letterSpacing: '0.12em',
                    fontWeight: 500,
                    color: '#F5EBDD',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  <span>{text}</span>
                  <span style={{ color: '#C9A46A', opacity: 0.6 }}>•</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* ================= LUXURY AUTO-ROTATING SLIDER ================= */
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '100%',
            padding: '0 16px'
          }}
        >
          {announcements.length > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'rgba(201, 164, 106, 0.6)',
                cursor: 'pointer',
                fontSize: '14px',
                padding: '0 6px',
                lineHeight: 1
              }}
              aria-label="Previous announcement"
            >
              ‹
            </button>
          )}

          <div style={{ flex: 1, textAlign: 'center', overflow: 'hidden' }}>
            <span
              className={`announcement-text-exact ${fadeState}`}
              style={{
                display: 'inline-block',
                fontSize: '11px',
                letterSpacing: '0.1em',
                fontWeight: 500,
                color: '#F5EBDD',
                transition: 'opacity 0.35s ease, transform 0.35s ease',
                opacity: fadeState === 'fade-in' ? 1 : 0,
                transform: fadeState === 'fade-in' ? 'translateY(0)' : 'translateY(-6px)'
              }}
            >
              {announcements[currentIndex] || announcements[0]}
            </span>
          </div>

          {announcements.length > 1 && (
            <button
              type="button"
              onClick={handleNext}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'rgba(201, 164, 106, 0.6)',
                cursor: 'pointer',
                fontSize: '14px',
                padding: '0 6px',
                lineHeight: 1
              }}
              aria-label="Next announcement"
            >
              ›
            </button>
          )}
        </div>
      )}
    </div>
  );
}
