'use client';

import React, { useState, useEffect } from 'react';
import { getInstagramEmbedUrl, getYouTubeEmbedUrl } from '@/lib/imageCompressor';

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
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [resolvedVideos, setResolvedVideos] = useState<Record<string, string | null>>({});
  const [failedVideos, setFailedVideos] = useState<Record<string, boolean>>({});

  const handleCardClick = async (reel: ReelItem) => {
    const hasMedia = Boolean(reel.instagramUrl || reel.videoUrl);
    if (!hasMedia || playingId === reel.id) return;

    if (reel.videoUrl) {
      setPlayingId(reel.id);
      return;
    }

    if (reel.instagramUrl) {
      if (reel.id in resolvedVideos) {
        setPlayingId(reel.id);
        return;
      }

      setPlayingId(reel.id);
      setLoadingId(reel.id);
      try {
        const res = await fetch(`/api/instagram-video?url=${encodeURIComponent(reel.instagramUrl)}`);
        const data = await res.json();
        setResolvedVideos(prev => ({ ...prev, [reel.id]: data?.videoUrl || null }));
      } catch {
        setResolvedVideos(prev => ({ ...prev, [reel.id]: null }));
      } finally {
        setLoadingId(prev => (prev === reel.id ? null : prev));
      }
    }
  };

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
        const isLoading = loadingId === reel.id;
        const directVideoUrl = !failedVideos[reel.id]
          ? reel.videoUrl || resolvedVideos[reel.id] || null
          : null;
        const ytEmbedUrl = reel.instagramUrl ? getYouTubeEmbedUrl(reel.instagramUrl) : null;
        const hasMedia = Boolean(reel.instagramUrl || reel.videoUrl);

        return (
          <div
            key={reel.id}
            className="reel-dark-card"
            onClick={() => handleCardClick(reel)}
            style={{ cursor: hasMedia ? 'pointer' : 'default' }}
          >
            {isPlaying && ytEmbedUrl ? (
              <iframe
                src={ytEmbedUrl}
                style={{ width: '100%', height: '100%', border: 'none', background: '#080705' }}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                title={reel.title}
              />
            ) : isPlaying && isLoading ? (
              <div style={{ position: 'relative', width: '100%', height: '100%', background: '#080705', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e5d5b7', fontSize: '0.9rem' }}>
                Loading reel...
              </div>
            ) : isPlaying && directVideoUrl ? (
              <video
                src={directVideoUrl}
                poster={reel.thumbnailUrl}
                controls
                autoPlay
                playsInline
                loop
                onError={() => setFailedVideos(prev => ({ ...prev, [reel.id]: true }))}
                style={{ width: '100%', height: '100%', objectFit: 'cover', background: '#080705' }}
              />
            ) : isPlaying && reel.instagramUrl ? (
              <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#080705' }}>
                <iframe
                  src={getInstagramEmbedUrl(reel.instagramUrl)}
                  scrolling="no"
                  style={{
                    position: 'absolute',
                    top: '-54px',
                    left: 0,
                    width: '100%',
                    height: 'calc(100% + 260px)',
                    border: 'none'
                  }}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  title={reel.title}
                />
              </div>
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
