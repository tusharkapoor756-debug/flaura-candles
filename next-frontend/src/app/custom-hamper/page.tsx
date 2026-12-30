'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import initialProductsData from '../../../public/products.json';
import DynamicAnnouncementBar from '@/components/DynamicAnnouncementBar';
import Footer from '@/components/Footer';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  category: string;
  dimensions?: string;
  scent_profile?: string;
  burn_time?: string;
  wax_type?: string;
  weight?: string;
  primary_rel?: string;
  inStock?: boolean;
}

interface BoxOption {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  image: string;
  inStock?: boolean;
}

interface HamperConfig {
  maxItems: number;
  discountPercent: number;
  discountMinItems: number;
  boxes: BoxOption[];
  seals: string[];
}

const FALLBACK_BOXES: BoxOption[] = [
  {
    id: 'box-pine-wooden',
    title: 'Signature Navy Keepsake Box',
    subtitle: 'Signature 8×8×3″ navy-blue keepsake box with shredded paper bed & botanical seal',
    price: 299,
    image: '/assets/reference_crops/story_candle_hd.jpg',
    inStock: true,
  },
  {
    id: 'bag-hamper',
    title: 'Signature Flaura Hamper Bag',
    subtitle: 'Luxury structured gift bag with satin ribbon handles & shredded tissue bed',
    price: 99,
    image: '/assets/reference_crops/ref_col_hamper_hd.jpg',
    inStock: true,
  },
];

