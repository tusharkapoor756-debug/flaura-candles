'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import Footer from '@/components/Footer';

interface Product {
  id: string;
  sku?: string;
  name: string;
  slug: string;
  category: string;
  collection: string;
  discount_tag: string;
  price: number;
  original_price: number;
  description: string;
  weight_grams?: string;
  dimensions?: string;
  fragrance_notes?: string;
  primary_rel: string;
  gallery_rels?: string[];
  in_stock?: boolean;
}

const DEFAULT_FRAGRANCES = [
  'Lavender',
  'Cardamom',
  'Vanilla',
  'Sandalwood',
  'Sweet Blossom',
  'Ocean Bliss',
  'Coffee',
  'Clove',
  'Jesmin',
  'Orange',
  'Rose',
  'New fragrance',
];

export default function ProductDetailPage() {
  const params = useParams();
  const slugParam = params?.slug as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedQty, setSelectedQty] = useState(1);
  const [fragranceOptions, setFragranceOptions] = useState<string[]>(DEFAULT_FRAGRANCES);
  const [selectedFragrance, setSelectedFragrance] = useState<string>('Lavender');
  const [personalizationNote, setPersonalizationNote] = useState<string>('');
  const [packagingChoice, setPackagingChoice] = useState<'standard' | 'upgraded'>('standard');
  const [singleGiftPackagingFee, setSingleGiftPackagingFee] = useState<number>(49);
  const [comboBoxExtraFee, setComboBoxExtraFee] = useState<number>(149);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState<string>('');
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  const { addToCart, openCart } = useCart();

  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(cfg => {
        if (cfg && Array.isArray(cfg.fragrances) && cfg.fragrances.length > 0) {
          setFragranceOptions(cfg.fragrances);
          setSelectedFragrance(cfg.fragrances[0]);
        }
        if (cfg && typeof cfg.singleGiftPackagingFee === 'number') {
          setSingleGiftPackagingFee(cfg.singleGiftPackagingFee);
        }
        if (cfg && typeof cfg.comboBoxExtraFee === 'number') {
          setComboBoxExtraFee(cfg.comboBoxExtraFee);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        let data: Product[] = [];
        try {
          const res = await fetch('/api/products');
          const apiData = await res.json();
          if (Array.isArray(apiData) && apiData.length > 0) {
            data = apiData;
          }
        } catch {
          // fallback below
        }
        if (data.length === 0) {
          const res = await fetch('/products.json');
          data = await res.json();
        }
        if (Array.isArray(data)) {
          const found = data.find(
            p =>
              p.slug === slugParam ||
              p.id === slugParam ||
              p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === slugParam
          );

          if (found) {
            setProduct(found);
            setActiveImage(found.primary_rel);
            const related = data
              .filter(p => p.category === found.category && p.id !== found.id)
              .slice(0, 4);
            setRelatedProducts(related);
          } else if (data.length > 0) {
            setProduct(data[0]);
            setActiveImage(data[0].primary_rel);
          }
        }
      } catch (err) {
        console.error('Error fetching product:', err);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, [slugParam]);

  const getProductImgSrc = (primary_rel?: string) => {
    if (!primary_rel) return '/assets/reference_crops/ref_col_floral_hd.webp';
    if (primary_rel.startsWith('/uploads') || primary_rel.startsWith('http')) return primary_rel;
    return `/products/${primary_rel}`;
  };

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (pincode.length === 6) {
      setPincodeStatus('✓ Delivery Available in 3-5 Business Days (Free on orders ₹999+)');
    } else {
      setPincodeStatus('Please enter a valid 6-digit Indian PIN code');
    }
  };

  const isHamperCombo = (product?.category || '').toLowerCase().trim() === 'gift hampers';
  const packagingFee = packagingChoice === 'upgraded'
    ? (isHamperCombo ? comboBoxExtraFee : singleGiftPackagingFee)
    : 0;
  const packagingLabel = isHamperCombo
    ? (packagingChoice === 'upgraded' ? `Keepsake Box (+₹${comboBoxExtraFee})` : 'Hamper Bag (Included)')
    : (packagingChoice === 'upgraded' ? `Gift Packaging (+₹${singleGiftPackagingFee})` : 'Normal Packaging (Free)');
  const unitPrice = (product?.price || 0) + packagingFee;

  const handleBuyNowWhatsApp = () => {
    if (!product) return;
    const noteLine = personalizationNote.trim()
      ? `%0A*Personalization:* ${encodeURIComponent(personalizationNote.trim())}`
      : '';
    const msg = `Hello Flaura Studio! ✨%0A%0AI would like to order directly:%0A*Product:* ${encodeURIComponent(product.name)}%0A*Category:* ${encodeURIComponent(product.category)}%0A*Fragrance:* ${encodeURIComponent(selectedFragrance)}%0A*Packaging:* ${encodeURIComponent(packagingLabel)}${noteLine}%0A*Quantity:* ${selectedQty}%0A*Total Amount:* ₹${unitPrice * selectedQty}%0A%0APlease confirm availability & dispatch schedule.`;
    window.open(`https://wa.me/919999217589?text=${msg}`, '_blank');
  };

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#080705', color: '#C9A46A' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '32px', marginBottom: '12px' }}>🕯️</div>
          <div style={{ letterSpacing: '0.12em', textTransform: 'uppercase', fontSize: '12px' }}>
            Preparing Botanical Creation...
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#080705', color: '#F5EBDD' }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '24px', marginBottom: '12px' }}>Candle Not Found</h2>
          <p style={{ color: '#B8A896', fontSize: '13px', marginBottom: '24px' }}>This specific batch might be temporarily resting.</p>
          <Link href="/shop" style={{ background: '#C9A46A', color: '#080705', padding: '10px 20px', borderRadius: '4px', textDecoration: 'none', fontWeight: 600, fontSize: '12px' }}>
            Browse Complete Catalogue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ background: '#080705', minHeight: '100vh', color: '#F5EBDD', paddingBottom: '90px' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            description: product.description || 'Handcrafted pure soy wax botanical candle by FLAURA.',
            sku: product.sku || product.id,
            image: `https://flaura-candles.vercel.app${getProductImgSrc(product.primary_rel)}`,
            brand: {
              '@type': 'Brand',
              name: 'FLAURA Scented Candles',
            },
            offers: {
              '@type': 'Offer',
              url: `https://flaura-candles.vercel.app/product/${product.slug || product.id}`,
              priceCurrency: 'INR',
              price: unitPrice,
              availability: product.in_stock === false ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
              itemCondition: 'https://schema.org/NewCondition',
            },
          }).replace(/</g, '\\u003c'),
        }}
      />
      {/* Breadcrumb Bar */}
      <div style={{ borderBottom: '1px solid rgba(201, 164, 106, 0.15)', background: '#120F0C', padding: '14px 0' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#B8A896', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
          <Link href="/" style={{ color: '#B8A896', textDecoration: 'none' }}>Home</Link>
          <span>/</span>
          <Link href="/shop" style={{ color: '#B8A896', textDecoration: 'none' }}>Shop</Link>
          <span>/</span>
          <span style={{ color: '#C9A46A' }}>{product.category}</span>
          <span>/</span>
          <span style={{ color: '#F5EBDD' }}>{product.name}</span>
        </div>
      </div>

      {/* Main Product Stage */}
      <div className="container" style={{ paddingTop: '48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px', alignItems: 'start' }}>
          {/* Left Column: Visual Gallery */}
          <div>
            <div
              style={{
                width: '100%',
                aspectRatio: '1/1',
                borderRadius: '12px',
                overflow: 'hidden',
                background: '#120F0C',
                border: '1px solid rgba(201, 164, 106, 0.25)',
                position: 'relative',
                boxShadow: '0 20px 50px rgba(0,0,0,0.6)'
              }}
            >
              <img
                src={getProductImgSrc(activeImage || product.primary_rel)}
                alt={product.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={e => {
                  (e.target as HTMLImageElement).src = '/assets/reference_crops/ref_col_floral_hd.webp';
                }}
              />
              {product.discount_tag && (
                <span
                  style={{
                    position: 'absolute',
                    top: '16px',
                    left: '16px',
                    background: '#C9A46A',
                    color: '#080705',
                    fontSize: '11px',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    padding: '4px 10px',
                    borderRadius: '4px'
                  }}
                >
                  {product.discount_tag}
                </span>
              )}
            </div>

            {/* Dynamic Thumbnail Selector from product's real gallery images */}
            {(() => {
              const allImages = [
                product.primary_rel,
                ...(Array.isArray(product.gallery_rels) ? product.gallery_rels : [])
              ].filter(Boolean);

              // Remove duplicates
              const uniqueImages = Array.from(new Set(allImages));

              if (uniqueImages.length <= 1) return null;

              return (
                <div style={{ display: 'flex', gap: '12px', marginTop: '16px', flexWrap: 'wrap' }}>
                  {uniqueImages.map((img, i) => (
                    <div
                      key={i}
                      onClick={() => setActiveImage(img)}
                      style={{
                        width: '68px',
                        height: '68px',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        border: (activeImage || product.primary_rel) === img ? '2px solid #C9A46A' : '1px solid rgba(201, 164, 106, 0.2)',
                        background: '#120F0C',
                        transition: 'all 0.2s ease',
                        boxShadow: (activeImage || product.primary_rel) === img ? '0 0 10px rgba(201,164,106,0.3)' : 'none'
                      }}
                    >
                      <img
                        src={getProductImgSrc(img)}
                        alt={`${product.name} visual ${i + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/assets/reference_crops/ref_col_floral_hd.webp';
                        }}
                      />
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* Studio Craft Pledge */}
            <div style={{ marginTop: '32px', padding: '20px', background: '#120F0C', borderRadius: '8px', border: '1px solid rgba(201, 164, 106, 0.15)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '11px' }}>
              <div>
                <strong style={{ color: '#C9A46A', display: 'block', marginBottom: '2px' }}>🌱 100% Botanical Soy</strong>
                <span style={{ color: '#B8A896' }}>Clean non-toxic sootless burn</span>
              </div>
              <div>
                <strong style={{ color: '#C9A46A', display: 'block', marginBottom: '2px' }}>🕯️ Cotton Lead-Free Wick</strong>
                <span style={{ color: '#B8A896' }}>Even heat pool distribution</span>
              </div>
              <div>
                <strong style={{ color: '#C9A46A', display: 'block', marginBottom: '2px' }}>✨ IFRA Certified Fragrances</strong>
                <span style={{ color: '#B8A896' }}>Phthalate & paraben free</span>
              </div>
              <div>
                <strong style={{ color: '#C9A46A', display: 'block', marginBottom: '2px' }}>📦 Secure Damage-Proof</strong>
                <span style={{ color: '#B8A896' }}>Custom cushioned shipping box</span>
              </div>
            </div>
          </div>

          {/* Right Column: Details & Actions */}
          <div>
            <div style={{ display: 'inline-block', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.14em', color: '#C9A46A', fontWeight: 600, background: 'rgba(201, 164, 106, 0.1)', border: '1px solid rgba(201, 164, 106, 0.3)', padding: '3px 10px', borderRadius: '12px', marginBottom: '12px' }}>
              {product.category} &bull; Small-Batch Pouring
            </div>

            <h1 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '32px', fontWeight: 600, color: '#F5EBDD', margin: '0 0 16px 0', lineHeight: 1.25 }}>
              {product.name}
            </h1>

            {/* Pricing Section */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '14px', marginBottom: '10px' }}>
              <span style={{ fontSize: '28px', fontWeight: 700, color: '#C9A46A' }}>
                ₹{unitPrice}
              </span>
              {product.original_price > product.price && (
                <span style={{ fontSize: '16px', color: '#8A7A68', textDecoration: 'line-through' }}>
                  ₹{product.original_price + packagingFee}
                </span>
              )}
              <span style={{ fontSize: '11px', color: '#34D399', background: 'rgba(52, 211, 153, 0.1)', padding: '2px 8px', borderRadius: '4px', border: '1px solid rgba(52, 211, 153, 0.3)' }}>
                Tax Included &bull; In Stock
              </span>
            </div>

            <div style={{ fontSize: '12px', color: '#B8A896', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>🚚</span>
              <span>Delivery charges excluded.</span>
            </div>

            <p style={{ fontSize: '13px', color: 'rgba(245, 235, 221, 0.85)', margin: '0 0 8px 0' }}>
              Handmade soy wax, poured to order.
            </p>
            {product.dimensions && (
              <p style={{ fontSize: '12px', color: '#C9A46A', margin: '0 0 20px 0' }}>
                <strong>Size</strong> &middot; {product.dimensions}
              </p>
            )}

            {/* CHOOSE YOUR FRAGRANCE */}
            <div style={{ marginBottom: '18px', marginTop: product.dimensions ? '0' : '16px' }}>
              <label
                htmlFor="fragrance-select"
                style={{ display: 'block', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#C9A46A', fontWeight: 600, marginBottom: '8px' }}
              >
                CHOOSE YOUR FRAGRANCE
              </label>
              <select
                id="fragrance-select"
                value={selectedFragrance}
                onChange={e => setSelectedFragrance(e.target.value)}
                style={{
                  width: '100%',
                  background: '#120F0C',
                  border: '1px solid rgba(201, 164, 106, 0.35)',
                  borderRadius: '6px',
                  padding: '12px 14px',
                  color: '#F5EBDD',
                  fontSize: '13px',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {fragranceOptions.map(frag => (
                  <option key={frag} value={frag} style={{ background: '#120F0C', color: '#F5EBDD' }}>
                    {frag}
                  </option>
                ))}
              </select>
              <p style={{ fontSize: '11px', color: '#8A7A68', margin: '6px 0 0 0' }}>
                If you require any other fragrance, please contact us on WhatsApp.
              </p>
            </div>

            {/* PERSONALIZE THIS (optional) */}
            <div style={{ marginBottom: '22px' }}>
              <label
                htmlFor="personalize-input"
                style={{ display: 'block', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#C9A46A', fontWeight: 600, marginBottom: '8px' }}
              >
                PERSONALIZE THIS <span style={{ textTransform: 'none', color: '#8A7A68', fontWeight: 400 }}>optional</span>
              </label>
              <input
                id="personalize-input"
                type="text"
                placeholder="Colour, a name to add, or a note"
                value={personalizationNote}
                onChange={e => setPersonalizationNote(e.target.value)}
                style={{
                  width: '100%',
                  background: '#120F0C',
                  border: '1px solid rgba(201, 164, 106, 0.35)',
                  borderRadius: '6px',
                  padding: '12px 14px',
                  color: '#F5EBDD',
                  fontSize: '13px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* PACKAGING SELECTOR (Single Item vs Gift Hamper Combo) */}
            <div style={{ marginBottom: '20px' }}>
              <label
                style={{ display: 'block', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#C9A46A', fontWeight: 600, marginBottom: '8px' }}
              >
                {isHamperCombo ? 'CHOOSE HAMPER PRESENTATION' : 'CHOOSE PACKAGING'}
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setPackagingChoice('standard')}
                  style={{
                    padding: '12px',
                    borderRadius: '8px',
                    border: packagingChoice === 'standard' ? '1.5px solid #C9A46A' : '1px solid rgba(201, 164, 106, 0.25)',
                    background: packagingChoice === 'standard' ? 'rgba(201, 164, 106, 0.12)' : '#120F0C',
                    color: '#F5EBDD',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 700, color: packagingChoice === 'standard' ? '#C9A46A' : '#F5EBDD' }}>
                    {isHamperCombo ? '🛍️ Hamper Bag' : '📦 Normal Packaging'}
                  </div>
                  <div style={{ fontSize: '11px', color: '#34D399', marginTop: '3px', fontWeight: 600 }}>
                    {isHamperCombo ? 'Included' : 'Free'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPackagingChoice('upgraded')}
                  style={{
                    padding: '12px',
                    borderRadius: '8px',
                    border: packagingChoice === 'upgraded' ? '1.5px solid #C9A46A' : '1px solid rgba(201, 164, 106, 0.25)',
                    background: packagingChoice === 'upgraded' ? 'rgba(201, 164, 106, 0.12)' : '#120F0C',
                    color: '#F5EBDD',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 700, color: packagingChoice === 'upgraded' ? '#C9A46A' : '#F5EBDD' }}>
                    {isHamperCombo ? '🎁 Keepsake Box' : '🎀 Gift Packaging'}
                  </div>
                  <div style={{ fontSize: '11px', color: '#C9A46A', marginTop: '3px', fontWeight: 600 }}>
                    +₹{isHamperCombo ? comboBoxExtraFee : singleGiftPackagingFee}
                  </div>
                </button>
              </div>
              {isHamperCombo && (
                <Link
                  href="/custom-hamper"
                  style={{
                    marginTop: '10px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '11px',
                    color: '#C9A46A',
                    textDecoration: 'none',
                    border: '1px dashed rgba(201, 164, 106, 0.45)',
                    padding: '8px 14px',
                    borderRadius: '6px',
                    background: 'rgba(201, 164, 106, 0.06)',
                    fontWeight: 600,
                  }}
                >
                  ✨ Personalize Your Hamper (Build Custom Box &rarr;)
                </Link>
              )}
            </div>

            {/* Quantity Stepper & Action Buttons */}
            <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: '#120F0C',
                  border: '1px solid rgba(201, 164, 106, 0.3)',
                  borderRadius: '6px',
                  height: '48px'
                }}
              >
                <button
                  type="button"
                  onClick={() => setSelectedQty(Math.max(1, selectedQty - 1))}
                  style={{ width: '40px', height: '100%', background: 'transparent', border: 'none', color: '#F5EBDD', fontSize: '16px', cursor: 'pointer' }}
                >
                  -
                </button>
                <span style={{ minWidth: '32px', textAlign: 'center', fontSize: '14px', fontWeight: 600 }}>
                  {selectedQty}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedQty(selectedQty + 1)}
                  style={{ width: '40px', height: '100%', background: 'transparent', border: 'none', color: '#F5EBDD', fontSize: '16px', cursor: 'pointer' }}
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  const noteSuffix = personalizationNote.trim() ? ` — ${personalizationNote.trim()}` : '';
                  const pkgShort = isHamperCombo
                    ? (packagingChoice === 'upgraded' ? 'Keepsake Box' : 'Hamper Bag')
                    : (packagingChoice === 'upgraded' ? 'Gift Wrap' : 'Standard');
                  addToCart({
                    id: `${product.id}-${selectedFragrance}-${packagingChoice}`,
                    productId: product.id,
                    sku: product.sku,
                    name: `${product.name} (${selectedFragrance}${noteSuffix}) [${pkgShort}]`,
                    slug: product.slug,
                    price: unitPrice,
                    original_price: product.original_price + packagingFee,
                    primary_rel: product.primary_rel,
                    category: product.category,
                    packagingType: packagingLabel,
                    packagingChoice,
                    packagingFee,
                  }, selectedQty);
                  openCart();
                }}
                style={{
                  flex: 1,
                  minWidth: '200px',
                  height: '48px',
                  background: '#C9A46A',
                  color: '#080705',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                <span>🛍️</span>
                <span>Add to Bag</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNowWhatsApp}
              style={{
                width: '100%',
                height: '46px',
                background: 'transparent',
                color: '#25D366',
                border: '1px solid rgba(37, 211, 102, 0.5)',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                marginBottom: '24px'
              }}
            >
              <span>💬</span>
              <span>Buy via WhatsApp</span>
            </button>

            {/* Wax & Olfactory Specs */}
            <div style={{ background: '#120F0C', border: '1px solid rgba(201, 164, 106, 0.2)', borderRadius: '8px', padding: '16px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', paddingBottom: '10px', borderBottom: '1px solid rgba(201, 164, 106, 0.1)', marginBottom: '10px' }}>
                <span style={{ color: '#C9A46A', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '10px', fontWeight: 600 }}>Wax</span>
                <span style={{ color: '#F5EBDD' }}>100% Natural Soy</span>
              </div>
              <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#C9A46A', fontWeight: 600, marginBottom: '6px' }}>
                Olfactory &amp; Fragrance Architecture
              </div>
              <div style={{ fontSize: '12px', color: '#F5EBDD', lineHeight: 1.5 }}>
                {product.fragrance_notes ||
                  'Top: Velvet Bergamot & Mandarin Blossom | Heart: Crushed Jasmine & Amber Woods | Base: Warm Madagascar Vanilla & Creamy Sandalwood'}
              </div>
              <div style={{ display: 'flex', gap: '16px', marginTop: '10px', paddingTop: '10px', borderTop: '1px solid rgba(201, 164, 106, 0.1)', fontSize: '11px', color: '#B8A896', flexWrap: 'wrap' }}>
                <span>Burn Time: ~45+ Hours</span>
                <span>Net Wt: {product.weight_grams || '220g'}</span>
              </div>
            </div>

            {/* Full Description at the Bottom */}
            <div style={{ borderTop: '1px solid rgba(201, 164, 106, 0.15)', paddingTop: '16px', marginBottom: '24px' }}>
              <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#C9A46A', fontWeight: 600, marginBottom: '8px' }}>
                Product Description
              </div>
              <p style={{ fontSize: '13px', lineHeight: 1.7, color: 'rgba(245, 235, 221, 0.85)', margin: 0 }}>
                {product.description ||
                  'Handcrafted using 100% natural botanical soy wax infused with master perfumery fragrance oils. Designed to evoke serenity, warmth, and an intimate sensory atmosphere in living sanctuaries.'}
              </p>
            </div>

            {/* Pincode Check Form */}
            <div style={{ marginTop: '24px', padding: '16px', background: '#120F0C', borderRadius: '8px', border: '1px solid rgba(201, 164, 106, 0.12)' }}>
              <span style={{ fontSize: '11px', color: '#B8A896', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: '8px' }}>
                Check Pan-India Delivery Estimate
              </span>
              <form onSubmit={handleCheckPincode} style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit PIN code"
                  value={pincode}
                  onChange={e => setPincode(e.target.value.replace(/[^0-9]/g, ''))}
                  style={{
                    flex: 1,
                    background: '#080705',
                    border: '1px solid rgba(201, 164, 106, 0.25)',
                    borderRadius: '4px',
                    padding: '8px 12px',
                    color: '#F5EBDD',
                    fontSize: '12px',
                    outline: 'none'
                  }}
                />
                <button
                  type="submit"
                  style={{
                    background: 'rgba(201, 164, 106, 0.15)',
                    color: '#C9A46A',
                    border: '1px solid rgba(201, 164, 106, 0.3)',
                    borderRadius: '4px',
                    padding: '8px 16px',
                    fontSize: '11px',
                    fontWeight: 600,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    cursor: 'pointer'
                  }}
                >
                  Verify
                </button>
              </form>
              {pincodeStatus && (
                <div style={{ fontSize: '11px', color: pincodeStatus.startsWith('✓') ? '#34D399' : '#F87171', marginTop: '8px' }}>
                  {pincodeStatus}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Creations Section */}
        {relatedProducts.length > 0 && (
          <div style={{ marginTop: '72px', paddingTop: '40px', borderTop: '1px solid rgba(201, 164, 106, 0.15)' }}>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <span style={{ fontSize: '11px', color: '#C9A46A', textTransform: 'uppercase', letterSpacing: '0.12em' }}>Complete The Ambiance</span>
              <h2 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '26px', color: '#F5EBDD', marginTop: '6px' }}>
                Complementary Botanical Creations
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
              {relatedProducts.map(rel => (
                <Link
                  key={rel.id}
                  href={`/product/${rel.slug || rel.id}`}
                  style={{ textDecoration: 'none', background: '#120F0C', border: '1px solid rgba(201, 164, 106, 0.2)', borderRadius: '8px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
                >
                  <div style={{ width: '100%', aspectRatio: '1/1', background: '#080705' }}>
                    <img
                      src={getProductImgSrc(rel.primary_rel)}
                      alt={rel.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div style={{ padding: '14px' }}>
                    <div style={{ fontSize: '10px', color: '#C9A46A', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{rel.category}</div>
                    <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '14px', color: '#F5EBDD', fontWeight: 600, margin: '4px 0 8px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {rel.name}
                    </div>
                    <div style={{ color: '#C9A46A', fontWeight: 700, fontSize: '14px' }}>₹{rel.price}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
