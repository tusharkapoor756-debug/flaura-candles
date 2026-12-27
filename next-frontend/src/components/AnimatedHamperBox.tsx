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
  const boxDepth = compact ? 40 : 48;

  return (
    <div className="flaura-hamper-wrapper" style={{ width: '100%' }}>
      <style>{`
        @keyframes flauraCandleDrop {
          0% {
            opacity: 0;
            transform: translateZ(64px) translateY(-26px) scale(0.74) rotateX(-42deg) rotateZ(3deg);
          }
          65% {
            opacity: 1;
            transform: translateZ(14px) translateY(3px) scale(1.09) rotateX(-20deg) rotateZ(12deg);
          }
          100% {
            opacity: 1;
            transform: translateZ(18px) translateY(0px) scale(1.06) rotateX(-24deg) rotateZ(10deg);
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
          animation: flauraCandleDrop 0.62s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }

        .flaura-candle-3d-item {
          transform: translateZ(18px) rotateX(-24deg) rotateZ(10deg) scale(1.06);
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.28s ease;
        }

        .flaura-candle-3d-item:hover {
          transform: translateZ(24px) rotateX(-24deg) rotateZ(10deg) scale(1.11);
        }

        .flaura-candle-sealed {
          transform: translateZ(0px) rotateX(0deg) rotateZ(0deg) scale(0.92) !important;
          opacity: 0 !important;
          pointer-events: none !important;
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
          padding: compact ? '28px 22px 46px' : '36px 28px 56px',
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
            maxWidth: compact ? '248px' : '292px',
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
              borderRadius: '1px',
              background: '#050B14',
              transform: `translateZ(-${boxDepth}px)`,
              pointerEvents: 'none',
            }}
          />

          {/* 3D Outer Navy-Blue Front Wall (Seamless 3-Inch Box Depth) */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '100%',
              height: `${boxDepth}px`,
              background:
                'linear-gradient(180deg, #1E3656 0%, #112136 55%, #07101C 100%)',
              boxShadow:
                'inset 0 1px 0 rgba(201, 164, 106, 0.42), inset 0 -6px 14px rgba(0, 0, 0, 0.7), inset 1px 0 0 rgba(201, 164, 106, 0.22), inset -1px 0 0 rgba(201, 164, 106, 0.22)',
              borderRadius: '0 0 1px 1px',
              transformOrigin: 'top center',
              transform: 'rotateX(-90deg)',
              pointerEvents: 'none',
            }}
          />

          {/* 3D Outer Navy-Blue Right Wall (Seamless 3-Inch Box Depth) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: '100%',
              width: `${boxDepth}px`,
              background:
                'linear-gradient(90deg, #162943 0%, #0C1829 60%, #060D17 100%)',
              boxShadow:
                'inset 1px 0 0 rgba(201, 164, 106, 0.36), inset -6px 0 14px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(201, 164, 106, 0.18), inset 0 -1px 0 rgba(0, 0, 0, 0.75)',
              borderRadius: '0 1px 1px 0',
              transformOrigin: 'left center',
              transform: 'rotateY(90deg)',
              pointerEvents: 'none',
            }}
          />

          {/* Real Navy-Blue Keepsake Box Top Rim & Interior */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: '1px',
              padding: compact ? '13px' : '16px',
              background: 'linear-gradient(145deg, #1B304D 0%, #0D1B2E 100%)',
              boxShadow:
                'inset 0 0 0 1.5px rgba(201, 164, 106, 0.42), inset 0 0 24px rgba(0, 0, 0, 0.75)',
              transformStyle: 'preserve-3d',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Recessed Inner Shredded Paper Bed (preserve-3d kept intact) */}
            <div
              style={{
                position: 'relative',
                flex: 1,
                borderRadius: '3px',
                padding: compact ? '10px' : '12px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                transformStyle: 'preserve-3d',
                boxShadow:
                  'inset 0 10px 22px rgba(0, 0, 0, 0.78), inset 0 0 10px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(8, 16, 28, 0.9)',
              }}
            >
              {/* Clipped Shredded Paper Photo Layer */}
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
                  alt="Open Navy Keepsake Box"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: 'scale(1.14)',
                    filter: 'contrast(1.06) brightness(0.92)',
                    userSelect: 'none',
                  }}
                />
                {/* Inner Rim Shadow Overlay */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    boxShadow: 'inset 0 10px 20px rgba(0, 0, 0, 0.72), inset 0 -6px 14px rgba(0, 0, 0, 0.5)',
                  }}
                />
              </div>

              {/* Candle Slots Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
                  gap: compact ? '10px' : '14px',
                  position: 'relative',
                  zIndex: 2,
                  transformStyle: 'preserve-3d',
                }}
              >
                {Array.from({ length: maxSlots }).map((_, idx) => {
                  const item = selectedItems[idx];
                  const isNew = item ? newlyAddedIds.has(item.id) : false;

                  return (
                    <div
                      key={item ? `${item.id}-${idx}` : `empty-${idx}`}
                      style={{
                        aspectRatio: '1 / 1',
                        position: 'relative',
                        transformStyle: 'preserve-3d',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {item ? (
                        <>
                          {/* Realistic Contact Shadow on Shredded Paper Bed */}
                          <div
                            style={{
                              position: 'absolute',
                              inset: '6%',
                              borderRadius: '50%',
                              background:
                                'radial-gradient(ellipse at center, rgba(6, 4, 2, 0.88) 18%, rgba(6, 4, 2, 0.45) 58%, transparent 78%)',
                              filter: 'blur(4px)',
                              transform: 'translateZ(1px) translateY(5px) scale(1.02)',
                              opacity: isSealed ? 0 : 1,
                              transition: 'opacity 0.25s ease',
                              pointerEvents: 'none',
                            }}
                          />

                          {/* 3D Upright/Angled Candle Product */}
                          <div
                            className={`flaura-candle-3d-item ${isNew && !isSealed ? 'flaura-candle-enter' : ''} ${isSealed ? 'flaura-candle-sealed' : ''}`}
                            style={{
                              position: 'relative',
                              width: '92%',
                              height: '92%',
                              borderRadius: '14px',
                              transformStyle: 'preserve-3d',
                            }}
                          >
                            {/* 3D Extruded Pedestal/Base Thickness Layer */}
                            <div
                              style={{
                                position: 'absolute',
                                inset: 0,
                                borderRadius: '14px',
                                background:
                                  'linear-gradient(160deg, #3b2d1f 0%, #140f0a 100%)',
                                border: '1px solid rgba(201, 164, 106, 0.35)',
                                boxShadow: '0 10px 18px rgba(0, 0, 0, 0.75)',
                                transform: 'translateZ(-5px)',
                                pointerEvents: 'none',
                              }}
                            />

                            {/* Front Product Face with Clipped Image & Specular Rim */}
                            <div
                              style={{
                                position: 'relative',
                                width: '100%',
                                height: '100%',
                                borderRadius: '14px',
                                background:
                                  'linear-gradient(155deg, #2b221a 0%, #15100c 100%)',
                                boxShadow:
                                  'inset 0 1px 2px rgba(255, 232, 195, 0.45), 0 2px 6px rgba(0, 0, 0, 0.5)',
                                border: '1px solid rgba(229, 198, 141, 0.58)',
                                overflow: 'hidden',
                              }}
                            >
                              <img
                                src={getProductImgSrc(item.primary_rel)}
                                alt={item.name}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover',
                                  display: 'block',
                                  filter: 'contrast(1.06) saturate(1.08)',
                                }}
                              />

                              {/* 3D Glass/Ceramic Specular Rim Highlight */}
                              <div
                                style={{
                                  position: 'absolute',
                                  inset: 0,
                                  background:
                                    'linear-gradient(125deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.05) 24%, transparent 48%, rgba(255, 206, 138, 0.14) 86%, rgba(255, 235, 198, 0.26) 100%)',
                                  pointerEvents: 'none',
                                }}
                              />

                              {/* Sleek Name Label */}
                              <div
                                style={{
                                  position: 'absolute',
                                  bottom: 0,
                                  left: 0,
                                  right: 0,
                                  background:
                                    'linear-gradient(to top, rgba(10, 8, 6, 0.94) 22%, transparent)',
                                  padding: '12px 6px 4px 6px',
                                  fontSize: '8.5px',
                                  fontWeight: 600,
                                  color: '#F5EBDD',
                                  textAlign: 'center',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  textShadow: '0 1px 2px rgba(0,0,0,0.9)',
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
                                    background: 'rgba(18, 15, 12, 0.9)',
                                    color: '#C9A46A',
                                    border: '1px solid rgba(201, 164, 106, 0.65)',
                                    fontSize: '10px',
                                    lineHeight: 1,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    zIndex: 4,
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.6)',
                                  }}
                                >
                                  ✕
                                </button>
                              )}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div
                          style={{
                            width: '92%',
                            height: '92%',
                            borderRadius: '14px',
                            border: '1.5px dashed rgba(130, 105, 70, 0.48)',
                            background:
                              'radial-gradient(circle, rgba(245, 235, 220, 0.28) 0%, rgba(215, 198, 174, 0.12) 100%)',
                            boxShadow: 'inset 0 4px 10px rgba(0, 0, 0, 0.24)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '9.5px',
                            color: '#6E5A42',
                            fontWeight: 600,
                            textAlign: 'center',
                            opacity: 0.82,
                            textShadow: '0 1px 2px rgba(255,255,255,0.45)',
                            transform: 'translateZ(1px)',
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
                inset: '-2px',
                borderRadius: '2px',
                background: '#0A1624',
                border: '1.5px solid rgba(201, 164, 106, 0.55)',
                boxShadow: isSealed
                  ? 'inset 0 1px 0 rgba(255, 224, 175, 0.28), inset 0 0 28px rgba(0, 0, 0, 0.45), 0 10px 24px rgba(0,0,0,0.68)'
                  : 'none',
                transformOrigin: 'top center',
                transform: isSealed
                  ? 'translateZ(2px) rotateX(0deg) translateY(0%)'
                  : 'translateZ(2px) rotateX(78deg) translateY(-108%)',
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
              {/* Clean Matte Navy-Blue Cardboard Lid Surface (No Duplicate Sticker) */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(145deg, #28456A 0%, #1C3352 50%, #12233A 100%)',
                  boxShadow:
                    'inset 0 0 0 1px rgba(255, 255, 255, 0.08), inset 0 -12px 24px rgba(0, 0, 0, 0.45)',
                  pointerEvents: 'none',
                }}
              />

              {/* Warm Candlelight Rim & Vignette */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'radial-gradient(circle at 80% 18%, rgba(255, 200, 125, 0.16) 0%, rgba(6, 13, 22, 0.15) 45%, rgba(6, 13, 22, 0.55) 100%)',
                  pointerEvents: 'none',
                }}
              />

              {/* Exact Circular Flaura Sticker Logo */}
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
