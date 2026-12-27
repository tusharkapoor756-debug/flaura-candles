'use client';

import React, { useState, useEffect, useRef } from 'react';

export interface HamperBoxItem {
  id: string;
  name: string;
  price: number;
  primary_rel?: string;
}

interface AnimatedHamperBoxProps {
  selectedItems: HamperBoxItem[];
  maxSlots: number;
  boxTitle?: string;
  sealName?: string;
  isSealed?: boolean;
  onToggleSeal?: () => void;
  onRemoveItem?: (id: string) => void;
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
  getProductImgSrc,
  compact = false,
}: AnimatedHamperBoxProps) {
  const [newlyAddedIds, setNewlyAddedIds] = useState<Set<string>>(new Set());
  const prevIdsRef = useRef<string[]>([]);

  // Detect newly added items to trigger the drop/pop-in animation
  useEffect(() => {
    const currentIds = selectedItems.map((item) => item.id);
    const added = currentIds.filter((id) => !prevIdsRef.current.includes(id));
    prevIdsRef.current = currentIds;

    if (added.length > 0) {
      setNewlyAddedIds((prev) => {
        const next = new Set(prev);
        added.forEach((id) => next.add(id));
        return next;
      });

      const timer = setTimeout(() => {
        setNewlyAddedIds((prev) => {
          const next = new Set(prev);
          added.forEach((id) => next.delete(id));
          return next;
        });
      }, 650);

      return () => clearTimeout(timer);
    }
  }, [selectedItems]);

  const gridCols = maxSlots <= 4 ? 2 : 3;

  return (
    <div className="flaura-hamper-wrapper" style={{ width: '100%' }}>
      <style>{`
        @keyframes flauraCandleDrop {
          0% {
            opacity: 0;
            transform: translateY(-34px) scale(0.72) rotateX(28deg) rotateZ(-4deg);
          }
          65% {
            opacity: 1;
            transform: translateY(4px) scale(1.06) rotateX(-6deg) rotateZ(1.5deg);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1) rotateX(0deg) rotateZ(0deg);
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

        .flaura-wax-seal-glow {
          animation: flauraSealPulse 2.4s ease-in-out infinite;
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
          {isSealed ? '✨ Sealed & Ready for Gifting' : '🕯️ Open Keepsake Box'}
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
            }}
          >
            <span>{isSealed ? '🔓 Open Box' : '🏵️ Seal Box'}</span>
          </button>
        )}
      </div>

      {/* 3D Studio Backdrop Stage */}
      <div
        style={{
          position: 'relative',
          borderRadius: '16px',
          padding: compact ? '26px 18px 34px' : '34px 24px 44px',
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

        {/* 3D Isometric/Angled Box Container */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: compact ? '290px' : '340px',
            margin: '0 auto',
            transformStyle: 'preserve-3d',
            transform: isSealed
              ? 'rotateX(30deg) rotateZ(-12deg) translateY(2px)'
              : 'rotateX(32deg) rotateZ(-12deg) translateY(0px)',
            transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Cast Shadow on Dark Slate Surface */}
          <div
            style={{
              position: 'absolute',
              inset: '6px -10px -18px 10px',
              borderRadius: '14px',
              background: 'rgba(0, 0, 0, 0.78)',
              filter: 'blur(18px)',
              transform: 'translateZ(-28px)',
              pointerEvents: 'none',
            }}
          />

          {/* 3D Outer Navy-Blue Front Wall (Box Thickness) */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: '-22px',
              height: '24px',
              background:
                'linear-gradient(180deg, #132236 0%, #09131F 70%, #050B12 100%)',
              borderLeft: '1px solid rgba(201, 164, 106, 0.25)',
              borderRight: '1px solid rgba(201, 164, 106, 0.15)',
              borderBottom: '1px solid rgba(0, 0, 0, 0.8)',
              borderRadius: '0 0 8px 8px',
              transformOrigin: 'top center',
              transform: 'rotateX(-82deg)',
              boxShadow: 'inset 0 4px 10px rgba(0,0,0,0.5)',
              pointerEvents: 'none',
            }}
          />

          {/* 3D Outer Navy-Blue Right Wall (Box Thickness) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              right: '-22px',
              width: '24px',
              background:
                'linear-gradient(90deg, #162840 0%, #0B1625 65%, #060C14 100%)',
              borderTop: '1px solid rgba(255, 215, 160, 0.22)',
              borderBottom: '1px solid rgba(0, 0, 0, 0.8)',
              borderRadius: '0 8px 8px 0',
              transformOrigin: 'left center',
              transform: 'rotateY(82deg)',
              boxShadow: 'inset 4px 0 12px rgba(0,0,0,0.45)',
              pointerEvents: 'none',
            }}
          />

          {/* Real Navy-Blue Keepsake Box Base */}
          <div
            style={{
              position: 'relative',
              borderRadius: '10px',
              padding: compact ? '14px' : '18px',
              background: '#0A1522',
              border: '1.5px solid rgba(201, 164, 106, 0.38)',
              boxShadow:
                'inset 0 0 26px rgba(0, 0, 0, 0.75), 0 1px 0 rgba(255, 224, 175, 0.18)',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Recessed Inner Shredded Paper Bed */}
            <div
              style={{
                position: 'relative',
                borderRadius: '7px',
                padding: compact ? '10px' : '12px',
                minHeight: compact ? '165px' : '210px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                overflow: 'hidden',
                boxShadow:
                  'inset 0 10px 22px rgba(0, 0, 0, 0.75), inset 0 0 10px rgba(0, 0, 0, 0.55)',
                border: '1px solid rgba(8, 16, 28, 0.9)',
              }}
            >
              {/* Real Open Box Photo (Navy Rim + Shredded Paper Bed) */}
              <img
                src="/assets/hamper/box-open.webp"
                alt="Open Navy Keepsake Box"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: 'scale(1.12)',
                  filter: 'contrast(1.06) brightness(0.95)',
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}
              />

              {/* Candle Slots Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
                  gap: compact ? '10px' : '12px',
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                {Array.from({ length: maxSlots }).map((_, idx) => {
                  const item = selectedItems[idx];
                  const isNew = item ? newlyAddedIds.has(item.id) : false;

                  return (
                    <div
                      key={item ? `${item.id}-${idx}` : `empty-${idx}`}
                      className={isNew ? 'flaura-candle-enter' : ''}
                      style={{
                        aspectRatio: '1 / 1',
                        borderRadius: '50%',
                        border: item
                          ? '1.5px solid rgba(229, 198, 141, 0.55)'
                          : '1.5px dashed rgba(130, 105, 70, 0.45)',
                        background: item
                          ? 'radial-gradient(circle at 35% 30%, #2a221b 0%, #110d0a 100%)'
                          : 'radial-gradient(circle, rgba(245, 235, 220, 0.32) 0%, rgba(215, 198, 174, 0.14) 100%)',
                        boxShadow: item
                          ? '0 10px 18px rgba(0, 0, 0, 0.65), 0 4px 8px rgba(0, 0, 0, 0.45), inset 0 1px 2px rgba(255, 230, 190, 0.25)'
                          : 'inset 0 4px 10px rgba(0, 0, 0, 0.22)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                        overflow: 'hidden',
                        padding: item ? '3px' : '0',
                        transition: 'all 0.3s ease',
                      }}
                    >
                      {item ? (
                        <>
                          <img
                            src={getProductImgSrc(item.primary_rel)}
                            alt={item.name}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              borderRadius: '50%',
                            }}
                          />
                          <div
                            style={{
                              position: 'absolute',
                              bottom: 0,
                              left: 0,
                              right: 0,
                              background:
                                'linear-gradient(to top, rgba(10,8,6,0.92) 15%, transparent)',
                              padding: '10px 6px 4px 6px',
                              fontSize: '8.5px',
                              fontWeight: 600,
                              color: '#F5EBDD',
                              textAlign: 'center',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {item.name}
                          </div>

                          {onRemoveItem && !isSealed && (
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.id)}
                              title="Remove from hamper"
                              style={{
                                position: 'absolute',
                                top: '4px',
                                right: '4px',
                                width: '18px',
                                height: '18px',
                                borderRadius: '50%',
                                background: 'rgba(18, 15, 12, 0.88)',
                                color: '#C9A46A',
                                border: '1px solid rgba(201, 164, 106, 0.6)',
                                fontSize: '10px',
                                lineHeight: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                zIndex: 3,
                              }}
                            >
                              ✕
                            </button>
                          )}
                        </>
                      ) : (
                        <div
                          style={{
                            fontSize: '9.5px',
                            color: '#6E5A42',
                            fontWeight: 600,
                            textAlign: 'center',
                            opacity: 0.78,
                            textShadow: '0 1px 2px rgba(255,255,255,0.45)',
                          }}
                        >
                          Slot {idx + 1}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3D Animated Real Navy-Blue Lid */}
            <div
              style={{
                position: 'absolute',
                inset: '-3px',
                borderRadius: '10px',
                background: '#0A1624',
                border: '1.5px solid rgba(201, 164, 106, 0.55)',
                boxShadow: isSealed
                  ? 'inset 0 1px 0 rgba(255, 224, 175, 0.28), inset 0 0 28px rgba(0, 0, 0, 0.45), 0 16px 32px rgba(0,0,0,0.72)'
                  : 'none',
                transformOrigin: 'top center',
                transform: isSealed
                  ? 'translateZ(12px) rotateX(0deg) translateY(0%)'
                  : 'translateZ(12px) rotateX(78deg) translateY(-108%)',
                opacity: isSealed ? 1 : 0,
                pointerEvents: isSealed ? 'auto' : 'none',
                transition:
                  'transform 0.75s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease',
                zIndex: 10,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
                textAlign: 'center',
                overflow: 'hidden',
              }}
            >
              {/* Real Closed Box Photo */}
              <img
                src="/assets/hamper/box-closed.webp"
                alt="Closed Navy Keepsake Box"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: 'scale(1.08)',
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}
              />

              {/* Warm Candlelight Rim & Vignette */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'radial-gradient(circle at 80% 18%, rgba(255, 200, 125, 0.14) 0%, rgba(6, 13, 22, 0.2) 45%, rgba(6, 13, 22, 0.58) 100%)',
                  pointerEvents: 'none',
                }}
              />

              {/* Exact Circular Flaura Sticker Logo */}
              <div
                className={isSealed ? 'flaura-wax-seal-glow' : ''}
                style={{
                  width: compact ? '76px' : '94px',
                  height: compact ? '76px' : '94px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  position: 'relative',
                  zIndex: 2,
                  marginBottom: '10px',
                  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.55)',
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

              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  fontFamily: 'Playfair Display, Georgia, serif',
                  fontSize: compact ? '13.5px' : '15.5px',
                  fontWeight: 600,
                  color: '#F5EBDD',
                  letterSpacing: '0.03em',
                  textShadow: '0 2px 6px rgba(0,0,0,0.75)',
                }}
              >
                {boxTitle}
              </div>
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  fontSize: '10.5px',
                  color: '#E5C68D',
                  marginTop: '3px',
                  textShadow: '0 1px 4px rgba(0,0,0,0.8)',
                }}
              >
                {sealName} • {selectedItems.length} Creations
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
