'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { computeHamperLayout } from '@/lib/hamperPacking';

export interface HamperBoxItem {
  id: string;
  name: string;
  price: number;
  slug?: string;
  category?: string;
  dimensions?: string;
  primary_rel?: string;
}

interface AnimatedHamperBoxProps {
  selectedItems: HamperBoxItem[];
  maxSlots: number;
  boxTitle?: string;
  sealName?: string;
  isSealed?: boolean;
  onToggleSeal?: () => void;
  onRemoveItem?: (slotIndex: number) => void;
  onSwapItems?: (idxA: number, idxB: number) => void;
  getProductImgSrc: (primary_rel?: string) => string;
  compact?: boolean;
}

export default function AnimatedHamperBox({
  selectedItems,
  maxSlots,
  boxTitle = 'Signature Navy Keepsake Box',
  sealName = 'Bespoke Flaura Monogram',
  isSealed = false,
  onToggleSeal,
  onRemoveItem,
  onSwapItems,
  getProductImgSrc,
  compact = false,
}: AnimatedHamperBoxProps) {
  const [newlyAddedIndices, setNewlyAddedIndices] = useState<Set<number>>(new Set());
  const [swapSourceIdx, setSwapSourceIdx] = useState<number | null>(null);
  const [failedCutouts, setFailedCutouts] = useState<Set<string>>(new Set());
  const prevCountRef = useRef<number>(0);

  // Detect newly added slots to trigger the drop/pop-in animation (supports duplicate items)
  useEffect(() => {
    const prevCount = prevCountRef.current;
    const currCount = selectedItems.length;
    prevCountRef.current = currCount;

    if (currCount > prevCount) {
      const addedIndices: number[] = [];
      for (let i = prevCount; i < currCount; i++) {
        addedIndices.push(i);
      }
      setNewlyAddedIndices((prev) => {
        const next = new Set(prev);
        addedIndices.forEach((idx) => next.add(idx));
        return next;
      });

      const timer = setTimeout(() => {
        setNewlyAddedIndices((prev) => {
          const next = new Set(prev);
          addedIndices.forEach((idx) => next.delete(idx));
          return next;
        });
      }, 650);

      return () => clearTimeout(timer);
    }
  }, [selectedItems.length]);

  // Clear swap selection if items shrink below selected index or box is sealed
  useEffect(() => {
    if (isSealed || (swapSourceIdx !== null && swapSourceIdx >= selectedItems.length)) {
      setSwapSourceIdx(null);
    }
  }, [isSealed, selectedItems.length, swapSourceIdx]);

  const layouts = useMemo(() => computeHamperLayout(selectedItems), [selectedItems]);
  const boxDepth = compact ? 38 : 48;
  const displayBoxTitle =
    boxTitle && !/pine\s*(?:wood|wooden)?\s*(?:crate|box)|artisanal\s+wooden/i.test(boxTitle)
      ? boxTitle
      : 'Signature Navy Keepsake Box';
  const isBag = /bag/i.test(displayBoxTitle);

  const handleItemTap = (idx: number) => {
    if (isSealed || !onSwapItems || selectedItems.length < 2) return;
    if (swapSourceIdx === null) {
      setSwapSourceIdx(idx);
    } else if (swapSourceIdx === idx) {
      setSwapSourceIdx(null);
    } else {
      onSwapItems(swapSourceIdx, idx);
      setSwapSourceIdx(null);
    }
  };

  return (
    <div className="flaura-hamper-wrapper" style={{ width: '100%' }}>
      <style>{`
        @keyframes flauraCandleDrop {
          0% {
            opacity: 0;
            transform: translateZ(64px) translateY(-26px) scale(0.74) rotateX(-38deg);
          }
          65% {
            opacity: 1;
            transform: translateZ(12px) translateY(3px) scale(1.07) rotateX(-16deg);
          }
          100% {
            opacity: 1;
            transform: translateZ(14px) translateY(0px) scale(1.02) rotateX(-18deg);
          }
        }

        @keyframes flauraSealPulse {
          0%, 100% {
            box-shadow: 0 0 18px rgba(201, 164, 106, 0.55), 0 0 36px rgba(201, 164, 106, 0.25), inset 0 2px 6px rgba(255, 240, 200, 0.5);
          }
          50% {
            box-shadow: 0 0 28px rgba(201, 164, 106, 0.85), 0 0 52px rgba(201, 164, 106, 0.45), inset 0 2px 10px rgba(255, 245, 215, 0.75);
          }
        }

        .flaura-candle-enter {
          animation: flauraCandleDrop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }

        .flaura-organic-item {
          transform: translateZ(14px) rotateX(-18deg) scale(1.02);
          transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease;
        }

        .flaura-organic-item:hover {
          transform: translateZ(20px) rotateX(-16deg) scale(1.07);
        }

        .flaura-candle-sealed {
          transform: translateZ(0px) rotateX(0deg) scale(0.9) !important;
          opacity: 0 !important;
          pointer-events: none !important;
        }

        .flaura-wax-seal-glow {
          animation: flauraSealPulse 2.4s ease-in-out infinite;
        }

        .flaura-remove-btn {
          opacity: 0.72;
          transform: scale(0.92);
          transition: opacity 0.2s ease, transform 0.2s ease, background 0.2s ease;
        }

        @media (hover: hover) {
          .flaura-remove-btn {
            opacity: 0.28;
            transform: scale(0.85);
          }

          .flaura-item-slot:hover .flaura-remove-btn,
          .flaura-item-slot.is-selected .flaura-remove-btn,
          .flaura-remove-btn:focus-visible {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>

      {/* Top Controls Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '10px',
          gap: '8px',
        }}
      >
        <div style={{ fontSize: '11px', color: '#B8A896', letterSpacing: '0.04em' }}>
          {isSealed
            ? `✨ ${sealName}`
            : swapSourceIdx !== null
            ? '👆 Tap another item to swap positions'
            : /bag/i.test(displayBoxTitle)
            ? `🛍️ ${displayBoxTitle}`
            : /8\s*[×x]\s*8\s*[×x]\s*3/i.test(displayBoxTitle)
            ? `🕯️ ${displayBoxTitle}`
            : `🕯️ ${displayBoxTitle} (8×8×3″)`}
        </div>

        {onToggleSeal && (
          <button
            type="button"
            onClick={onToggleSeal}
            style={{
              background: isSealed
                ? 'linear-gradient(135deg, #C9A46A, #A37D43)'
                : 'rgba(201, 164, 106, 0.14)',
              color: isSealed ? '#120F0C' : '#C9A46A',
              border: '1px solid rgba(201, 164, 106, 0.5)',
              borderRadius: '20px',
              padding: '4px 12px',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              flexShrink: 0,
            }}
          >
            <span>
              {isBag
                ? isSealed
                  ? '🔓 Open Bag'
                  : '🎀 Tie Ribbon'
                : isSealed
                ? '🔓 Open Box'
                : '🏵️ Seal Box'}
            </span>
          </button>
        )}
      </div>

      {/* 3D Studio Backdrop Stage */}
      <div
        style={{
          position: 'relative',
          borderRadius: '16px',
          padding: compact ? '26px 20px 42px' : '36px 28px 56px',
          background:
            'radial-gradient(circle at 82% 18%, rgba(212, 155, 86, 0.22) 0%, rgba(45, 36, 28, 0.35) 34%, rgba(16, 18, 22, 0.96) 78%), linear-gradient(145deg, #1b1e23 0%, #0e1013 100%)',
          boxShadow:
            'inset 0 1px 0 rgba(255, 232, 195, 0.14), inset 0 0 40px rgba(0, 0, 0, 0.75), 0 16px 36px rgba(0, 0, 0, 0.55)',
          border: '1px solid rgba(201, 164, 106, 0.22)',
          overflow: 'hidden',
          perspective: '1050px',
          width: '100%',
        }}
      >
        {/* Subtle Slate/Marble Texture & Warm Candlelight Rim Glow */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'radial-gradient(ellipse at 85% 15%, rgba(255, 196, 120, 0.16) 0%, transparent 55%), radial-gradient(ellipse at 15% 85%, rgba(255, 255, 255, 0.03) 0%, transparent 50%)',
            pointerEvents: 'none',
          }}
        />

        {/* 3D Isometric/Angled 8x8x3 Inch Square Box Container */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: compact ? '248px' : '296px',
            aspectRatio: '1 / 1',
            margin: '0 auto',
            transformStyle: 'preserve-3d',
            transform: isSealed
              ? 'rotateX(34deg) rotateZ(-14deg) translateY(2px)'
              : 'rotateX(36deg) rotateZ(-14deg) translateY(0px)',
            transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Cast Shadow on Dark Slate Surface */}
          <div
            style={{
              position: 'absolute',
              inset: '-4px -10px -12px 8px',
              borderRadius: '10px',
              background: 'rgba(0, 0, 0, 0.84)',
              filter: 'blur(18px)',
              transform: `translateZ(-${boxDepth + 2}px)`,
              pointerEvents: 'none',
            }}
          />

          {/* 3D Solid Bottom Base Plate */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: isBag ? '8px' : '1px',
              background: isBag ? '#2C2217' : '#050B14',
              transform: `translateZ(-${boxDepth}px)`,
              pointerEvents: 'none',
            }}
          />

          {/* 3D Outer Front Wall */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '100%',
              height: `${boxDepth}px`,
              background: isBag
                ? 'linear-gradient(180deg, #D9C3A3 0%, #B9996B 55%, #7D623C 100%)'
                : 'linear-gradient(180deg, #1E3656 0%, #112136 55%, #07101C 100%)',
              boxShadow:
                'inset 0 1px 0 rgba(201, 164, 106, 0.42), inset 0 -6px 14px rgba(0, 0, 0, 0.55), inset 1px 0 0 rgba(201, 164, 106, 0.22), inset -1px 0 0 rgba(201, 164, 106, 0.22)',
              borderRadius: isBag ? '0 0 8px 8px' : '0 0 1px 1px',
              transformOrigin: 'top center',
              transform: 'rotateX(-90deg)',
              pointerEvents: 'none',
            }}
          />

          {/* 3D Outer Right Wall */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: '100%',
              width: `${boxDepth}px`,
              background: isBag
                ? 'linear-gradient(90deg, #C7AE89 0%, #9E7F53 60%, #6A5231 100%)'
                : 'linear-gradient(90deg, #162943 0%, #0C1829 60%, #060D17 100%)',
              boxShadow:
                'inset 1px 0 0 rgba(201, 164, 106, 0.36), inset -6px 0 14px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(201, 164, 106, 0.18), inset 0 -1px 0 rgba(0, 0, 0, 0.65)',
              borderRadius: isBag ? '0 8px 8px 0' : '0 1px 1px 0',
              transformOrigin: 'left center',
              transform: 'rotateY(90deg)',
              pointerEvents: 'none',
            }}
          />

          {/* Keepsake Box or Structured Hamper Bag Top Rim & Interior */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: isBag ? '8px' : '1px',
              padding: compact ? '12px' : '15px',
              background: isBag
                ? 'linear-gradient(145deg, #D5BC99 0%, #A9895B 100%)'
                : 'linear-gradient(145deg, #1B304D 0%, #0D1B2E 100%)',
              boxShadow:
                'inset 0 0 0 1.5px rgba(201, 164, 106, 0.52), inset 0 0 24px rgba(0, 0, 0, 0.65)',
              transformStyle: 'preserve-3d',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {isBag && (
              <>
                <div
                  style={{
                    position: 'absolute',
                    top: '-14px',
                    left: '28%',
                    right: '28%',
                    height: '16px',
                    borderTop: '4px solid #C9A46A',
                    borderLeft: '4px solid #C9A46A',
                    borderRight: '4px solid #C9A46A',
                    borderRadius: '14px 14px 0 0',
                    pointerEvents: 'none',
                    opacity: 0.9,
                  }}
                />
              </>
            )}
            {/* Recessed Inner Shredded Paper Bed */}
            <div
              style={{
                position: 'relative',
                flex: 1,
                borderRadius: '3px',
                transformStyle: 'preserve-3d',
                boxShadow:
                  'inset 0 10px 22px rgba(0, 0, 0, 0.78), inset 0 0 10px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(8, 16, 28, 0.9)',
              }}
            >
              {/* Cleanly Cropped Shredded Paper Bed Layer */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '3px',
                  overflow: 'hidden',
                  pointerEvents: 'none',
                }}
              >
                <img
                  src="/assets/hamper/box-open.webp"
                  alt="Open Navy Keepsake Box Shredded Paper"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: 'scale(1.04)',
                    filter: 'contrast(1.04) brightness(0.94)',
                    userSelect: 'none',
                  }}
                />
                {/* Inner Rim Shadow Overlay */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    boxShadow:
                      'inset 0 10px 20px rgba(0, 0, 0, 0.68), inset 0 -6px 14px rgba(0, 0, 0, 0.48)',
                  }}
                />
              </div>

              {/* Organic Coordinate-Based Packing Stage */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  zIndex: 2,
                  transformStyle: 'preserve-3d',
                }}
              >
                {selectedItems.length === 0 ? (
                  <div
                    style={{
                      position: 'absolute',
                      inset: '14%',
                      borderRadius: '16px',
                      border: '1.5px dashed rgba(130, 105, 70, 0.48)',
                      background: 'rgba(245, 235, 220, 0.18)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'center',
                      padding: '12px',
                      color: '#5B4934',
                      fontSize: compact ? '10px' : '11px',
                      fontWeight: 600,
                      textShadow: '0 1px 2px rgba(255,255,255,0.5)',
                      transform: 'translateZ(2px)',
                    }}
                  >
                    <span style={{ fontSize: '18px', marginBottom: '4px' }}>{isBag ? '🛍️' : '🕯️'}</span>
                    <span>
                      {isBag
                        ? `Pick 2–${maxSlots} creations to pack inside your Hamper Bag`
                        : `Pick 2–${maxSlots} creations to arrange inside your 8×8″ box`}
                    </span>
                  </div>
                ) : (
                  layouts.map((slot) => {
                    const item = selectedItems[slot.slotIndex];
                    if (!item) return null;
                    const isNew = newlyAddedIndices.has(slot.slotIndex);
                    const isSwapSelected = swapSourceIdx === slot.slotIndex;
                    const useFallback = !item.slug || failedCutouts.has(item.slug);
                    const imgSrc = useFallback
                      ? getProductImgSrc(item.primary_rel)
                      : `/products-cutout/${item.slug}.webp`;

                    return (
                      <div
                        key={`${item.id}-slot-${slot.slotIndex}`}
                        className={`flaura-item-slot ${isSwapSelected ? 'is-selected' : ''}`}
                        title={item.name}
                        onClick={() => handleItemTap(slot.slotIndex)}
                        style={{
                          position: 'absolute',
                          left: `${slot.xPercent}%`,
                          top: `${slot.yPercent}%`,
                          width: `${slot.widthPercent}%`,
                          height: `${slot.heightPercent}%`,
                          transform: `translate(-50%, -50%) rotate(${slot.rotationDeg}deg)`,
                          transformStyle: 'preserve-3d',
                          zIndex: isSwapSelected ? 15 : slot.zIndex,
                          cursor:
                            !isSealed && onSwapItems && selectedItems.length > 1
                              ? 'pointer'
                              : 'default',
                          transition:
                            'left 0.35s cubic-bezier(0.22, 1, 0.36, 1), top 0.35s cubic-bezier(0.22, 1, 0.36, 1), width 0.3s ease, height 0.3s ease',
                        }}
                      >
                        {/* Realistic Contact Shadow on Shredded Paper Bed */}
                        <div
                          style={{
                            position: 'absolute',
                            left: '8%',
                            right: '8%',
                            bottom: '-4%',
                            height: '38%',
                            borderRadius: '50%',
                            background:
                              'radial-gradient(ellipse at center, rgba(6, 4, 2, 0.84) 15%, rgba(6, 4, 2, 0.42) 56%, transparent 78%)',
                            filter: 'blur(4px)',
                            transform: 'translateZ(1px)',
                            opacity: isSealed ? 0 : 1,
                            transition: 'opacity 0.25s ease',
                            pointerEvents: 'none',
                          }}
                        />

                        {/* Soft-Masked Cutout / Fallback Product */}
                        <div
                          className={`flaura-organic-item ${
                            isNew && !isSealed ? 'flaura-candle-enter' : ''
                          } ${isSealed ? 'flaura-candle-sealed' : ''}`}
                          style={{
                            position: 'relative',
                            width: '100%',
                            height: '100%',
                            transformStyle: 'preserve-3d',
                            borderRadius: slot.isTray ? '18px' : '50%',
                            boxShadow: isSwapSelected
                              ? '0 0 0 2.5px #C9A46A, 0 0 18px rgba(201, 164, 106, 0.8)'
                              : 'none',
                          }}
                        >
                          <img
                            src={imgSrc}
                            alt={item.name}
                            loading="lazy"
                            decoding="async"
                            onError={() => {
                              if (item.slug && !failedCutouts.has(item.slug)) {
                                setFailedCutouts((prev) => {
                                  const next = new Set(prev);
                                  next.add(item.slug!);
                                  return next;
                                });
                              }
                            }}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: useFallback ? 'cover' : 'contain',
                              display: 'block',
                              borderRadius: useFallback ? (slot.isTray ? '16px' : '50%') : '0',
                              WebkitMaskImage: useFallback
                                ? 'radial-gradient(ellipse 90% 88% at 50% 48%, #000 66%, transparent 100%)'
                                : undefined,
                              maskImage: useFallback
                                ? 'radial-gradient(ellipse 90% 88% at 50% 48%, #000 66%, transparent 100%)'
                                : undefined,
                              filter:
                                'drop-shadow(0 6px 8px rgba(0, 0, 0, 0.58)) contrast(1.05) saturate(1.06)',
                            }}
                          />

                          {/* Subtle Remove Corner Badge */}
                          {onRemoveItem && !isSealed && (
                            <button
                              type="button"
                              className="flaura-remove-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSwapSourceIdx(null);
                                onRemoveItem(slot.slotIndex);
                              }}
                              title={`Remove ${item.name}`}
                              aria-label={`Remove ${item.name}`}
                              style={{
                                position: 'absolute',
                                top: '2px',
                                right: '2px',
                                width: '15px',
                                height: '15px',
                                borderRadius: '50%',
                                background: 'rgba(12, 10, 8, 0.82)',
                                color: '#C9A46A',
                                border: '1px solid rgba(201, 164, 106, 0.5)',
                                fontSize: '8px',
                                lineHeight: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                zIndex: 6,
                                boxShadow: '0 1px 4px rgba(0,0,0,0.55)',
                              }}
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Foreground Translucent Shredded-Paper Rim Overlay */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '3px',
                  overflow: 'hidden',
                  pointerEvents: 'none',
                  zIndex: 12,
                  transform: 'translateZ(18px)',
                  opacity: isSealed ? 0 : 0.92,
                  transition: 'opacity 0.25s ease',
                }}
              >
                <img
                  src="/assets/hamper/paper-front.webp"
                  alt=""
                  aria-hidden="true"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    userSelect: 'none',
                  }}
                />
              </div>
            </div>

            {/* 3D Animated Real Navy-Blue Lid */}
            <div
              style={{
                position: 'absolute',
                inset: '-2px',
                borderRadius: '2px',
                background: '#0A1624',
                border: '1.5px solid rgba(201, 164, 106, 0.55)',
                boxShadow: isSealed
                  ? 'inset 0 1px 0 rgba(255, 224, 175, 0.28), inset 0 0 28px rgba(0, 0, 0, 0.45), 0 10px 24px rgba(0,0,0,0.68)'
                  : 'none',
                transformOrigin: 'top center',
                transform: isSealed
                  ? 'translateZ(20px) rotateX(0deg) translateY(0%)'
                  : 'translateZ(20px) rotateX(78deg) translateY(-108%)',
                opacity: isSealed ? 1 : 0,
                pointerEvents: isSealed ? 'auto' : 'none',
                transition:
                  'transform 0.75s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease',
                zIndex: 20,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
                textAlign: 'center',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: isBag
                    ? 'linear-gradient(145deg, #E5D1B3 0%, #C7AA7D 50%, #9E7F53 100%)'
                    : 'linear-gradient(145deg, #28456A 0%, #1C3352 50%, #12233A 100%)',
                  boxShadow:
                    'inset 0 0 0 1px rgba(255, 255, 255, 0.08), inset 0 -12px 24px rgba(0, 0, 0, 0.45)',
                  pointerEvents: 'none',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'radial-gradient(circle at 80% 18%, rgba(255, 200, 125, 0.16) 0%, rgba(6, 13, 22, 0.15) 45%, rgba(6, 13, 22, 0.55) 100%)',
                  pointerEvents: 'none',
                }}
              />
              <div
                className={isSealed ? 'flaura-wax-seal-glow' : ''}
                style={{
                  width: compact ? '84px' : '106px',
                  height: compact ? '84px' : '106px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  position: 'relative',
                  zIndex: 2,
                  boxShadow: '0 10px 26px rgba(0, 0, 0, 0.6)',
                  border: '1.5px solid rgba(229, 198, 141, 0.45)',
                }}
              >
                <img
                  src="/assets/hamper/flaura-seal.webp"
                  alt="Flaura Handcrafted SoyWax Candles Seal"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
