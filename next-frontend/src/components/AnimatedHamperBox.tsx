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

      {/* 3D Perspective Stage */}
      <div
        style={{
          perspective: '1100px',
          width: '100%',
        }}
      >
        {/* Luxury Navy-Blue Keepsake Box Base */}
        <div
          style={{
            position: 'relative',
            borderRadius: '14px',
            padding: compact ? '12px' : '16px',
            background: 'linear-gradient(145deg, #0D1B2A 0%, #09131E 60%, #050B12 100%)',
            border: '2px solid rgba(201, 164, 106, 0.45)',
            boxShadow:
              '0 18px 36px rgba(0, 0, 0, 0.65), inset 0 0 24px rgba(0, 0, 0, 0.6)',
            overflow: 'hidden',
            transformStyle: 'preserve-3d',
            transition: 'transform 0.5s ease',
          }}
        >
          {/* Inner Gold Trim */}
          <div
            style={{
              position: 'relative',
              borderRadius: '10px',
              padding: compact ? '10px' : '14px',
              border: '1px solid rgba(201, 164, 106, 0.28)',
              /* Cream shredded paper bed texture */
              background: `
                radial-gradient(circle at 20% 30%, rgba(245, 235, 221, 0.14) 0%, transparent 55%),
                radial-gradient(circle at 80% 70%, rgba(235, 220, 198, 0.12) 0%, transparent 55%),
                repeating-linear-gradient(
                  35deg,
                  rgba(245, 235, 221, 0.08) 0px,
                  rgba(245, 235, 221, 0.08) 2px,
                  transparent 2px,
                  transparent 9px
                ),
                repeating-linear-gradient(
                  -40deg,
                  rgba(232, 216, 192, 0.07) 0px,
                  rgba(232, 216, 192, 0.07) 2px,
                  transparent 2px,
                  transparent 11px
                ),
                linear-gradient(180deg, #F3E9D8 0%, #E7D8C0 100%)
              `,
              boxShadow: 'inset 0 6px 18px rgba(15, 12, 8, 0.35)',
              minHeight: compact ? '160px' : '210px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            {/* Candle Slots Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
                gap: compact ? '8px' : '10px',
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
                      borderRadius: '10px',
                      border: item
                        ? '1.5px solid #C9A46A'
                        : '1.5px dashed rgba(130, 105, 70, 0.4)',
                      background: item
                        ? 'linear-gradient(160deg, #1E1813 0%, #110E0B 100%)'
                        : 'rgba(255, 250, 242, 0.45)',
                      boxShadow: item
                        ? '0 8px 16px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(201, 164, 106, 0.2)'
                        : 'inset 0 2px 6px rgba(0, 0, 0, 0.08)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      overflow: 'hidden',
                      padding: '4px',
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
                            borderRadius: '7px',
                          }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            background: 'linear-gradient(to top, rgba(10,8,6,0.9), transparent)',
                            padding: '10px 4px 3px 4px',
                            fontSize: '9px',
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
                              background: 'rgba(18, 15, 12, 0.85)',
                              color: '#C9A46A',
                              border: '1px solid rgba(201, 164, 106, 0.5)',
                              fontSize: '10px',
                              lineHeight: 1,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            ✕
                          </button>
                        )}
                      </>
                    ) : (
                      <div
                        style={{
                          fontSize: '10px',
                          color: '#8C7456',
                          fontWeight: 500,
                          textAlign: 'center',
                          opacity: 0.75,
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

          {/* 3D Animated Luxury Lid */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '12px',
              background:
                'linear-gradient(135deg, #102236 0%, #0A1624 55%, #060D16 100%)',
              border: '2px solid rgba(201, 164, 106, 0.65)',
              boxShadow: isSealed
                ? 'inset 0 0 30px rgba(201, 164, 106, 0.15), 0 12px 28px rgba(0,0,0,0.6)'
                : 'none',
              transformOrigin: 'top center',
              transform: isSealed
                ? 'rotateX(0deg) translateY(0%)'
                : 'rotateX(78deg) translateY(-108%)',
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
            }}
          >
            {/* Satin Ribbon Cross */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: '50%',
                width: '26px',
                transform: 'translateX(-50%)',
                background:
                  'linear-gradient(90deg, rgba(163,125,67,0.25), rgba(201,164,106,0.55), rgba(163,125,67,0.25))',
                borderLeft: '1px solid rgba(201, 164, 106, 0.5)',
                borderRight: '1px solid rgba(201, 164, 106, 0.5)',
                pointerEvents: 'none',
              }}
            />

            {/* Golden Flaura Wax Seal */}
            <div
              className={isSealed ? 'flaura-wax-seal-glow' : ''}
              style={{
                width: compact ? '62px' : '76px',
                height: compact ? '62px' : '76px',
                borderRadius: '50%',
                background:
                  'radial-gradient(circle at 35% 30%, #F2D69B 0%, #C9A46A 55%, #8F6B32 100%)',
                border: '2px solid #F7E4BA',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                zIndex: 2,
                marginBottom: '10px',
              }}
            >
              <span
                style={{
                  fontFamily: 'Playfair Display, Georgia, serif',
                  fontSize: compact ? '20px' : '24px',
                  fontWeight: 700,
                  color: '#1A130B',
                  lineHeight: 1,
                }}
              >
                F
              </span>
              <span
                style={{
                  fontSize: '7px',
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: '#2A1F12',
                  fontWeight: 700,
                  marginTop: '2px',
                }}
              >
                FLAURA
              </span>
            </div>

            <div
              style={{
                position: 'relative',
                zIndex: 2,
                fontFamily: 'Playfair Display, Georgia, serif',
                fontSize: compact ? '14px' : '16px',
                fontWeight: 600,
                color: '#F5EBDD',
                letterSpacing: '0.03em',
              }}
            >
              {boxTitle}
            </div>
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                fontSize: '11px',
                color: '#C9A46A',
                marginTop: '3px',
              }}
            >
              {sealName} • {selectedItems.length} Creations
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