export default function CustomHamperPage() {
  const [products, setProducts] = useState<Product[]>(initialProductsData as Product[]);
  const [visibleCount, setVisibleCount] = useState(10);
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1); // 1: Box, 2: Candles, 3: Card & Order

  const [hamperConfig, setHamperConfig] = useState<HamperConfig>({
    maxItems: 6,
    discountPercent: 10,
    discountMinItems: 4,
    boxes: [],
    seals: ['Bespoke Flaura Monogram', 'Golden Botanical Wreath', 'Royal Atelier Crown', 'Handcrafted With Love']
  });

  // User Selection
  const [selectedBox, setSelectedBox] = useState<BoxOption | null>(null);
  const [selectedItems, setSelectedItems] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [giftNote, setGiftNote] = useState<string>('');
  const [selectedSeal, setSelectedSeal] = useState<string>('');
  const [recipientName, setRecipientName] = useState<string>('');

  // Mobile Drawer for Quick Inspection
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const { addToCart } = useCart();

  useEffect(() => {
    fetch('/api/products')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        }
      })
      .catch(err => console.error('Failed to sync live products:', err));

    fetch('/api/hamper-config')
      .then(res => res.json())
      .then(confData => {
        if (confData && Array.isArray(confData.boxes)) {
          const normalizedBoxes: BoxOption[] = confData.boxes.map((box: BoxOption) => {
            const isLegacyPine =
              box.id === 'box-pine-wooden' ||
              /pine\s*(?:wood|wooden)?\s*(?:crate|box)|artisanal\s+wooden/i.test(box.title || '');
            if (!isLegacyPine) return box;
            return {
              ...box,
              title: /pine\s*(?:wood|wooden)?\s*(?:crate|box)|artisanal\s+wooden/i.test(box.title || '')
                ? 'Signature Navy Keepsake Box'
                : box.title || 'Signature Navy Keepsake Box',
              subtitle: /pine\s*(?:wood|wooden)?\s*(?:crate|box)|wooden\s*pine/i.test(box.subtitle || '')
                ? 'Signature 8×8×3″ navy-blue keepsake box with shredded paper bed & botanical seal'
                : box.subtitle,
            };
          });
          const hasBag = normalizedBoxes.some(
            b => b.id === 'bag-hamper' || b.id === 'box-hamper-bag' || /hamper\s*bag/i.test(b.title)
          );
          if (!hasBag && normalizedBoxes.length > 0) {
            normalizedBoxes.splice(1, 0, FALLBACK_BOXES[1]);
          }
          const availableBoxes = normalizedBoxes.filter(b => b.inStock !== false);
          const finalBoxes = availableBoxes.length > 0 ? availableBoxes : (normalizedBoxes.length > 0 ? normalizedBoxes : FALLBACK_BOXES);
          setHamperConfig({ ...confData, boxes: finalBoxes });
          setSelectedBox(finalBoxes[0]);
          if (confData.seals && confData.seals.length > 0) {
            setSelectedSeal(confData.seals[0]);
          }
        } else {
          setHamperConfig(prev => ({ ...prev, boxes: FALLBACK_BOXES }));
          setSelectedBox(FALLBACK_BOXES[0]);
        }
      })
      .catch(err => {
        console.error(err);
        setHamperConfig(prev => ({ ...prev, boxes: FALLBACK_BOXES }));
        setSelectedBox(FALLBACK_BOXES[0]);
      });
  }, []);

  const getProductImgSrc = (primary_rel?: string) => {
    if (!primary_rel) return '/assets/reference_crops/ref_col_floral_hd.webp';
    if (primary_rel.startsWith('/') || primary_rel.startsWith('http') || primary_rel.startsWith('data:')) return primary_rel;
    return `/products/${primary_rel}`;
  };

  const categories = useMemo(() => {
    const list = Array.from(new Set(products.map(p => p.category))).filter(Boolean);
    return ['ALL', ...list];
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'ALL') return products;
    return products.filter(p => p.category === activeCategory);
  }, [products, activeCategory]);

  const visibleProducts = useMemo(() => {
    return filteredProducts.slice(0, visibleCount);
  }, [filteredProducts, visibleCount]);

  const comboProducts = useMemo(() => {
    return products.filter(p => (p.category || '').toLowerCase().trim() === 'gift hampers');
  }, [products]);

  const maxSlots = hamperConfig.maxItems || 6;

  const addProductToHamper = (product: Product) => {
    if (selectedItems.length >= maxSlots) {
      alert(`You can select up to ${maxSlots} items for this luxury hamper. Remove an item to replace.`);
      return;
    }
    setSelectedItems(prev => [...prev, product]);
  };

  const decrementProductInHamper = (productId: string) => {
    setSelectedItems(prev => {
      let idx = -1;
      for (let i = prev.length - 1; i >= 0; i--) {
        if (prev[i].id === productId) {
          idx = i;
          break;
        }
      }
      if (idx === -1) return prev;
      return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
    });
  };

  const removeSlotAtIndex = (slotIdx: number) => {
    setSelectedItems(prev => prev.filter((_, i) => i !== slotIdx));
  };

  // Pricing & Discounts
  const itemsSubtotal = selectedItems.reduce((sum, item) => sum + item.price, 0);
  const boxPrice = selectedBox ? selectedBox.price : 0;
  
  // Tier Discount (0% disables discount; clamp to [0, 100])
  const rawDiscountPercent = Number(hamperConfig.discountPercent ?? 10);
  const discountPercent = Number.isFinite(rawDiscountPercent)
    ? Math.min(100, Math.max(0, rawDiscountPercent))
    : 10;
  const rawDiscountMinItems = Number(hamperConfig.discountMinItems ?? 4);
  const discountMinItems = Number.isFinite(rawDiscountMinItems)
    ? Math.max(1, Math.floor(rawDiscountMinItems))
    : 4;
  const isDiscountEligible = discountPercent > 0 && selectedItems.length >= discountMinItems;
  const discountAmount = isDiscountEligible
    ? Math.round((itemsSubtotal * discountPercent) / 100)
    : 0;

  const totalHamperPrice = itemsSubtotal + boxPrice - discountAmount;

  // Add Custom Hamper to Bag
  const handleAddHamperToBag = () => {
    if (!selectedBox) {
      alert('Please choose a presentation box.');
      return;
    }
    if (selectedItems.length < 2) {
      alert('Please select at least 2 creations to craft your hamper.');
      return;
    }

    const title = `Bespoke Hamper: ${selectedBox.title} (${selectedItems.length} Items)`;
    addToCart(
      {
        id: `hamper-${Date.now()}`,
        name: title,
        slug: 'custom-hamper',
        price: totalHamperPrice,
        primary_rel: selectedBox.image,
        category: 'Gift Hampers',
        hamperBoxId: selectedBox.id,
        hamperItemIds: selectedItems.map(i => i.id),
      },
      1
    );
    setMobileDrawerOpen(false);
  };

  // Order via WhatsApp Concierge
  const handleOrderWhatsApp = () => {
    if (!selectedBox) return;
    if (selectedItems.length < 2) {
      alert('Please pick at least 2 candle items to build your hamper.');
      return;
    }

    const grouped = new Map<string, { product: Product; qty: number }>();
    selectedItems.forEach(item => {
      const existing = grouped.get(item.id);
      if (existing) existing.qty += 1;
      else grouped.set(item.id, { product: item, qty: 1 });
    });
    const itemsStr = Array.from(grouped.values())
      .map(({ product, qty }, idx) => `  ${idx + 1}. ${qty > 1 ? `${qty} × ` : ''}${product.name} (₹${product.price * qty})`)
      .join('%0A');
    const msg = `Hello Flaura Studio! ✨%0A%0AI would like to order a *Custom Bespoke Luxury Hamper*:%0A%0A*🎁 Packaging:* ${encodeURIComponent(selectedBox.title)} (₹${selectedBox.price})%0A*🕯️ Chosen Creations (${selectedItems.length}/${maxSlots}):*%0A${itemsStr}%0A%0A*💌 Personal Calligraphy Note For:* ${encodeURIComponent(recipientName || 'Gift Recipient')}%0A*Message:* "${encodeURIComponent(giftNote || 'With warm glowing wishes')}"%0A*Wax Seal:* ${encodeURIComponent(selectedSeal)}%0A%0A*Total Hamper Value: ₹${totalHamperPrice}*%0A${discountAmount > 0 ? `(Includes Special Hamper Savings: -₹${discountAmount})%0A` : ''}(Free Pan-India Delivery & Gift Wrapping Included)%0A%0APlease confirm my booking!`;
    window.open(`https://wa.me/919999217589?text=${msg}`, '_blank');
  };

  return (
    <div style={{ background: '#080705', minHeight: '100vh', color: '#F5EBDD', paddingBottom: '130px' }}>
      {/* Dynamic Rotating Announcement Bar */}
      <DynamicAnnouncementBar />

      {/* Header with Exit & Home Navigation */}
      <header className="header-exact">
        <div className="container header-inner-exact" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          
          {/* Left: Quick Exit To Home / Back Link */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Link
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                color: '#C9A46A',
                background: 'rgba(201, 164, 106, 0.1)',
                border: '1px solid rgba(201, 164, 106, 0.25)',
                padding: '6px 12px',
                borderRadius: '20px',
                fontSize: '11px',
                fontWeight: 600,
                textDecoration: 'none',
                letterSpacing: '0.04em',
                transition: 'all 0.2s ease'
              }}
              title="Exit hamper builder and return to Flaura home"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"></line>
                <polyline points="12 19 5 12 12 5"></polyline>
              </svg>
              <span>Exit To Home</span>
            </Link>
          </div>

          {/* Center Brand Logo */}
          <Link href="/" className="brand-logo-real-wrap">
            <img
              src="/assets/logo/header_brand_logo.png"
              alt="FLAURA Scented Candles"
              className="brand-logo-img-real"
            />
            <div className="brand-logo-text-real">
              <span className="brand-name-real">FLAURA</span>
              <span className="brand-sub-real">SCENTED CANDLES</span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="desktop-nav-exact">
            <Link href="/" className="nav-link-exact">Home</Link>
            <Link href="/shop" className="nav-link-exact">Shop</Link>
            <Link href="/custom-hamper" className="nav-link-exact active">Gift Hampers</Link>
            <Link href="/about" className="nav-link-exact">About</Link>
            <Link href="/journal" className="nav-link-exact">Journal</Link>
            <Link href="/contact" className="nav-link-exact">Contact</Link>
          </nav>

          {/* Right Action: Browse Catalogue & Close '✕' on mobile */}
          <div className="header-actions-exact" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Link
              href="/shop"
              style={{
                fontSize: '11px',
                color: '#C9A46A',
                border: '1px solid rgba(201, 164, 106, 0.3)',
                padding: '6px 14px',
                borderRadius: '4px',
                textDecoration: 'none',
                textTransform: 'uppercase',
                letterSpacing: '0.08em'
              }}
              className="desktop-nav-exact"
            >
              Browse 70 Candles
            </Link>

            <Link
              href="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(201, 164, 106, 0.25)',
                color: '#F5EBDD',
                textDecoration: 'none',
                fontSize: '15px'
              }}
              aria-label="Exit to Home"
            >
              ✕
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Headline */}
      <section style={{ paddingTop: '28px', paddingBottom: '12px', textAlign: 'center' }}>
        <div className="container">
          <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.14em', color: '#C9A46A', fontWeight: 600 }}>
            Artisanal Bespoke Gifting
          </span>
          <h1 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '2.2rem', margin: '8px 0', color: '#F5EBDD' }}>
            Curate Your Own <strong>Gift Hamper</strong>
          </h1>
          <p style={{ color: '#B8A896', maxWidth: '580px', margin: '0 auto', fontSize: '12px', lineHeight: 1.4 }}>
            Step-by-step bespoke atelier: choose packaging, fill with botanical creations, and seal with royal wax note.
          </p>
        </div>
      </section>

      {/* ================= STEPPER PROGRESS BAR (MOBILE & DESKTOP) ================= */}
      <div className="container" style={{ maxWidth: '860px', marginTop: '16px', marginBottom: '24px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '8px',
            background: '#120F0C',
            border: '1px solid rgba(201, 164, 106, 0.25)',
            borderRadius: '12px',
            padding: '8px'
          }}
        >
          {/* Step 1 Tab */}
          <button
            onClick={() => setCurrentStep(1)}
            style={{
              background: currentStep === 1 ? 'rgba(201, 164, 106, 0.2)' : 'transparent',
              border: currentStep === 1 ? '1px solid #C9A46A' : '1px solid transparent',
              borderRadius: '8px',
              padding: '8px 6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              color: currentStep === 1 ? '#C9A46A' : '#B8A896',
              transition: 'all 0.2s ease'
            }}
          >
            <span
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: currentStep >= 1 ? '#C9A46A' : '#2A241E',
                color: '#080705',
                fontSize: '11px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              1
            </span>
            <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>1. Box / Bag</div>
              <div style={{ fontSize: '9px', opacity: 0.8, display: 'none' }} className="step-desc-desktop">Select Style</div>
            </div>
          </button>

          {/* Step 2 Tab */}
          <button
            onClick={() => {
              if (!selectedBox) {
                alert('Please pick a box first.');
                return;
              }
              setCurrentStep(2);
            }}
            style={{
              background: currentStep === 2 ? 'rgba(201, 164, 106, 0.2)' : 'transparent',
              border: currentStep === 2 ? '1px solid #C9A46A' : '1px solid transparent',
              borderRadius: '8px',
              padding: '8px 6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              color: currentStep === 2 ? '#C9A46A' : '#B8A896',
              transition: 'all 0.2s ease'
            }}
          >
            <span
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: currentStep >= 2 ? '#C9A46A' : '#2A241E',
                color: '#080705',
                fontSize: '11px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              2
            </span>
            <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>
                2. Candles ({selectedItems.length}/{maxSlots})
              </div>
            </div>
          </button>

          {/* Step 3 Tab */}
          <button
            onClick={() => {
              if (selectedItems.length < 2) {
                alert('Please select at least 2 candles in Step 2.');
                return;
              }
              setCurrentStep(3);
            }}
            style={{
              background: currentStep === 3 ? 'rgba(201, 164, 106, 0.2)' : 'transparent',
              border: currentStep === 3 ? '1px solid #C9A46A' : '1px solid transparent',
              borderRadius: '8px',
              padding: '8px 6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              color: currentStep === 3 ? '#C9A46A' : '#B8A896',
              transition: 'all 0.2s ease'
            }}
          >
            <span
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: currentStep === 3 ? '#C9A46A' : '#2A241E',
                color: '#080705',
                fontSize: '11px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              3
            </span>
            <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>3. Seal & Note</div>
            </div>
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="container" style={{ marginTop: '10px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '36px', alignItems: 'start' }}>
          
          {/* ================= DESKTOP STICKY BOX PREVIEW ================= */}
          <div className="desktop-hamper-preview" style={{ position: 'sticky', top: '90px' }}>
            <div
              style={{
                background: '#120F0C',
                border: '1px solid rgba(201, 164, 106, 0.25)',
                borderRadius: '16px',
                padding: '24px',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#C9A46A', fontWeight: 600 }}>
                  Curated Hamper Showcase
                </span>
                <span style={{ fontSize: '11px', background: 'rgba(201, 164, 106, 0.15)', color: '#C9A46A', padding: '3px 8px', borderRadius: '12px' }}>
                  {selectedItems.length}/{maxSlots} Filled
                </span>
              </div>

              {/* Main Packaging Image */}
              <div
                style={{
                  width: '100%',
                  height: '220px',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  position: 'relative',
                  marginBottom: '16px',
                  border: '1px solid rgba(201, 164, 106, 0.2)',
                  background: '#080705'
                }}
              >
                {selectedBox ? (
                  <>
                    <img
                      src={selectedBox.image}
                      alt={selectedBox.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        background: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
                        padding: '12px 14px'
                      }}
                    >
                      <div style={{ color: '#F5EBDD', fontSize: '14px', fontWeight: 600 }}>{selectedBox.title}</div>
                      <div style={{ color: '#C9A46A', fontSize: '12px' }}>Packaging Included • ₹{selectedBox.price}</div>
                    </div>
                  </>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#888' }}>
                    Select a box style below
                  </div>
                )}
              </div>

              {/* Clean Selected Items List */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#C9A46A', fontWeight: 600 }}>
                    Added Creations ({selectedItems.length}/{maxSlots})
                  </span>
                  {selectedItems.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedItems([])}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#B8A896',
                        fontSize: '11px',
                        cursor: 'pointer',
                        textDecoration: 'underline',
                        padding: 0,
                      }}
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {selectedItems.length === 0 ? (
                  <div
                    style={{
                      background: '#0B0907',
                      border: '1px dashed rgba(201, 164, 106, 0.25)',
                      borderRadius: '8px',
                      padding: '14px',
                      textAlign: 'center',
                      fontSize: '12px',
                      color: '#8E8070',
                    }}
                  >
                    Select 2 to {maxSlots} candles from the cards to add them to your hamper.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '240px', overflowY: 'auto' }}>
                    {selectedItems.map((item, idx) => (
                      <div
                        key={`${item.id}-${idx}`}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          background: '#0B0907',
                          border: '1px solid rgba(201, 164, 106, 0.18)',
                          borderRadius: '8px',
                          padding: '8px 10px',
                        }}
                      >
                        <img
                          src={getProductImgSrc(item.primary_rel)}
                          alt={item.name}
                          style={{ width: '38px', height: '38px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: '12px', fontWeight: 600, color: '#F5EBDD', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {item.name}
                          </div>
                          <div style={{ fontSize: '11px', color: '#C9A46A', fontWeight: 600 }}>₹{item.price}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSlotAtIndex(idx)}
                          aria-label={`Remove ${item.name}`}
                          style={{
                            background: 'rgba(248, 113, 113, 0.1)',
                            border: '1px solid rgba(248, 113, 113, 0.25)',
                            color: '#F87171',
                            width: '24px',
                            height: '24px',
                            borderRadius: '6px',
                            fontSize: '12px',
                            cursor: 'pointer',
                            flexShrink: 0,
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Calligraphy Card Preview */}
              {giftNote && (
                <div style={{ background: '#FAF7F1', color: '#14110E', borderRadius: '8px', padding: '12px', marginBottom: '16px', border: '1px solid #D4AF37' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: '#8A7A68', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                    <span>For: {recipientName || 'Gift Recipient'}</span>
                    <span>{selectedSeal}</span>
                  </div>
                  <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontStyle: 'italic', fontSize: '12px', lineHeight: 1.4 }}>
                    &ldquo;{giftNote}&rdquo;
                  </div>
                </div>
              )}

              {/* Price Breakdown */}
              <div style={{ borderTop: '1px solid rgba(201, 164, 106, 0.15)', paddingTop: '12px', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#B8A896', marginBottom: '4px' }}>
                  <span>Packaging (Box / Bag):</span>
                  <span>₹{boxPrice}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#B8A896', marginBottom: '4px' }}>
                  <span>Creations ({selectedItems.length}):</span>
                  <span>₹{itemsSubtotal}</span>
                </div>
                {discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#34D399', marginBottom: '4px' }}>
                    <span>Special Bundle Savings ({discountPercent}%):</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 700, color: '#F5EBDD', paddingTop: '8px', borderTop: '1px solid rgba(201, 164, 106, 0.2)' }}>
                  <span>Hamper Total:</span>
                  <span style={{ color: '#C9A46A' }}>₹{totalHamperPrice}</span>
                </div>
              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={handleAddHamperToBag}
                  style={{
                    width: '100%',
                    background: '#C9A46A',
                    color: '#080705',
                    border: 'none',
                    padding: '12px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    cursor: 'pointer'
                  }}
                >
                  🛍️ Add Custom Hamper To Bag
                </button>

                <button
                  type="button"
                  onClick={handleOrderWhatsApp}
                  style={{
                    width: '100%',
                    background: '#25D366',
                    color: '#080705',
                    border: 'none',
                    padding: '12px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <span>💬 Order Hamper on WhatsApp</span>
                </button>
              </div>
            </div>
          </div>

          {/* ================= STEP-BY-STEP FLOW CONTAINER ================= */}
          <div>

            {/* STEP 1: CHOOSE BOX PACKAGING */}
            {currentStep === 1 && (
              <div style={{ animation: 'fadeIn 0.3s ease' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div>
                    <h2 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '20px', margin: 0 }}>
                      Step 1: Choose Keepsake Box or Hamper Bag
                    </h2>
                    <p style={{ color: '#888', fontSize: '12px', margin: '4px 0 0 0' }}>
                      Pick our Signature Flaura Hamper Bag or upgrade to a Keepsake Box.
                    </p>
                  </div>
                </div>

                <style>{`
                  @keyframes flauraShimmer {
                    0% { background-position: -200% 0; }
                    100% { background-position: 200% 0; }
                  }
                  .flaura-skeleton-shimmer {
                    background: linear-gradient(90deg, #14110E 25%, #241D15 50%, #14110E 75%);
                    background-size: 200% 100%;
                    animation: flauraShimmer 1.5s infinite linear;
                  }
                `}</style>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '24px' }}>
                  {hamperConfig.boxes.length === 0 ? (
                    [0, 1].map(sk => (
                      <div
                        key={sk}
                        style={{
                          background: '#120F0C',
                          border: '1px solid rgba(201, 164, 106, 0.15)',
                          borderRadius: '12px',
                          padding: '14px'
                        }}
                      >
                        <div className="flaura-skeleton-shimmer" style={{ width: '100%', height: '140px', borderRadius: '8px', marginBottom: '12px' }} />
                        <div className="flaura-skeleton-shimmer" style={{ width: '70%', height: '16px', borderRadius: '4px', marginBottom: '8px' }} />
                        <div className="flaura-skeleton-shimmer" style={{ width: '90%', height: '12px', borderRadius: '4px', marginBottom: '12px' }} />
                        <div className="flaura-skeleton-shimmer" style={{ width: '30%', height: '16px', borderRadius: '4px' }} />
                      </div>
                    ))
                  ) : (
                    hamperConfig.boxes.map(box => {
                    const isSelected = selectedBox?.id === box.id;
                    return (
                      <div
                        key={box.id}
                        onClick={() => setSelectedBox(box)}
                        style={{
                          background: isSelected ? '#1A1510' : '#120F0C',
                          border: isSelected ? '2px solid #C9A46A' : '1px solid rgba(201, 164, 106, 0.2)',
                          borderRadius: '12px',
                          padding: '14px',
                          cursor: 'pointer',
                          position: 'relative',
                          transition: 'all 0.2s ease',
                          boxShadow: isSelected ? '0 0 20px rgba(201, 164, 106, 0.25)' : 'none'
                        }}
                      >
                        {isSelected && (
                          <div
                            style={{
                              position: 'absolute',
                              top: '10px',
                              right: '10px',
                              background: '#C9A46A',
                              color: '#080705',
                              width: '22px',
                              height: '22px',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '12px',
                              fontWeight: 'bold',
                              zIndex: 2
                            }}
                          >
                            ✓
                          </div>
                        )}
                        <div style={{ width: '100%', height: '140px', borderRadius: '8px', overflow: 'hidden', marginBottom: '10px', background: '#080705', position: 'relative' }}>
                          <img src={box.image} alt={box.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <span
                            style={{
                              position: 'absolute',
                              top: '8px',
                              left: '8px',
                              background: 'rgba(8, 7, 5, 0.82)',
                              border: '1px solid rgba(201, 164, 106, 0.4)',
                              color: '#C9A46A',
                              fontSize: '10px',
                              fontWeight: 700,
                              padding: '3px 8px',
                              borderRadius: '12px',
                              letterSpacing: '0.04em'
                            }}
                          >
                            {box.id.includes('bag') || /bag/i.test(box.title) ? '👜 Hamper Bag' : '🎁 Keepsake Box'}
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <h3 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '14px', fontWeight: 600, color: '#F5EBDD', margin: '0 0 4px 0' }}>
                            {box.title}
                          </h3>
                          <span style={{ color: '#C9A46A', fontWeight: 700, fontSize: '13px' }}>₹{box.price}</span>
                        </div>
                        <p style={{ fontSize: '11px', color: '#B8A896', margin: 0, lineHeight: 1.35 }}>
                          {box.subtitle}
                        </p>
                      </div>
                    );
                  })
                  )}
                </div>

                {/* Continue to Step 2 Button */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid rgba(201, 164, 106, 0.2)', paddingTop: '16px' }}>
                  <button
                    onClick={() => setCurrentStep(2)}
                    disabled={!selectedBox}
                    style={{
                      background: '#C9A46A',
                      color: '#080705',
                      border: 'none',
                      padding: '12px 24px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      width: '100%',
                      justifyContent: 'center'
                    }}
                  >
                    <span>Next: Select Candles ({maxSlots} Slots)</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: SELECT CANDLES */}
            {currentStep === 2 && (
              <div style={{ animation: 'fadeIn 0.3s ease' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <h2 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '20px', margin: 0 }}>
                      Step 2: Pick 2 to {maxSlots} Candles
                    </h2>
                    <p style={{ color: '#888', fontSize: '12px', margin: '4px 0 0 0' }}>
                      Selected: <strong style={{ color: '#C9A46A' }}>{selectedItems.length} of {maxSlots} items</strong>
                      {isDiscountEligible && (
                        <span style={{ marginLeft: '8px', color: '#34D399', fontWeight: 600 }}>
                          ✦ {discountPercent}% Hamper Savings Applied!
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Selected Box Real Image Summary (Mobile Step 2) */}
                {selectedBox && (
                  <div
                    className="mobile-only-preview"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      background: '#120F0C',
                      border: '1px solid rgba(201, 164, 106, 0.25)',
                      borderRadius: '10px',
                      padding: '10px',
                      marginBottom: '12px',
                    }}
                  >
                    <img
                      src={selectedBox.image}
                      alt={selectedBox.title}
                      style={{ width: '56px', height: '56px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '10px', color: '#C9A46A', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        Chosen Packaging
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: '#F5EBDD', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {selectedBox.title}
                      </div>
                      <div style={{ fontSize: '11px', color: '#B8A896' }}>₹{selectedBox.price}</div>
                    </div>
                  </div>
                )}

                {/* Mobile Selected Visual Chips Bar */}
                <div
                  style={{
                    background: '#120F0C',
                    border: '1px solid rgba(201, 164, 106, 0.25)',
                    borderRadius: '10px',
                    padding: '10px',
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    overflowX: 'auto'
                  }}
                  className="no-scrollbar"
                >
                  <span style={{ fontSize: '11px', color: '#B8A896', whiteSpace: 'nowrap', fontWeight: 600 }}>
                    Selected ({selectedItems.length}):
                  </span>
                  {selectedItems.length === 0 ? (
                    <span style={{ fontSize: '11px', color: '#666', fontStyle: 'italic', whiteSpace: 'nowrap' }}>
                      Tap any candle card below to add
                    </span>
                  ) : (
                    selectedItems.map((item, pillIdx) => (
                      <div
                        key={`${item.id}-${pillIdx}`}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          background: 'rgba(201, 164, 106, 0.15)',
                          border: '1px solid #C9A46A',
                          borderRadius: '20px',
                          padding: '4px 10px',
                          fontSize: '11px',
                          color: '#F5EBDD',
                          whiteSpace: 'nowrap',
                          flexShrink: 0
                        }}
                      >
                        <span>{item.name}</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSlotAtIndex(pillIdx);
                          }}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#F87171',
                            fontSize: '12px',
                            cursor: 'pointer',
                            padding: 0,
                            lineHeight: 1
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Categories Bar */}
                <div
                  style={{
                    display: 'flex',
                    gap: '8px',
                    overflowX: 'auto',
                    paddingBottom: '8px',
                    marginBottom: '14px'
                  }}
                  className="no-scrollbar"
                >
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setActiveCategory(cat)}
                      style={{
                        background: activeCategory === cat ? '#C9A46A' : '#120F0C',
                        color: activeCategory === cat ? '#080705' : '#F5EBDD',
                        border: '1px solid rgba(201, 164, 106, 0.3)',
                        borderRadius: '20px',
                        padding: '6px 14px',
                        fontSize: '11px',
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        cursor: 'pointer',
                        flexShrink: 0
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Candles 2-Column Responsive Grid */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                    gap: '12px',
                    marginBottom: '24px'
                  }}
                >
                  {visibleProducts.map(product => {
                    const itemCount = selectedItems.filter(i => i.id === product.id).length;
                    const isSelected = itemCount > 0;
                    const isFull = selectedItems.length >= maxSlots;
                    return (
                      <div
                        key={product.id}
                        onClick={() => {
                          if (!isSelected) addProductToHamper(product);
                        }}
                        style={{
                          background: isSelected ? '#1C1610' : '#120F0C',
                          border: isSelected ? '2px solid #C9A46A' : '1px solid rgba(201, 164, 106, 0.18)',
                          borderRadius: '10px',
                          padding: '10px',
                          cursor: isSelected ? 'default' : 'pointer',
                          transition: 'all 0.2s ease',
                          position: 'relative'
                        }}
                      >
                        <div style={{ width: '100%', aspectRatio: '1/1', borderRadius: '6px', overflow: 'hidden', marginBottom: '8px', background: '#080705', position: 'relative' }}>
                          <img
                            src={getProductImgSrc(product.primary_rel)}
                            alt={product.name}
                            loading="lazy"
                            decoding="async"
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                          {isSelected && (
                            <div
                              style={{
                                position: 'absolute',
                                top: '6px',
                                right: '6px',
                                background: '#C9A46A',
                                color: '#080705',
                                minWidth: '20px',
                                height: '20px',
                                padding: '0 5px',
                                borderRadius: '10px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '11px',
                                fontWeight: 700
                              }}
                            >
                              {itemCount > 1 ? `${itemCount}×` : '✓'}
                            </div>
                          )}
                        </div>
                        <div style={{ fontSize: '9px', textTransform: 'uppercase', color: '#C9A46A', letterSpacing: '0.06em' }}>
                          {product.category}
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: '#F5EBDD', margin: '3px 0 4px 0', lineHeight: 1.25, height: '30px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                          {product.name}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '12px', color: '#C9A46A', fontWeight: 700 }}>₹{product.price}</span>
                          {isSelected ? (
                            <div
                              onClick={e => e.stopPropagation()}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                background: '#C9A46A',
                                color: '#080705',
                                borderRadius: '5px',
                                padding: '2px 6px',
                                fontSize: '11px',
                                fontWeight: 700
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => decrementProductInHamper(product.id)}
                                aria-label={`Remove one ${product.name}`}
                                style={{ background: 'transparent', border: 'none', color: '#080705', fontWeight: 800, cursor: 'pointer', padding: '0 3px', fontSize: '13px', lineHeight: 1 }}
                              >
                                −
                              </button>
                              <span>{itemCount}</span>
                              <button
                                type="button"
                                disabled={isFull}
                                onClick={() => addProductToHamper(product)}
                                aria-label={`Add one more ${product.name}`}
                                style={{ background: 'transparent', border: 'none', color: '#080705', fontWeight: 800, cursor: isFull ? 'not-allowed' : 'pointer', opacity: isFull ? 0.4 : 1, padding: '0 3px', fontSize: '13px', lineHeight: 1 }}
                              >
                                +
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={e => {
                                e.stopPropagation();
                                addProductToHamper(product);
                              }}
                              style={{
                                fontSize: '10px',
                                padding: '3px 8px',
                                borderRadius: '4px',
                                background: 'rgba(201, 164, 106, 0.12)',
                                border: '1px solid rgba(201, 164, 106, 0.3)',
                                color: '#C9A46A',
                                fontWeight: 700,
                                cursor: 'pointer'
                              }}
                            >
                              + Add
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {filteredProducts.length > visibleCount && (
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
                    <button
                      type="button"
                      onClick={() => setVisibleCount(prev => prev + 10)}
                      style={{
                        background: 'rgba(201, 164, 106, 0.12)',
                        border: '1px solid rgba(201, 164, 106, 0.4)',
                        color: '#C9A46A',
                        padding: '10px 24px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        cursor: 'pointer'
                      }}
                    >
                      Show More Candles ({filteredProducts.length - visibleCount} remaining)
                    </button>
                  </div>
                )}

                {/* Navigation Buttons */}
                <div style={{ display: 'flex', gap: '12px', borderTop: '1px solid rgba(201, 164, 106, 0.2)', paddingTop: '16px' }}>
                  <button
                    onClick={() => setCurrentStep(1)}
                    style={{
                      background: 'transparent',
                      color: '#B8A896',
                      border: '1px solid rgba(201, 164, 106, 0.3)',
                      padding: '12px 20px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    ← Change Box / Bag
                  </button>

                  <button
                    onClick={() => {
                      if (selectedItems.length < 2) {
                        alert('Please pick at least 2 candles to craft a complete hamper.');
                        return;
                      }
                      setCurrentStep(3);
                    }}
                    style={{
                      flex: 1,
                      background: selectedItems.length >= 2 ? '#C9A46A' : '#332E27',
                      color: selectedItems.length >= 2 ? '#080705' : '#888',
                      border: 'none',
                      padding: '12px 20px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      cursor: selectedItems.length >= 2 ? 'pointer' : 'not-allowed',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <span>Next: Seal & Note</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: GIFT NOTE, WAX SEAL & ORDER CONFIRMATION */}
            {currentStep === 3 && (
              <div style={{ animation: 'fadeIn 0.3s ease' }}>
                <h2 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '20px', margin: '0 0 6px 0' }}>
                  Step 3: Personalize Your Hamper &amp; Seal
                </h2>
                <p style={{ color: '#888', fontSize: '12px', margin: '0 0 20px 0' }}>
                  Add recipient name, wax seal motif &amp; handwritten calligraphy note — included complimentary.
                </p>

                {/* Hamper Review Card (Essential for Mobile!) */}
                <div
                  style={{
                    background: '#120F0C',
                    border: '1px solid rgba(201, 164, 106, 0.25)',
                    borderRadius: '12px',
                    padding: '16px',
                    marginBottom: '20px'
                  }}
                >
                  <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#C9A46A', fontWeight: 600, marginBottom: '10px' }}>
                    📦 Hamper Summary
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '12px', borderBottom: '1px solid rgba(201, 164, 106, 0.15)' }}>
                    {selectedBox && (
                      <img src={selectedBox.image} alt="" style={{ width: '50px', height: '50px', borderRadius: '6px', objectFit: 'cover' }} />
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: '#F5EBDD' }}>{selectedBox?.title}</div>
                      <div style={{ fontSize: '11px', color: '#C9A46A' }}>Packaging Price: ₹{selectedBox?.price}</div>
                    </div>
                  </div>

                  <div style={{ paddingTop: '12px' }}>
                    <div style={{ fontSize: '11px', color: '#B8A896', marginBottom: '8px' }}>
                      Selected Creations ({selectedItems.length}):
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {selectedItems.map((item, idx) => (
                        <div key={`${item.id}-${idx}`} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                          <span style={{ color: '#F5EBDD' }}>{idx + 1}. {item.name}</span>
                          <span style={{ color: '#C9A46A', fontWeight: 600 }}>₹{item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total calculation */}
                  <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(201, 164, 106, 0.2)' }}>
                    {discountAmount > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#34D399', marginBottom: '4px' }}>
                        <span>Hamper Bundle Discount:</span>
                        <span>-₹{discountAmount}</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 700, color: '#F5EBDD' }}>
                      <span>Grand Hamper Total:</span>
                      <span style={{ color: '#C9A46A' }}>₹{totalHamperPrice}</span>
                    </div>
                  </div>
                </div>

                {/* Wax Seal & Recipient Inputs */}
                <div
                  style={{
                    background: '#120F0C',
                    border: '1px solid rgba(201, 164, 106, 0.2)',
                    borderRadius: '12px',
                    padding: '16px',
                    marginBottom: '24px'
                  }}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#C9A46A', marginBottom: '6px' }}>
                        Recipient Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Radhika Sharma"
                        value={recipientName}
                        onChange={e => setRecipientName(e.target.value)}
                        style={{
                          width: '100%',
                          background: '#080705',
                          border: '1px solid rgba(201, 164, 106, 0.3)',
                          color: '#F5EBDD',
                          padding: '10px 12px',
                          borderRadius: '6px',
                          fontSize: '13px',
                          outline: 'none'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#C9A46A', marginBottom: '6px' }}>
                        Gold Wax Seal Motif
                      </label>
                      <select
                        value={selectedSeal}
                        onChange={e => setSelectedSeal(e.target.value)}
                        style={{
                          width: '100%',
                          background: '#080705',
                          border: '1px solid rgba(201, 164, 106, 0.3)',
                          color: '#F5EBDD',
                          padding: '10px 12px',
                          borderRadius: '6px',
                          fontSize: '13px',
                          outline: 'none'
                        }}
                      >
                        {hamperConfig.seals.map(seal => (
                          <option key={seal} value={seal}>
                            {seal}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#C9A46A', marginBottom: '6px' }}>
                      Handwritten Calligraphy Message
                    </label>
                    <textarea
                      rows={3}
                      placeholder="e.g. Wishing you warmth, peace and eternal fragrance in your new sanctuary..."
                      value={giftNote}
                      onChange={e => setGiftNote(e.target.value)}
                      style={{
                        width: '100%',
                        background: '#080705',
                        border: '1px solid rgba(201, 164, 106, 0.3)',
                        color: '#F5EBDD',
                        padding: '10px 12px',
                        borderRadius: '6px',
                        fontSize: '13px',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>

                {/* Final Order Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <button
                    onClick={handleAddHamperToBag}
                    style={{
                      width: '100%',
                      background: '#C9A46A',
                      color: '#080705',
                      border: 'none',
                      padding: '14px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      cursor: 'pointer'
                    }}
                  >
                    🛍️ Add Completed Hamper To Bag (₹{totalHamperPrice})
                  </button>

                  <button
                    onClick={handleOrderWhatsApp}
                    style={{
                      width: '100%',
                      background: '#25D366',
                      color: '#080705',
                      border: 'none',
                      padding: '14px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <span>💬 Order Direct on WhatsApp</span>
                  </button>

                  <button
                    onClick={() => setCurrentStep(2)}
                    style={{
                      background: 'transparent',
                      color: '#B8A896',
                      border: 'none',
                      padding: '8px',
                      fontSize: '12px',
                      cursor: 'pointer',
                      textAlign: 'center',
                      textDecoration: 'underline'
                    }}
                  >
                    ← Back to Candle Selection
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Ready-to-Gift Curated Hamper Combos (when present in catalogue) */}
        {comboProducts.length > 0 && (
          <div style={{ marginTop: '48px', paddingTop: '32px', borderTop: '1px solid rgba(201, 164, 106, 0.2)' }}>
            <div style={{ textAlign: 'center', marginBottom: '24px' }}>
              <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.14em', color: '#C9A46A', fontWeight: 600 }}>
                Curated Sets
              </span>
              <h2 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '1.6rem', margin: '6px 0', color: '#F5EBDD' }}>
                Ready-to-Gift <strong>Hamper Combos</strong>
              </h2>
              <p style={{ color: '#B8A896', fontSize: '12px', margin: 0 }}>
                Prefer a pre-curated set? Pick a combo and choose Hamper Bag or Keepsake Box on the product page.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '16px' }}>
              {comboProducts.map(combo => (
                <Link
                  key={combo.id}
                  href={`/product/${combo.slug || combo.id}`}
                  style={{
                    background: '#120F0C',
                    border: '1px solid rgba(201, 164, 106, 0.22)',
                    borderRadius: '12px',
                    padding: '12px',
                    textDecoration: 'none',
                    color: 'inherit',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  <div style={{ width: '100%', aspectRatio: '1/1', borderRadius: '8px', overflow: 'hidden', background: '#080705' }}>
                    <img
                      src={getProductImgSrc(combo.primary_rel)}
                      alt={combo.name}
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#F5EBDD' }}>{combo.name}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#C9A46A' }}>₹{combo.price}</span>
                    <span style={{ fontSize: '11px', color: '#C9A46A' }}>Choose Bag / Box →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ================= MOBILE BOTTOM STICKY PROGRESS BAR ================= */}
      <div
        className="mobile-hamper-bar"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'rgba(18, 15, 12, 0.98)',
          backdropFilter: 'blur(16px)',
          borderTop: '1px solid rgba(201, 164, 106, 0.35)',
          padding: '10px 16px calc(12px + env(safe-area-inset-bottom, 0px))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 9998,
          boxShadow: '0 -8px 25px rgba(0,0,0,0.85)'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '11px', color: '#B8A896' }}>
              Hamper ({selectedItems.length}/{maxSlots})
            </span>
            <button
              onClick={() => setMobileDrawerOpen(true)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#C9A46A',
                fontSize: '11px',
                fontWeight: 600,
                textDecoration: 'underline',
                cursor: 'pointer'
              }}
            >
              View Box ▾
            </button>
          </div>
          <div style={{ fontSize: '17px', fontWeight: 700, color: '#C9A46A' }}>
            ₹{totalHamperPrice}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {currentStep === 1 && (
            <button
              onClick={() => setCurrentStep(2)}
              disabled={!selectedBox}
              style={{
                background: '#C9A46A',
                color: '#080705',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                cursor: 'pointer'
              }}
            >
              Next: Candles →
            </button>
          )}

          {currentStep === 2 && (
            <button
              onClick={() => {
                if (selectedItems.length < 2) {
                  alert('Please select at least 2 candles.');
                  return;
                }
                setCurrentStep(3);
              }}
              style={{
                background: selectedItems.length >= 2 ? '#C9A46A' : '#332E27',
                color: selectedItems.length >= 2 ? '#080705' : '#888',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                cursor: selectedItems.length >= 2 ? 'pointer' : 'not-allowed'
              }}
            >
              Next: Seal & Note →
            </button>
          )}

          {currentStep === 3 && (
            <button
              onClick={handleAddHamperToBag}
              style={{
                background: '#C9A46A',
                color: '#080705',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                cursor: 'pointer'
              }}
            >
              Add To Bag 🛍️
            </button>
          )}
        </div>
      </div>

      {/* ================= MOBILE BOTTOM SHEET (VIEW CURATED BOX) ================= */}
      {mobileDrawerOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(4px)'
          }}
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            style={{
              background: '#14110E',
              borderTop: '2px solid #C9A46A',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px',
              padding: '20px 20px 80px 20px',
              maxHeight: '75vh',
              overflowY: 'auto'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '18px', fontWeight: 600 }}>
                Your Curated Hamper Box
              </div>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                style={{ background: 'transparent', border: 'none', color: '#C9A46A', fontSize: '18px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            {/* Selected box info */}
            {selectedBox && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', background: '#0B0907', borderRadius: '8px', marginBottom: '14px', border: '1px solid rgba(201,164,106,0.2)' }}>
                <img src={selectedBox.image} alt="" style={{ width: '48px', height: '48px', borderRadius: '6px', objectFit: 'cover' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#F5EBDD' }}>{selectedBox.title}</div>
                  <div style={{ fontSize: '11px', color: '#C9A46A' }}>₹{selectedBox.price}</div>
                </div>
              </div>
            )}

            {/* Selected Items */}
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#C9A46A', marginBottom: '8px' }}>
                Creations Inside ({selectedItems.length}/{maxSlots}):
              </div>
              {selectedItems.length === 0 ? (
                <div style={{ fontSize: '12px', color: '#B8A896', fontStyle: 'italic', padding: '10px 0' }}>
                  No candles selected yet. Tap any candle above to add!
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {selectedItems.map((item, i) => (
                    <div key={`${item.id}-${i}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: '#0B0907', borderRadius: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', color: '#C9A46A' }}>{i + 1}.</span>
                        <span style={{ fontSize: '12px', color: '#F5EBDD' }}>{item.name}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '12px', color: '#C9A46A', fontWeight: 600 }}>₹{item.price}</span>
                        <button
                          onClick={() => removeSlotAtIndex(i)}
                          style={{ background: 'transparent', border: 'none', color: '#F87171', fontSize: '12px', cursor: 'pointer' }}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Gift Note preview */}
            {giftNote && (
              <div style={{ background: '#FAF7F1', color: '#14110E', padding: '10px 12px', borderRadius: '6px', fontSize: '11px', marginBottom: '14px' }}>
                <strong>Note for {recipientName || 'Recipient'}:</strong> &ldquo;{giftNote}&rdquo; ({selectedSeal})
              </div>
            )}

            <button
              onClick={handleAddHamperToBag}
              style={{
                width: '100%',
                background: '#C9A46A',
                color: '#080705',
                border: 'none',
                padding: '12px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                cursor: 'pointer',
                marginTop: '10px'
              }}
            >
              Add Completed Hamper to Bag (₹{totalHamperPrice})
            </button>
          </div>
        </div>
      )}

      <div style={{ marginTop: '48px' }}>
        <Footer />
      </div>
    </div>
  );
}
