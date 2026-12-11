'use client';

import React, { useState, useEffect } from 'react';
import { getInstagramEmbedUrl } from '@/lib/imageCompressor';

interface ReelItem {
  id: string;
  title: string;
  category: string;
  instagramUrl?: string;
  videoUrl?: string;
  thumbnailUrl: string;
  active?: boolean;
}

const DEFAULT_REELS: ReelItem[] = [
  {
    id: 'reel-1',
    title: 'Hand-Throwing Heirloom Stoneware',
    category: 'Studio Process',
    thumbnailUrl: '/assets/reference_crops/story_candle_hd.webp',
    active: true,
  },
  {
    id: 'reel-2',
    title: 'Carving Delicate Botanical Petals',
    category: 'Artisan Floral',
    thumbnailUrl: '/assets/reference_crops/ref_col_floral_hd.webp',
    active: true,
  },
  {
    id: 'reel-3',
    title: 'Gold Foil Seal Stamping Ritual',
    category: 'Bespoke Packaging',
    thumbnailUrl: '/assets/reference_crops/ref_col_jar_hd.webp',
    active: true,
  },
  {
    id: 'reel-4',
    title: 'The Evening Sanctuary Glow',
    category: 'Atmosphere',
    thumbnailUrl: '/assets/reference_crops/gifting_boxes_hd.webp',
    active: true,
  },
];

export default function StudioReelsSection() {
  const [reels, setReels] = useState<ReelItem[]>(DEFAULT_REELS);
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/reels')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const activeReels = data.filter((r: ReelItem) => r.active !== false);
          if (activeReels.length > 0) {
            setReels(activeReels.slice(0, 4));
          }
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section className="reels-dark-section" id="reels">
      <div className="container">
        <div className="reels-dark-header">
          <span className="reels-dark-kicker">Behind The Flame</span>
          <h2 className="reels-dark-title">Flaura Reels: <strong>Studio Moments</strong></h2>
          <p className="reels-dark-subtitle">Experience the sensory rhythm of our pouring room, wick trimming rituals, and warm evening glows. Tap any card to play directly in-frame.</p>
        </div>
        <div className="reels-dark-grid">
      {reels.map(reel => {
        const isPlaying = playingId === reel.id;
        const hasMedia = Boolean(reel.instagramUrl || reel.videoUrl);

        return (
          <div
            key={reel.id}
            className="reel-dark-card"
            onClick={() => {
              if (!isPlaying && hasMedia) {
                setPlayingId(reel.id);
              }
            }}
            style={{ cursor: hasMedia ? 'pointer' : 'default' }}
          >
            {isPlaying && reel.instagramUrl ? (
              <div style={{ position: 'relative', width: '100%', height: '100%', background: '#080705' }}>
                <iframe
                  src={getInstagramEmbedUrl(reel.instagramUrl)}
                  style={{ width: '100%', height: '100%', border: 'none' }}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  title={reel.title}
                />
                <a
                  href={reel.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={e => e.stopPropagation()}
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    zIndex: 10,
                    background: 'rgba(10, 9, 8, 0.85)',
                    border: '1px solid #C9A46A',
                    color: '#C9A46A',
                    fontSize: '10px',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    textDecoration: 'none',
                    fontWeight: 600,
                  }}
                >
                  Watch ↗
                </a>
              </div>
            ) : isPlaying && reel.videoUrl ? (
              <video
                src={reel.videoUrl}
                poster={reel.thumbnailUrl}
                controls
                autoPlay
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <>
                <img
                  src={reel.thumbnailUrl || '/assets/reference_crops/story_candle_hd.webp'}
                  alt={reel.title}
                  className="reel-dark-img"
                  onError={e => {
                    (e.target as HTMLImageElement).src = '/assets/reference_crops/story_candle_hd.webp';
                  }}
                />
                <div className="reel-dark-overlay"></div>
                <span className="reel-dark-badge">{reel.category}</span>
                {hasMedia && (
                  <div className="reel-play-btn">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                  </div>
                )}
                <div className="reel-dark-title">{reel.title}</div>
              </>
            )}
          </div>
        );
      })}
        </div>
      </div>
    </section>
  );
}
