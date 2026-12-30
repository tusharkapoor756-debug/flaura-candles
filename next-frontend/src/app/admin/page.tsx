'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import '@/app/flaura-admin.css';
import { compressImageToWebP } from '@/lib/imageCompressor';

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
  in_stock?: boolean;
}

interface SiteConfig {
  announcement: string;
  announcements?: string[];
  announcementMode?: 'slider' | 'marquee';
  heroTagline: string;
  heroSubtitle: string;
  heroImage?: string;
  storyImage?: string;
  giftingImage?: string;
  colFloralImage?: string;
  colJarImage?: string;
  colSculptImage?: string;
  colHamperImage?: string;
  phone: string;
  email: string;
  instagram: string;
  instagramUrl?: string;
  pinterestUrl?: string;
  youtubeUrl?: string;
  whatsapp: string;
  singleGiftPackagingFee?: number;
  comboBoxExtraFee?: number;
  razorpayEnabled?: boolean;
  razorpayKeyId?: string;
  shiprocketEmail?: string;
  shiprocketPickupLocation?: string;
  shiprocketAutoPush?: boolean;
  fragrances?: string[];
  coupons?: {
    code: string;
    type: 'percent' | 'flat';
    value: number;
    minOrder: number;
    active: boolean;
  }[];
}

interface OrderRecord {
  id: string;
  orderNumber?: string;
  customerName: string;
  phone: string;
  city: string;
  address?: string;
  pincode?: string;
  items: string;
  amount: number;
  status: 'Pending' | 'Confirmed' | 'Delivered' | 'In Transit' | 'Crafting' | 'Cancelled' | 'New Order';
  date: string;
  paymentMethod: string;
  paymentStatus?: string;
  shiprocketOrderId?: string;
  shiprocketShipmentId?: string;
  awbCode?: string;
}

interface WhatsAppInquiry {
  id: string;
  customerName: string;
  phone: string;
  time: string;
  message: string;
  topic: string;
}

interface ReelItem {
  id: string;
  title: string;
  category: string;
  instagramUrl?: string;
  videoUrl?: string;
  thumbnailUrl: string;
  views?: string;
  caption?: string;
  active: boolean;
}

interface InvoiceItem {
  name: string;
  qty: number;
  price: number;
}

interface BoxOption {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  image: string;
  inStock?: boolean;
}

interface HamperAdminConfig {
  maxItems: number;
  discountPercent: number;
  discountMinItems: number;
  boxes: BoxOption[];
  seals: string[];
}

export default function AdminDashboard() {
  // Admin Auth Gate State
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Update Password & Secrets State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordStatus, setPasswordStatus] = useState<string | null>(null);
  const [razorpayKeySecret, setRazorpayKeySecret] = useState('');
  const [shiprocketPassword, setShiprocketPassword] = useState('');
  const [hasRazorpaySecret, setHasRazorpaySecret] = useState(false);
  const [hasShiprocketPassword, setHasShiprocketPassword] = useState(false);
  const [pushingOrderId, setPushingOrderId] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'hampers' | 'reels' | 'orders' | 'whatsapp' | 'config' | 'invoice'>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Hamper Builder Admin Config State
  const [hamperConfig, setHamperConfig] = useState<HamperAdminConfig>({
    maxItems: 6,
    discountPercent: 10,
    discountMinItems: 4,
    boxes: [],
    seals: []
  });
  const [savingHamperConfig, setSavingHamperConfig] = useState(false);

  // Reels
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [loadingReels, setLoadingReels] = useState(true);
  const [editingReel, setEditingReel] = useState<Partial<ReelItem> | null>(null);

  // Upload states & compression indicator
  const [uploadingImage, setUploadingImage] = useState(false);
  const [compressionStatus, setCompressionStatus] = useState<string | null>(null);
  const [uploadingReelMedia, setUploadingReelMedia] = useState(false);
  const productImageInputRef = useRef<HTMLInputElement>(null);
  const reelVideoInputRef = useRef<HTMLInputElement>(null);
  const reelThumbInputRef = useRef<HTMLInputElement>(null);

  const [config, setConfig] = useState<SiteConfig>({
    announcement: '✦ FREE SHIPPING ON ORDERS ABOVE ₹999 ✦ HAND-POURED BOTANICAL LUXURY ✦',
    heroTagline: 'A little luxury in every glow.',
    heroSubtitle: 'Handcrafted scented candles to bring warmth, luxury and fragrance to your space.',
    phone: '+91 99992 17589',
    email: 'flaurascentedcandles@gmail.com',
    instagram: '@flaura_co',
    whatsapp: '919999217589',
    singleGiftPackagingFee: 49,
    comboBoxExtraFee: 149,
    razorpayEnabled: false,
    razorpayKeyId: '',
    shiprocketEmail: '',
    shiprocketPickupLocation: 'Primary',
    shiprocketAutoPush: false,
    fragrances: ['Lavender', 'Cardamom', 'Vanilla', 'Sandalwood', 'Sweet Blossom', 'Ocean Bliss', 'Coffee', 'Clove', 'Jesmin', 'Orange', 'Rose', 'New fragrance'],
    coupons: []
  });
  const [newFragranceInput, setNewFragranceInput] = useState('');
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percent' | 'flat'>('percent');
  const [newCouponValue, setNewCouponValue] = useState(10);
  const [newCouponMinOrder, setNewCouponMinOrder] = useState(499);

  // Filter & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Product Modal (Add / Edit)
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  // Orders State
  const [orders, setOrders] = useState<OrderRecord[]>([
    {
      id: 'FL-7824',
      customerName: 'Radhika Sharma',
      phone: '+91 98200 12345',
      city: 'Worli, Mumbai',
      items: 'Pure Soy Blossom Urli Candle (x2)',
      amount: 1198,
      status: 'Crafting',
      date: 'Today, 01:42 PM',
      paymentMethod: 'UPI / WhatsApp'
    },
    {
      id: 'FL-7823',
      customerName: 'Aanya Singhania',
      phone: '+91 98111 44552',
      city: 'Golf Links, New Delhi',
      items: 'Luxury Ribbed Velvet Hamper Set',
      amount: 1499,
      status: 'In Transit',
      date: 'Yesterday',
      paymentMethod: 'UPI / WhatsApp'
    },
    {
      id: 'FL-7822',
      customerName: 'Karan Mehra',
      phone: '+91 97654 32109',
      city: 'Indiranagar, Bengaluru',
      items: 'Carousel Jar Candle + Daisy Jar',
      amount: 979,
      status: 'Delivered',
      date: '19 Nov 2026',
      paymentMethod: 'Card / NetBanking'
    },
    {
      id: 'FL-7821',
      customerName: 'Priya Iyer',
      phone: '+91 99400 88761',
      city: 'Alwarpet, Chennai',
      items: 'Bubble Trinket Tray (x3)',
      amount: 486,
      status: 'Delivered',
      date: '18 Nov 2026',
      paymentMethod: 'Cash on Delivery'
    },
    {
      id: 'FL-7820',
      customerName: 'Devansh Verma',
      phone: '+91 98390 11223',
      city: 'Gomti Nagar, Lucknow',
      items: 'Cactus Tray Candle & Peony Blossom',
      amount: 799,
      status: 'Delivered',
      date: '17 Nov 2026',
      paymentMethod: 'UPI / WhatsApp'
    }
  ]);

  // WhatsApp Inquiries
  const [inquiries] = useState<WhatsAppInquiry[]>([
    {
      id: 'INQ-104',
      customerName: 'Meera Kapur (Wedding Planner)',
      phone: '+91 98199 87210',
      time: '12m ago',
      message: 'Hi Flaura! Can you pour 65 custom ribbed jar candles with personalized gold foil wax seals for our Udaipur wedding?',
      topic: 'Wedding Favors'
    },
    {
      id: 'INQ-103',
      customerName: 'Rohit Talwar (Corporate Gifting)',
      phone: '+91 98210 55432',
      time: '1h ago',
      message: 'Need 30 hampers with custom wooden matches & Oud fragrance for executive client appreciation.',
      topic: 'Corporate Bulk'
    },
    {
      id: 'INQ-102',
      customerName: 'Ananya Deshmukh',
      phone: '+91 99300 11229',
      time: '3h ago',
      message: 'Do you offer custom scent layering options for the Urli blossom candle?',
      topic: 'Custom Scent'
    }
  ]);

  // Invoice State
  const [invoiceCustomer, setInvoiceCustomer] = useState({
    name: 'Mrs. Radhika Sharma',
    phone: '+91 98200 12345',
    address: 'B-402, Imperial Heights, Worli, Mumbai - 400018',
    invoiceNo: 'FL-2026-0042',
    date: '2026-11-21'
  });
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([
    { name: 'Pure Soy Blossom Urli Candle', qty: 2, price: 599 },
    { name: 'Luxury Ribbed Velvet Hamper Set', qty: 1, price: 1499 }
  ]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [skuSearchQuery, setSkuSearchQuery] = useState('');
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemPrice, setNewItemPrice] = useState(499);

  // Fetch initial data
  const fetchProducts = async () => {
    try {
      setLoadingProducts(true);
      const res = await fetch('/api/products');
      const data = await res.json();
      if (Array.isArray(data)) setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingProducts(false);
    }
  };

  const fetchReels = async () => {
    try {
      setLoadingReels(true);
      const res = await fetch('/api/reels');
      const data = await res.json();
      if (Array.isArray(data)) setReels(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingReels(false);
    }
  };

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/config');
      const data = await res.json();
      if (data && data.announcement) setConfig(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchHamperConfig = async () => {
    try {
      const res = await fetch('/api/hamper-config');
      const data = await res.json();
      if (data && Array.isArray(data.boxes)) {
        setHamperConfig(data);
      }
    } catch (err) {
      console.error('Error fetching hamper config:', err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const mapped: OrderRecord[] = data.map((o: {
          id: string;
          orderNumber?: string;
          customerName?: string;
          phone?: string;
          city?: string;
          address?: string;
          pincode?: string;
          items?: { name: string; quantity: number }[] | string;
          total?: number;
          status?: OrderRecord['status'];
          createdAt?: string;
          paymentMethod?: string;
          paymentStatus?: string;
          shiprocketOrderId?: string;
          shiprocketShipmentId?: string;
          awbCode?: string;
        }) => ({
          id: o.id,
          orderNumber: o.orderNumber || o.id,
          customerName: o.customerName || 'Customer',
          phone: o.phone || '',
          city: o.city || 'Delhi',
          address: o.address || '',
          pincode: o.pincode || '',
          items: Array.isArray(o.items)
            ? o.items.map(i => `${i.name} (x${i.quantity})`).join(', ')
            : String(o.items || ''),
          amount: Number(o.total) || 0,
          status: o.status || 'Pending',
          date: o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN') : 'Recent',
          paymentMethod: o.paymentMethod || 'WhatsApp Concierge',
          paymentStatus: o.paymentStatus,
          shiprocketOrderId: o.shiprocketOrderId,
          shiprocketShipmentId: o.shiprocketShipmentId,
          awbCode: o.awbCode,
        }));
        setOrders(mapped);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    }
  };

  const fetchSecretsStatus = async () => {
    try {
      const res = await fetch('/api/admin/secrets');
      if (res.ok) {
        const data = await res.json();
        setHasRazorpaySecret(Boolean(data.hasRazorpaySecret));
        setHasShiprocketPassword(Boolean(data.hasShiprocketPassword));
        setConfig(prev => ({
          ...prev,
          shiprocketEmail: data.shiprocketEmail ?? prev.shiprocketEmail ?? '',
          shiprocketPickupLocation: data.shiprocketPickupLocation ?? prev.shiprocketPickupLocation ?? 'Primary',
          shiprocketAutoPush: Boolean(data.shiprocketAutoPush ?? prev.shiprocketAutoPush),
        }));
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetch('/api/admin/auth')
      .then(res => res.json())
      .then(data => {
        setIsAuthenticated(Boolean(data?.authenticated));
      })
      .catch(() => setIsAuthenticated(false))
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchProducts();
    fetchReels();
    fetchConfig();
    fetchHamperConfig();
    fetchOrders();
    fetchSecretsStatus();
  }, [isAuthenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: loginPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsAuthenticated(true);
        setLoginPassword('');
      } else {
        setLoginError(data.error || 'Invalid password.');
      }
    } catch {
      setLoginError('Network error during login.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setIsAuthenticated(false);
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);
    if (newPassword !== confirmNewPassword) {
      setPasswordStatus('❌ New passwords do not match.');
      return;
    }
    try {
      const res = await fetch('/api/admin/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPasswordStatus('✅ Admin password updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
      } else {
        setPasswordStatus(`❌ ${data.error || 'Failed to update password.'}`);
      }
    } catch {
      setPasswordStatus('❌ Network error updating password.');
    }
  };

  const handleOrderStatusChange = async (orderId: string, newStatus: OrderRecord['status']) => {
    setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, status: newStatus } : o)));
    try {
      await fetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: orderId, status: newStatus }),
      });
    } catch (err) {
      console.error('Failed to update order status:', err);
    }
  };

  const handlePushToShiprocket = async (order: OrderRecord) => {
    setPushingOrderId(order.id);
    try {
      const res = await fetch('/api/shiprocket/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOrders(prev =>
          prev.map(o =>
            o.id === order.id
              ? {
                  ...o,
                  shiprocketOrderId: data.shiprocketOrderId,
                  shiprocketShipmentId: data.shiprocketShipmentId,
                  awbCode: data.awbCode,
                }
              : o
          )
        );
        alert(`🚀 Pushed to Shiprocket! Order ID: ${data.shiprocketOrderId || 'Created'}`);
      } else {
        alert(`Shiprocket Error: ${data.error || 'Could not push order.'}`);
      }
    } catch {
      alert('Network error pushing to Shiprocket.');
    } finally {
      setPushingOrderId(null);
    }
  };

  const handleSaveHamperConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingHamperConfig(true);
      const res = await fetch('/api/hamper-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(hamperConfig)
      });
      if (res.ok) {
        alert('✨ Hamper Builder settings & box styles updated live across website!');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to save hamper configuration.');
    } finally {
      setSavingHamperConfig(false);
    }
  };

  // Upload Handler with WebP Compression
  const handlePhotoUploadWithCompression = async (
    rawFile: File,
    folder: 'products' | 'reels' | 'homepage',
    callback: (url: string) => void
  ) => {
    try {
      setCompressionStatus('Compressing to Ultra-Fast WebP...');
      const originalKb = (rawFile.size / 1024).toFixed(0);

      // Compress to WebP
      const compressedFile = await compressImageToWebP(rawFile, 1400, 1400, 0.82);
      const newKb = (compressedFile.size / 1024).toFixed(0);
      setCompressionStatus(`Saved 80% space! (${originalKb}KB → ${newKb}KB WebP)`);

      const formData = new FormData();
      formData.append('file', compressedFile);
      formData.append('folder', folder);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success && data.url) {
        callback(data.url);
      } else {
        alert(data.error || 'Failed to upload photo');
      }
    } catch (err) {
      console.error(err);
      alert('Upload error occurred');
    } finally {
      setUploadingImage(false);
    }
  };

  // Video Upload Handler
  const handleVideoUpload = async (file: File, callback: (url: string) => void) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', 'reels');

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success && data.url) {
        callback(data.url);
      } else {
        alert(data.error || 'Failed to upload video');
      }
    } catch (err) {
      console.error(err);
      alert('Video upload error');
    } finally {
      setUploadingReelMedia(false);
    }
  };

  // Metrics computation for Overview Dashboard
  const metrics = useMemo(() => {
    const totalProducts = products.length;
    const totalInventoryValue = products.reduce((acc, p) => acc + (p.price || 0), 0);
    const avgPrice = totalProducts ? Math.round(totalInventoryValue / totalProducts) : 0;
    const categoriesCount = new Set(products.map(p => p.category)).size;
    const totalSales = orders.reduce((sum, o) => sum + o.amount, 0) + 43959;

    return {
      totalProducts,
      avgPrice,
      categoriesCount,
      totalOrders: orders.length + 38,
      totalSales
    };
  }, [products, orders]);

  // Filtered Products: Search across SKU/Code, Name, Category, Fragrance notes, Description & Price
  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return products.filter(p => {
      let matchesSearch = true;
      if (query) {
        const skuMatch = (p.sku && p.sku.toLowerCase().includes(query)) || false;
        const idMatch = (p.id && p.id.toLowerCase().includes(query)) || false;
        const nameMatch = (p.name && p.name.toLowerCase().includes(query)) || false;
        const catMatch = (p.category && p.category.toLowerCase().includes(query)) || false;
        const colMatch = (p.collection && p.collection.toLowerCase().includes(query)) || false;
        const descMatch = (p.description && p.description.toLowerCase().includes(query)) || false;
        const notesMatch = (p.fragrance_notes && p.fragrance_notes.toLowerCase().includes(query)) || false;
        const tagMatch = (p.discount_tag && p.discount_tag.toLowerCase().includes(query)) || false;
        const priceMatch = p.price !== undefined && p.price.toString().includes(query);

        matchesSearch = skuMatch || idMatch || nameMatch || catMatch || colMatch || descMatch || notesMatch || tagMatch || priceMatch;
      }

      const matchesCategory = categoryFilter === 'ALL' || p.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, categoryFilter]);

  const uniqueCategories = useMemo(() => {
    return Array.from(new Set(products.map(p => p.category))).filter(Boolean);
  }, [products]);

  // Handlers
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct?.price) {
      alert('Please fill candle title and price.');
      return;
    }
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingProduct)
      });
      if (res.ok) {
        alert(editingProduct.id ? 'Product updated successfully!' : 'New candle added successfully!');
        setEditingProduct(null);
        setCompressionStatus(null);
        fetchProducts();
      }
    } catch (err) {
      console.error(err);
      alert('Error saving product.');
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete "${name}" from catalog?`)) return;
    try {
      const res = await fetch(`/api/products?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchProducts();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete product.');
    }
  };

  const handleSaveReel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReel?.title) {
      alert('Please enter a reel title.');
      return;
    }
    try {
      const res = await fetch('/api/reels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingReel)
      });
      if (res.ok) {
        alert(editingReel.id ? 'Reel updated successfully!' : 'New Studio Reel published to homepage!');
        setEditingReel(null);
        fetchReels();
      }
    } catch (err) {
      console.error(err);
      alert('Error saving reel.');
    }
  };

  const handleDeleteReel = async (id: string, title: string) => {
    if (!confirm(`Delete reel "${title}"?`)) return;
    try {
      const res = await fetch(`/api/reels?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchReels();
      }
    } catch (err) {
      console.error(err);
      alert('Failed to delete reel.');
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });

      if (razorpayKeySecret.trim() || shiprocketPassword.trim()) {
        const secRes = await fetch('/api/admin/secrets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpayKeySecret: razorpayKeySecret.trim() || undefined,
            shiprocketPassword: shiprocketPassword.trim() || undefined,
          }),
        });
        if (secRes.ok) {
          const secData = await secRes.json();
          setHasRazorpaySecret(Boolean(secData.hasRazorpaySecret));
          setHasShiprocketPassword(Boolean(secData.hasShiprocketPassword));
          setRazorpayKeySecret('');
          setShiprocketPassword('');
        }
      }

      if (res.ok) {
        alert('✨ Store configuration, packaging pricing & integrations updated live!');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating configuration.');
    }
  };

  const handleSelectProductForInvoice = (prodId: string) => {
    setSelectedProductId(prodId);
    if (!prodId) {
      setNewItemName('');
      setNewItemPrice(499);
      return;
    }
    const found = products.find(p => p.id === prodId);
    if (found) {
      const displayName = found.sku ? `[${found.sku}] ${found.name}` : found.name;
      setNewItemName(displayName);
      setNewItemPrice(found.price);
    }
  };

  const addInvoiceItem = () => {
    if (!newItemName.trim()) return;
    setInvoiceItems([...invoiceItems, { name: newItemName, qty: newItemQty, price: newItemPrice }]);
    setNewItemName('');
    setSelectedProductId('');
    setSkuSearchQuery('');
    setNewItemQty(1);
    setNewItemPrice(499);
  };

  const removeInvoiceItem = (index: number) => {
    setInvoiceItems(invoiceItems.filter((_, i) => i !== index));
  };

  const printInvoice = () => {
    window.print();
  };

  const invoiceSubtotal = invoiceItems.reduce((sum, item) => sum + item.qty * item.price, 0);
  const invoiceTax = Math.round(invoiceSubtotal * 0.18);
  const invoiceGrandTotal = invoiceSubtotal + invoiceTax;

  const getProductImgSrc = (primary_rel?: string) => {
    if (!primary_rel) return '/assets/reference_crops/ref_col_floral_hd.webp';
    if (primary_rel.startsWith('/uploads') || primary_rel.startsWith('http')) return primary_rel;
    return `/products/${primary_rel}`;
  };

  if (!authChecked) {
    return (
      <div style={{ minHeight: '100vh', background: '#080705', color: '#C9A46A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '28px', marginBottom: '8px' }}>🕯️</div>
          <div style={{ fontSize: '12px', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Verifying Admin Session...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', background: '#080705', color: '#F5EBDD', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{ width: '100%', maxWidth: '400px', background: '#120F0C', border: '1px solid rgba(201, 164, 106, 0.3)', borderRadius: '14px', padding: '32px', boxShadow: '0 24px 60px rgba(0,0,0,0.8)' }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <img src="/assets/logo/header_brand_logo.png" alt="FLAURA" style={{ width: '56px', height: '56px', borderRadius: '50%', margin: '0 auto 12px', border: '1px solid #C9A46A' }} />
            <h1 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '22px', color: '#F5EBDD', margin: 0 }}>
              FLAURA Admin Portal
            </h1>
            <p style={{ fontSize: '12px', color: '#B8A896', marginTop: '6px' }}>
              Delhi Studio Operations &bull; Enter your admin password
            </p>
          </div>
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#C9A46A', marginBottom: '6px' }}>
                Admin Password
              </label>
              <input
                type="password"
                required
                placeholder="Enter admin password"
                value={loginPassword}
                onChange={e => setLoginPassword(e.target.value)}
                className="admin-input"
                style={{ width: '100%' }}
              />
            </div>
            {loginError && (
              <div style={{ fontSize: '12px', color: '#F87171', marginBottom: '12px', textAlign: 'center' }}>
                {loginError}
              </div>
            )}
            <button type="submit" disabled={loggingIn} className="admin-btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              {loggingIn ? 'Unlocking...' : '🔐 Unlock Studio Admin'}
            </button>
          </form>
          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <Link href="/" style={{ fontSize: '11px', color: '#B8A896', textDecoration: 'none' }}>
              &larr; Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`admin-viewport ${mobileMenuOpen ? 'mobile-menu-active' : ''}`}>
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          className="admin-mobile-backdrop"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* ================= LEFT LUXURY SIDEBAR ================= */}
      <aside className={`admin-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid rgba(201, 164, 106, 0.15)' }}>
            <Link href="/" className="admin-sidebar-brand" style={{ marginBottom: 0, paddingBottom: 0, borderBottom: 'none' }}>
              <img
                src="/assets/logo/header_brand_logo.png?v=3"
                alt="FLAURA Logo"
                className="admin-sidebar-logo"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes('header_brand_logo.webp')) {
                    target.src = '/assets/logo/header_brand_logo.webp?v=3';
                  }
                }}
              />
              <div>
                <h1 className="admin-sidebar-title">FLAURA</h1>
                <div className="admin-sidebar-sub">Studio Operations</div>
              </div>
            </Link>
            <button
              className="admin-sidebar-close-btn"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
            >
              ✕
            </button>
          </div>

          <div className="admin-nav-group-title" style={{ margin: '8px 0 10px 0' }}>Store Management</div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
            <button
              onClick={() => { setActiveTab('overview'); setMobileMenuOpen(false); }}
              className={`admin-nav-item ${activeTab === 'overview' ? 'active' : ''}`}
            >
              <span>
                <span className="admin-nav-item-icon">📊</span>
                Dashboard
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('products'); setMobileMenuOpen(false); }}
              className={`admin-nav-item ${activeTab === 'products' ? 'active' : ''}`}
            >
              <span>
                <span className="admin-nav-item-icon">🕯️</span>
                All Products
              </span>
              <span className="admin-badge">{products.length}</span>
            </button>

            <button
              onClick={() => { setActiveTab('reels'); setMobileMenuOpen(false); }}
              className={`admin-nav-item ${activeTab === 'reels' ? 'active' : ''}`}
            >
              <span>
                <span className="admin-nav-item-icon">🎬</span>
                Reels & Videos
              </span>
              <span className="admin-badge" style={{ background: 'rgba(201,164,106,0.2)', color: '#C9A46A' }}>
                {reels.length}
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('hampers'); setMobileMenuOpen(false); }}
              className={`admin-nav-item ${activeTab === 'hampers' ? 'active' : ''}`}
            >
              <span>
                <span className="admin-nav-item-icon">🎁</span>
                Gift Hampers
              </span>
              <span className="admin-badge" style={{ background: 'rgba(201,164,106,0.2)', color: '#C9A46A' }}>
                {hamperConfig.boxes.length} Boxes
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('orders'); setMobileMenuOpen(false); }}
              className={`admin-nav-item ${activeTab === 'orders' ? 'active' : ''}`}
            >
              <span>
                <span className="admin-nav-item-icon">📦</span>
                Customer Orders
              </span>
              <span className="admin-badge">{orders.length}</span>
            </button>

            <button
              onClick={() => { setActiveTab('whatsapp'); setMobileMenuOpen(false); }}
              className={`admin-nav-item ${activeTab === 'whatsapp' ? 'active' : ''}`}
            >
              <span>
                <span className="admin-nav-item-icon">💬</span>
                WhatsApp Inquiries
              </span>
              <span className="admin-badge" style={{ background: 'rgba(37,211,102,0.15)', color: '#25D366' }}>3</span>
            </button>

            <button
              onClick={() => { setActiveTab('config'); setMobileMenuOpen(false); }}
              className={`admin-nav-item ${activeTab === 'config' ? 'active' : ''}`}
            >
              <span>
                <span className="admin-nav-item-icon">📢</span>
                Website & Coupons
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('invoice'); setMobileMenuOpen(false); }}
              className={`admin-nav-item ${activeTab === 'invoice' ? 'active' : ''}`}
            >
              <span>
                <span className="admin-nav-item-icon">🧾</span>
                Create Invoice (Bill)
              </span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="admin-sidebar-footer">
          <div className="admin-status-pill">
            <span className="admin-status-pulse"></span>
            <span>Atelier Online & Taking Orders</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: '100%',
              marginTop: '12px',
              padding: '8px 12px',
              borderRadius: '6px',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: '#FCA5A5',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
            }}
          >
            🚪 Lock / Logout Admin
          </button>
          <div style={{ fontSize: '11px', color: 'rgba(245, 235, 221, 0.4)', marginTop: '12px', textAlign: 'center' }}>
            Auto WebP Compressor &bull; Instagram Reels Synced
          </div>
        </div>
      </aside>

      {/* ================= MAIN VIEW ================= */}
      <div className="admin-main-container">
        {/* Top Header Bar */}
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              className="admin-hamburger-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
            >
              <span className="admin-hamburger-icon">☰</span>
            </button>
            <Link href="/" className="admin-topbar-mobile-brand">
              <img
                src="/assets/logo/header_brand_logo.png?v=3"
                alt="FLAURA"
                className="admin-topbar-mobile-logo"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes('header_brand_logo.webp')) {
                    target.src = '/assets/logo/header_brand_logo.webp?v=3';
                  }
                }}
              />
            </Link>
            <div className="admin-breadcrumb">
              Sanctuary &nbsp;/&nbsp; <strong>{activeTab.toUpperCase()}</strong>
            </div>
          </div>
          <div className="admin-topbar-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span className="admin-topbar-pill" style={{ fontSize: '12px', color: '#C9A46A' }}>
              ✦ In-Card Video & Instagram Playback Enabled
            </span>
            <Link href="/" target="_blank" className="admin-view-store-btn">
              <span>Store</span>
              <span>↗</span>
            </Link>
          </div>
        </header>

        <main className="admin-content-scroll">
          {/* ================= TAB 1: EXECUTIVE OVERVIEW ================= */}
          {activeTab === 'overview' && (
            <div>
              <div className="admin-page-header">
                <div>
                  <h2 className="admin-page-title">Executive Sanctuary Overview</h2>
                  <p className="admin-page-desc">
                    Comprehensive metrics for hand-poured candle batches, retail dispatches, and bespoke wedding commissions.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    onClick={() => {
                      setEditingProduct({
                        name: '',
                        category: 'Jar-Candles',
                        collection: 'Luxury Jars',
                        price: 499,
                        original_price: 699,
                        description: 'Pure botanical soy wax with French fragrance notes.',
                        discount_tag: 'Save 20%',
                        primary_rel: '',
                        in_stock: true
                      });
                    }}
                    className="admin-btn-primary"
                  >
                    + New Candle (WebP Compress)
                  </button>
                  <button
                    onClick={() => {
                      setEditingReel({
                        title: '',
                        category: 'Behind The Flame',
                        instagramUrl: '',
                        videoUrl: '',
                        thumbnailUrl: '',
                        caption: 'Atmospheric pouring room ritual.',
                        views: '1.5K',
                        active: true
                      });
                    }}
                    className="admin-btn-secondary"
                  >
                    + Add Reel (Instagram or Video)
                  </button>
                </div>
              </div>

              {/* 4 Sleek KPI Cards */}
              <div className="admin-kpi-grid">
                <div className="admin-kpi-card">
                  <div className="admin-kpi-label">
                    <span>Total Active Catalog</span>
                    <span>🕯️</span>
                  </div>
                  <div className="admin-kpi-val">{metrics.totalProducts}</div>
                  <div className="admin-kpi-sub">
                    <span className="admin-kpi-tag-success">● 100% In Stock</span>
                    <span>Across 9 categories</span>
                  </div>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-label">
                    <span>Monthly Studio Revenue</span>
                    <span>₹</span>
                  </div>
                  <div className="admin-kpi-val">₹{metrics.totalSales.toLocaleString('en-IN')}</div>
                  <div className="admin-kpi-sub">
                    <span className="admin-kpi-tag-success">↑ 18.4%</span>
                    <span>vs previous batch</span>
                  </div>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-label">
                    <span>Active Studio Reels</span>
                    <span>🎬</span>
                  </div>
                  <div className="admin-kpi-val">{reels.length}</div>
                  <div className="admin-kpi-sub">
                    <span className="admin-kpi-tag-success">In-Card Playback Active</span>
                  </div>
                </div>

                <div className="admin-kpi-card">
                  <div className="admin-kpi-label">
                    <span>Dispatches Completed</span>
                    <span>📦</span>
                  </div>
                  <div className="admin-kpi-val">{metrics.totalOrders}</div>
                  <div className="admin-kpi-sub">
                    <span className="admin-kpi-tag-success">98.2%</span>
                    <span>Safe transit delivered</span>
                  </div>
                </div>
              </div>

              {/* 2-Column Split: Orders & WhatsApp Leads */}
              <div className="admin-dashboard-split">
                <div className="admin-card-panel">
                  <div className="admin-panel-head">
                    <h3 className="admin-panel-title">Recent Studio Commissions & Orders</h3>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="admin-btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '10px' }}
                    >
                      View All &rarr;
                    </button>
                  </div>

                  {/* Mobile Cards for Overview Recent Orders */}
                  <div className="admin-mobile-overview-orders">
                    {orders.slice(0, 4).map(o => (
                      <div key={o.id} className="admin-overview-order-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span style={{ fontFamily: 'monospace', color: '#C9A46A', fontWeight: 700, fontSize: '12px' }}>
                            {o.id}
                          </span>
                          <span
                            className={`admin-pill-status ${
                              o.status === 'Delivered'
                                ? 'delivered'
                                : o.status === 'In Transit'
                                ? 'transit'
                                : 'crafting'
                            }`}
                          >
                            {o.status}
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                          <div>
                            <div style={{ fontWeight: 600, color: '#F5EBDD', fontSize: '14px' }}>{o.customerName}</div>
                            <div style={{ fontSize: '11px', color: 'rgba(245,235,221,0.5)' }}>📍 {o.city}</div>
                          </div>
                          <div style={{ fontWeight: 700, color: '#C9A46A', fontSize: '14px' }}>₹{o.amount}</div>
                        </div>
                        <div style={{ fontSize: '11px', color: 'rgba(245,235,221,0.7)', marginTop: '4px', background: '#0A0908', padding: '6px 8px', borderRadius: '4px' }}>
                          {o.items}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Table for Overview */}
                  <div className="admin-desktop-overview-table">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Client</th>
                          <th>Location</th>
                          <th>Status</th>
                          <th style={{ textAlign: 'right' }}>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 4).map(o => (
                          <tr key={o.id}>
                            <td style={{ fontFamily: 'monospace', color: '#C9A46A', fontWeight: 600 }}>{o.id}</td>
                            <td>
                              <div style={{ fontWeight: 600, color: '#F5EBDD' }}>{o.customerName}</div>
                              <div style={{ fontSize: '10px', color: 'rgba(245,235,221,0.4)' }}>{o.items}</div>
                            </td>
                            <td style={{ color: 'rgba(245,235,221,0.6)' }}>{o.city}</td>
                            <td>
                              <span
                                className={`admin-pill-status ${
                                  o.status === 'Delivered'
                                    ? 'delivered'
                                    : o.status === 'In Transit'
                                    ? 'transit'
                                    : 'crafting'
                                }`}
                              >
                                {o.status}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right', fontWeight: 600, color: '#C9A46A' }}>₹{o.amount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="admin-card-panel">
                  <div className="admin-panel-head">
                    <h3 className="admin-panel-title">Direct WhatsApp Studio Leads</h3>
                    <span style={{ fontSize: '10px', color: '#25D366', fontWeight: 600 }}>● 3 Active</span>
                  </div>
                  <div>
                    {inquiries.map(inq => (
                      <div key={inq.id} className="admin-whatsapp-card">
                        <div className="admin-whatsapp-head">
                          <span className="admin-whatsapp-sender">{inq.customerName}</span>
                          <span className="admin-whatsapp-time">{inq.time}</span>
                        </div>
                        <div style={{ fontSize: '10px', color: '#C9A46A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                          Topic: {inq.topic}
                        </div>
                        <p className="admin-whatsapp-msg">&ldquo;{inq.message}&rdquo;</p>
                        <a
                          href={`https://wa.me/${inq.phone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(inq.customerName)},%20thank%20you%20for%20reaching%20out%20to%20Flaura%20Studio!`}
                          target="_blank"
                          rel="noreferrer"
                          className="admin-whatsapp-btn"
                        >
                          <span>💬 Reply on WhatsApp</span>
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 2: PRODUCTS & CATALOG ================= */}
          {activeTab === 'products' && (
            <div>
              <div className="admin-page-header">
                <div>
                  <h2 className="admin-page-title">Catalog & Inventory Management</h2>
                  <p className="admin-page-desc">
                    Auto-compresses 5MB photos into crisp 200KB WebP on the fly before uploading to save storage & speed up the store.
                  </p>
                </div>
                <button
                  onClick={() =>
                    setEditingProduct({
                      name: '',
                      category: 'Jar-Candles',
                      collection: 'Luxury Jars',
                      price: 499,
                      original_price: 699,
                      description: 'Handcrafted luxury soy candle with natural botanical oils.',
                      discount_tag: 'Save 25%',
                      primary_rel: '',
                      in_stock: true
                    })
                  }
                  className="admin-btn-primary"
                >
                  + Add New Candle (Auto WebP)
                </button>
              </div>

              {/* Filter Bar */}
              <div className="admin-card-panel admin-filter-bar" style={{ marginBottom: '24px', padding: '16px 20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div className="admin-search-wrap" style={{ flex: 1, position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="Search by SKU code (e.g. FL-TEA-001), name, notes, or price..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="admin-input"
                  />
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm('')}
                      style={{ position: 'absolute', right: '12px', top: '10px', background: 'transparent', border: 'none', color: '#A89886', cursor: 'pointer' }}
                    >
                      ✕
                    </button>
                  )}
                </div>

                <div className="admin-category-wrap" style={{ width: '260px' }}>
                  <select
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                    className="admin-select"
                  >
                    <option value="ALL">All Categories ({products.length})</option>
                    {uniqueCategories.map(cat => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Responsive Product Cards for Mobile */}
              <div className="admin-mobile-product-list">
                {loadingProducts ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#C9A46A' }}>
                    Loading studio creations...
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: 'rgba(245,235,221,0.4)' }}>
                    No candles match your search criteria.
                  </div>
                ) : (
                  filteredProducts.map(product => (
                    <div key={product.id} className="admin-mobile-prod-card">
                      <div className="admin-mobile-prod-thumb">
                        <img
                          src={getProductImgSrc(product.primary_rel)}
                          alt={product.name}
                          onError={e => {
                            (e.target as HTMLImageElement).src = '/assets/reference_crops/ref_col_floral_hd.webp';
                          }}
                        />
                      </div>
                      <div className="admin-mobile-prod-info">
                        <div className="admin-mobile-prod-head">
                          <h4 className="admin-mobile-prod-title">{product.name}</h4>
                          <span className="admin-mobile-prod-price">₹{product.price}</span>
                        </div>
                        <div className="admin-mobile-prod-sub">
                          <span className="admin-mobile-prod-cat">{product.category}</span>
                          {product.original_price && (
                            <span className="admin-mobile-prod-orig">₹{product.original_price}</span>
                          )}
                          {product.discount_tag && (
                            <span className="admin-mobile-prod-tag">{product.discount_tag}</span>
                          )}
                        </div>
                        <div className="admin-mobile-prod-footer">
                          <span className="admin-mobile-stock-badge">
                            <span className="admin-status-dot"></span> Available
                          </span>
                          <div className="admin-mobile-prod-actions">
                            <button
                              onClick={() => setEditingProduct(product)}
                              className="admin-mobile-btn-edit"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product.id, product.name)}
                              className="admin-mobile-btn-del"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Desktop & Tablet Table */}
              <div className="admin-card-panel admin-desktop-table-container" style={{ padding: '0', overflow: 'hidden' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th style={{ width: '60px' }}>Visual</th>
                      <th>Candle Name</th>
                      <th>Category</th>
                      <th>Selling Price</th>
                      <th>Original Price</th>
                      <th>Discount Tag</th>
                      <th>Stock</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loadingProducts ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: '#C9A46A' }}>
                          Loading studio creations...
                        </td>
                      </tr>
                    ) : filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: 'rgba(245,235,221,0.4)' }}>
                          No candles match your search criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map(product => (
                        <tr key={product.id}>
                          <td>
                            <div style={{ width: '48px', height: '48px', borderRadius: '6px', overflow: 'hidden', border: '1px solid rgba(201,164,106,0.2)', background: '#0A0908' }}>
                              <img
                                src={getProductImgSrc(product.primary_rel)}
                                alt=""
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                onError={e => {
                                  (e.target as HTMLImageElement).src = '/assets/reference_crops/ref_col_floral_hd.webp';
                                }}
                              />
                            </div>
                          </td>
                          <td>
                            <div style={{ fontFamily: 'Playfair Display, Georgia, serif', fontWeight: 600, fontSize: '14px', color: '#F5EBDD' }}>
                              {product.name}
                            </div>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '2px' }}>
                              <span style={{ fontSize: '10px', color: '#C9A46A', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                                {product.collection || 'Botanical Series'}
                              </span>
                              {product.sku && (
                                <span style={{ fontSize: '9px', background: 'rgba(201,164,106,0.15)', color: '#C9A46A', padding: '1px 6px', borderRadius: '4px', fontFamily: 'monospace' }}>
                                  {product.sku}
                                </span>
                              )}
                            </div>
                          </td>
                          <td style={{ color: 'rgba(245,235,221,0.7)' }}>{product.category}</td>
                          <td style={{ color: '#C9A46A', fontWeight: 700, fontSize: '14px' }}>₹{product.price}</td>
                          <td style={{ color: 'rgba(245,235,221,0.4)', textDecoration: 'line-through' }}>
                            {product.original_price ? `₹${product.original_price}` : '—'}
                          </td>
                          <td>
                            {product.discount_tag ? (
                              <span style={{ fontSize: '10px', padding: '3px 8px', borderRadius: '4px', background: 'rgba(201,164,106,0.15)', color: '#C9A46A', border: '1px solid rgba(201,164,106,0.3)', fontWeight: 600 }}>
                                {product.discount_tag}
                              </span>
                            ) : (
                              <span style={{ color: 'rgba(245,235,221,0.3)' }}>—</span>
                            )}
                          </td>
                          <td>
                            <span style={{ fontSize: '10px', color: '#34D399', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981' }}></span>
                              Available
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              onClick={() => setEditingProduct(product)}
                              style={{ background: 'transparent', border: 'none', color: '#C9A46A', cursor: 'pointer', marginRight: '14px', fontWeight: 600, textDecoration: 'underline' }}
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product.id, product.name)}
                              style={{ background: 'transparent', border: 'none', color: '#F87171', cursor: 'pointer', fontWeight: 600, textDecoration: 'underline' }}
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 3: REELS & VIDEO MANAGEMENT ================= */}
          {activeTab === 'reels' && (
            <div>
              <div className="admin-page-header">
                <div>
                  <h2 className="admin-page-title">Studio Reels & Video Storytelling</h2>
                  <p className="admin-page-desc">
                    Paste an Instagram Reel link (0 MB storage!) or upload a video. Plays directly inside the card frame on the homepage.
                  </p>
                </div>
                <button
                  onClick={() =>
                    setEditingReel({
                      title: '',
                      category: 'Behind The Flame',
                      instagramUrl: '',
                      videoUrl: '',
                      thumbnailUrl: '',
                      caption: 'Atmospheric pouring ritual.',
                      views: '1.2K',
                      active: true
                    })
                  }
                  className="admin-btn-primary"
                >
                  + Add New Reel (Instagram / MP4)
                </button>
              </div>

              {/* Reels Grid */}
              <div className="admin-reels-grid">
                {loadingReels ? (
                  <div style={{ color: '#C9A46A' }}>Loading studio reels...</div>
                ) : reels.length === 0 ? (
                  <div style={{ color: '#A89886' }}>No reels uploaded yet. Click above to add your first studio reel.</div>
                ) : (
                  reels.map(reel => (
                    <div key={reel.id} className="admin-reel-card">
                      <div className="admin-reel-thumb-wrap">
                        {reel.instagramUrl ? (
                          <div style={{ width: '100%', height: '100%', background: '#120F0C', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '16px', textAlign: 'center' }}>
                            <img
                              src={reel.thumbnailUrl || '/assets/reference_crops/story_candle_hd.webp'}
                              alt=""
                              style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0, opacity: 0.6 }}
                            />
                            <div style={{ position: 'relative', zIndex: 2, background: 'rgba(0,0,0,0.8)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(201,164,106,0.3)' }}>
                              <span style={{ fontSize: '18px', display: 'block', marginBottom: '4px' }}>📸</span>
                              <span style={{ fontSize: '10px', color: '#C9A46A', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
                                Instagram Synced
                              </span>
                            </div>
                          </div>
                        ) : reel.videoUrl ? (
                          <video
                            src={reel.videoUrl}
                            poster={reel.thumbnailUrl}
                            controls
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <img
                            src={reel.thumbnailUrl || '/assets/reference_crops/story_candle_hd.webp'}
                            alt=""
                          />
                        )}
                        <span className="admin-reel-badge">{reel.category}</span>
                      </div>

                      <div className="admin-reel-info">
                        <div>
                          <h4 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '15px', color: '#F5EBDD', margin: '0 0 6px 0' }}>
                            {reel.title}
                          </h4>
                          <p style={{ fontSize: '11px', color: 'rgba(245,235,221,0.6)', margin: '0 0 10px 0', lineHeight: 1.4 }}>
                            {reel.caption || 'Authentic studio moment.'}
                          </p>
                          <div style={{ fontSize: '10px', color: '#C9A46A', fontWeight: 600 }}>
                            {reel.instagramUrl ? '🔗 Instagram Link Active (0 MB Storage)' : `👁️ ${reel.views || '1.0K'} views`}
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(201,164,106,0.15)' }}>
                          <button
                            onClick={() => setEditingReel(reel)}
                            style={{ background: 'transparent', border: 'none', color: '#C9A46A', cursor: 'pointer', fontSize: '11px', fontWeight: 600, textDecoration: 'underline' }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteReel(reel.id, reel.title)}
                            style={{ background: 'transparent', border: 'none', color: '#F87171', cursor: 'pointer', fontSize: '11px', fontWeight: 600, textDecoration: 'underline' }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ================= TAB 4: ORDERS ================= */}
          {activeTab === 'orders' && (
            <div>
              <div className="admin-page-header">
                <div>
                  <h2 className="admin-page-title">Client Orders & Dispatches</h2>
                  <p className="admin-page-desc">
                    Manage direct WhatsApp inquiries, parcel packaging, and delivery tracking status.
                  </p>
                </div>
                <div style={{ background: '#14110E', border: '1px solid rgba(201,164,106,0.2)', padding: '8px 16px', borderRadius: '8px', fontSize: '12px' }}>
                  Total Dispatched This Cycle: <strong style={{ color: '#C9A46A' }}>₹{metrics.totalSales.toLocaleString('en-IN')}</strong>
                </div>
              </div>

              {/* Mobile Orders Card List */}
              <div className="admin-mobile-orders-list">
                {orders.map(order => (
                  <div key={order.id} className="admin-card-panel" style={{ padding: '14px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontFamily: 'monospace', color: '#C9A46A', fontWeight: 700, fontSize: '13px' }}>
                        {order.orderNumber || order.id}
                      </span>
                      <span style={{ fontWeight: 700, color: '#F5EBDD', fontSize: '15px' }}>
                        ₹{order.amount}
                      </span>
                    </div>

                    <div style={{ fontWeight: 600, color: '#F5EBDD', fontSize: '14px', marginBottom: '2px' }}>
                      {order.customerName}
                    </div>
                    <div style={{ fontSize: '11px', color: 'rgba(245,235,221,0.5)', marginBottom: '8px' }}>
                      📞 {order.phone} • 📍 {order.city}
                    </div>

                    <div style={{ background: '#0A0908', border: '1px solid rgba(201,164,106,0.15)', borderRadius: '6px', padding: '8px 10px', fontSize: '12px', color: 'rgba(245,235,221,0.85)', marginBottom: '10px' }}>
                      {order.items}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', paddingTop: '8px', borderTop: '1px solid rgba(201,164,106,0.1)' }}>
                      <span style={{ fontSize: '11px', color: 'rgba(245,235,221,0.5)' }}>
                        💳 {order.paymentMethod}{order.paymentStatus ? ` (${order.paymentStatus})` : ''}
                      </span>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                        <select
                          value={order.status}
                          onChange={e => handleOrderStatusChange(order.id, e.target.value as OrderRecord['status'])}
                          className="admin-select"
                          style={{ padding: '4px 8px', fontSize: '11px', width: 'auto' }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="New Order">New Order</option>
                          <option value="Crafting">Crafting / Pouring</option>
                          <option value="In Transit">In Transit</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                        {order.shiprocketOrderId ? (
                          <span style={{ fontSize: '10px', color: '#34D399', background: 'rgba(52,211,153,0.1)', padding: '3px 8px', borderRadius: '4px', border: '1px solid rgba(52,211,153,0.3)' }}>
                            🚚 SR #{order.shiprocketOrderId}
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={pushingOrderId === order.id}
                            onClick={() => handlePushToShiprocket(order)}
                            style={{
                              background: 'rgba(201, 164, 106, 0.15)',
                              border: '1px solid rgba(201, 164, 106, 0.45)',
                              color: '#C9A46A',
                              borderRadius: '4px',
                              padding: '4px 8px',
                              fontSize: '10px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {pushingOrderId === order.id ? 'Pushing...' : '🚀 Push to Shiprocket'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop & Tablet Table */}
              <div className="admin-card-panel admin-desktop-orders-table" style={{ padding: '0', overflow: 'hidden' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer Details</th>
                      <th>Destination</th>
                      <th>Items Purchased</th>
                      <th>Payment Mode</th>
                      <th>Delivery Status</th>
                      <th>Shiprocket</th>
                      <th style={{ textAlign: 'right' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order.id}>
                        <td style={{ fontFamily: 'monospace', color: '#C9A46A', fontWeight: 700 }}>{order.orderNumber || order.id}</td>
                        <td>
                          <div style={{ fontWeight: 600, color: '#F5EBDD' }}>{order.customerName}</div>
                          <div style={{ fontSize: '10px', color: 'rgba(245,235,221,0.4)' }}>{order.phone}</div>
                        </td>
                        <td style={{ color: 'rgba(245,235,221,0.7)' }}>{order.city}</td>
                        <td style={{ color: 'rgba(245,235,221,0.85)', maxWidth: '240px' }}>{order.items}</td>
                        <td style={{ fontSize: '11px', color: 'rgba(245,235,221,0.6)' }}>
                          {order.paymentMethod}
                          {order.paymentStatus ? <div style={{ fontSize: '10px', color: order.paymentStatus === 'Paid' ? '#34D399' : '#B8A896' }}>{order.paymentStatus}</div> : null}
                        </td>
                        <td>
                          <select
                            value={order.status}
                            onChange={e => handleOrderStatusChange(order.id, e.target.value as OrderRecord['status'])}
                            className="admin-select"
                            style={{ padding: '4px 8px', fontSize: '11px', width: 'auto' }}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="New Order">New Order</option>
                            <option value="Crafting">Crafting / Pouring</option>
                            <option value="In Transit">In Transit</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td>
                          {order.shiprocketOrderId ? (
                            <span style={{ fontSize: '10px', color: '#34D399', background: 'rgba(52,211,153,0.1)', padding: '3px 8px', borderRadius: '4px', border: '1px solid rgba(52,211,153,0.3)', whiteSpace: 'nowrap' }}>
                              🚚 #{order.shiprocketOrderId}
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={pushingOrderId === order.id}
                              onClick={() => handlePushToShiprocket(order)}
                              style={{
                                background: 'rgba(201, 164, 106, 0.15)',
                                border: '1px solid rgba(201, 164, 106, 0.45)',
                                color: '#C9A46A',
                                borderRadius: '4px',
                                padding: '5px 10px',
                                fontSize: '10px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {pushingOrderId === order.id ? 'Pushing...' : '🚀 Push to Shiprocket'}
                            </button>
                          )}
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 700, color: '#F5EBDD' }}>₹{order.amount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================= TAB 5: WHATSAPP LEADS ================= */}
          {activeTab === 'whatsapp' && (
            <div>
              <div className="admin-page-header">
                <div>
                  <h2 className="admin-page-title">Direct WhatsApp Studio Inquiries</h2>
                  <p className="admin-page-desc">
                    Customer queries regarding custom wedding gifting, bespoke hamper personalization, and bulk orders.
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '20px' }}>
                {inquiries.map(inq => (
                  <div key={inq.id} className="admin-card-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ fontSize: '11px', color: '#C9A46A', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
                          {inq.topic}
                        </span>
                        <span style={{ fontSize: '10px', color: 'rgba(245,235,221,0.4)' }}>{inq.time}</span>
                      </div>
                      <h4 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '16px', color: '#F5EBDD', margin: '0 0 4px 0' }}>
                        {inq.customerName}
                      </h4>
                      <p style={{ fontSize: '12px', color: '#A89886', margin: '0 0 12px 0' }}>{inq.phone}</p>
                      <div style={{ background: '#0A0908', border: '1px solid rgba(201,164,106,0.15)', padding: '12px', borderRadius: '6px', fontSize: '13px', color: 'rgba(245,235,221,0.85)', lineHeight: 1.5, marginBottom: '16px' }}>
                        &ldquo;{inq.message}&rdquo;
                      </div>
                    </div>
                    <a
                      href={`https://wa.me/${inq.phone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(inq.customerName)},%20thank%20you%20for%20contacting%20Flaura%20Studio!`}
                      target="_blank"
                      rel="noreferrer"
                      className="admin-whatsapp-btn"
                      style={{ justifyContent: 'center', padding: '10px' }}
                    >
                      <span>💬 Reply Directly on WhatsApp</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 6: MARQUEE & SETTINGS ================= */}
          {activeTab === 'config' && (
            <div>
              <div className="admin-page-header">
                <div>
                  <h2 className="admin-page-title">Storefront Announcements & Operations Settings</h2>
                  <p className="admin-page-desc">
                    Control the marquee banner announcement across the top of all pages, hero text, and registered studio WhatsApp line.
                  </p>
                </div>
              </div>

              <div className="admin-card-panel" style={{ maxWidth: '750px' }}>
                <form onSubmit={handleSaveConfig}>
                  {/* Multi-Line Dynamic Announcement Bar Controls */}
                  <div style={{ background: '#0B0907', padding: '16px', borderRadius: '8px', border: '1px solid rgba(201,164,106,0.2)', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#C9A46A' }}>
                        🎠 Multi-Line Announcement Bar Studio
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <label style={{ fontSize: '11px', color: '#888' }}>Display Mode:</label>
                        <select
                          value={config.announcementMode || 'slider'}
                          onChange={e => setConfig({ ...config, announcementMode: e.target.value as 'slider' | 'marquee' })}
                          style={{
                            background: '#120F0C',
                            border: '1px solid rgba(201,164,106,0.3)',
                            color: '#F5EBDD',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '11px',
                            outline: 'none'
                          }}
                        >
                          <option value="slider">Auto-Rotating Fade Slider (3.8s)</option>
                          <option value="marquee">Continuous Infinite Running Marquee</option>
                        </select>
                      </div>
                    </div>

                    <p style={{ fontSize: '11px', color: '#888', margin: '0 0 12px 0' }}>
                      Add multiple promotional messages. They rotate or scroll automatically on the top bar across all pages.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                      {(config.announcements || [config.announcement || '']).map((line, idx) => (
                        <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <span style={{ fontSize: '11px', color: '#C9A46A', minWidth: '45px' }}>Line {idx + 1}:</span>
                          <input
                            type="text"
                            value={line}
                            onChange={e => {
                              const updated = [...(config.announcements || [config.announcement || ''])];
                              updated[idx] = e.target.value;
                              setConfig({ ...config, announcements: updated, announcement: updated[0] });
                            }}
                            className="admin-input"
                            style={{ flex: 1, padding: '8px 10px', fontSize: '12px' }}
                          />
                          {(config.announcements || []).length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const updated = (config.announcements || []).filter((_, lIdx) => lIdx !== idx);
                                setConfig({ ...config, announcements: updated, announcement: updated[0] || '' });
                              }}
                              style={{ background: 'transparent', border: 'none', color: '#EF4444', fontSize: '14px', cursor: 'pointer', padding: '0 6px' }}
                              title="Delete message"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const current = config.announcements || [config.announcement || '✦ SPECIAL STUDIO PROMOTION ✦'];
                        setConfig({
                          ...config,
                          announcements: [...current, '✦ NEW LUXURY CREATIONS NOW AVAILABLE • SHIPS IN 24H ✦']
                        });
                      }}
                      className="admin-btn-secondary"
                      style={{ fontSize: '11px', padding: '6px 12px' }}
                    >
                      + Add Another Announcement Line
                    </button>
                  </div>

                  <div className="admin-input-group">
                    <label className="admin-label">Hero Headline Tagline</label>
                    <input
                      type="text"
                      value={config.heroTagline}
                      onChange={e => setConfig({ ...config, heroTagline: e.target.value })}
                      className="admin-input"
                    />
                  </div>

                  <div className="admin-input-group">
                    <label className="admin-label">Hero Narrative Subtitle</label>
                    <textarea
                      rows={3}
                      value={config.heroSubtitle}
                      onChange={e => setConfig({ ...config, heroSubtitle: e.target.value })}
                      className="admin-textarea"
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div className="admin-input-group">
                      <label className="admin-label">Studio WhatsApp Line (Orders)</label>
                      <input
                        type="text"
                        value={config.whatsapp}
                        onChange={e => setConfig({ ...config, whatsapp: e.target.value })}
                        className="admin-input"
                      />
                    </div>
                    <div className="admin-input-group">
                      <label className="admin-label">Display Phone Number</label>
                      <input
                        type="text"
                        value={config.phone}
                        onChange={e => setConfig({ ...config, phone: e.target.value })}
                        className="admin-input"
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div className="admin-input-group">
                      <label className="admin-label">Studio Email Address</label>
                      <input
                        type="email"
                        value={config.email}
                        onChange={e => setConfig({ ...config, email: e.target.value })}
                        className="admin-input"
                      />
                    </div>
                    <div className="admin-input-group">
                      <label className="admin-label">Instagram Handle (@username)</label>
                      <input
                        type="text"
                        value={config.instagram}
                        onChange={e => setConfig({ ...config, instagram: e.target.value })}
                        className="admin-input"
                      />
                    </div>
                  </div>

                  {/* ================= SOCIAL CHANNELS & PROFILES ================= */}
                  <div style={{ background: '#0e0b09', border: '1px solid rgba(201,164,106,0.18)', borderRadius: '8px', padding: '16px', marginTop: '16px' }}>
                    <h4 style={{ fontSize: '13px', color: '#C9A46A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
                      🌐 Brand Social Profiles & Links (Footer Follow Us)
                    </h4>
                    <p style={{ fontSize: '11px', color: '#888', marginBottom: '14px' }}>
                      Set direct destination links for social icons on the storefront. Leave empty if a platform is not active yet.
                    </p>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                      <div className="admin-input-group">
                        <label className="admin-label" style={{ fontSize: '11px' }}>📸 Instagram URL</label>
                        <input
                          type="text"
                          value={config.instagramUrl || ''}
                          onChange={e => setConfig({ ...config, instagramUrl: e.target.value })}
                          className="admin-input"
                          placeholder="https://instagram.com/flaura_co"
                        />
                      </div>
                      <div className="admin-input-group">
                        <label className="admin-label" style={{ fontSize: '11px' }}>📌 Pinterest URL (Optional)</label>
                        <input
                          type="text"
                          value={config.pinterestUrl || ''}
                          onChange={e => setConfig({ ...config, pinterestUrl: e.target.value })}
                          className="admin-input"
                          placeholder="https://pinterest.com/username (optional)"
                        />
                      </div>
                      <div className="admin-input-group">
                        <label className="admin-label" style={{ fontSize: '11px' }}>▶️ YouTube URL (Optional)</label>
                        <input
                          type="text"
                          value={config.youtubeUrl || ''}
                          onChange={e => setConfig({ ...config, youtubeUrl: e.target.value })}
                          className="admin-input"
                          placeholder="https://youtube.com/@channel (optional)"
                        />
                      </div>
                    </div>
                  </div>

                  {/* ================= PRODUCT PAGE FRAGRANCE OPTIONS ================= */}
                  <div style={{ background: '#0e0b09', border: '1px solid rgba(201,164,106,0.18)', borderRadius: '8px', padding: '16px', marginTop: '16px' }}>
                    <h4 style={{ fontSize: '13px', color: '#C9A46A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
                      🕯️ Product Page Fragrance Dropdown Options
                    </h4>
                    <p style={{ fontSize: '11px', color: '#888', marginBottom: '12px' }}>
                      Add or remove fragrances shown in the &quot;Choose Your Fragrance&quot; dropdown on every product page. Click Save below to publish live.
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                      {(config.fragrances || ['Lavender', 'Cardamom', 'Vanilla', 'Sandalwood', 'Sweet Blossom', 'Ocean Bliss', 'Coffee', 'Clove', 'Jesmin', 'Orange', 'Rose', 'New fragrance']).map((frag, fIdx) => (
                        <span
                          key={`${frag}-${fIdx}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            background: 'rgba(201,164,106,0.12)',
                            border: '1px solid rgba(201,164,106,0.35)',
                            color: '#F5EBDD',
                            padding: '5px 10px',
                            borderRadius: '20px',
                            fontSize: '12px'
                          }}
                        >
                          <span>{frag}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const current = config.fragrances || ['Lavender', 'Cardamom', 'Vanilla', 'Sandalwood', 'Sweet Blossom', 'Ocean Bliss', 'Coffee', 'Clove', 'Jesmin', 'Orange', 'Rose', 'New fragrance'];
                              setConfig({ ...config, fragrances: current.filter((_, idx) => idx !== fIdx) });
                            }}
                            style={{ background: 'transparent', border: 'none', color: '#F87171', cursor: 'pointer', fontSize: '12px', padding: 0, lineHeight: 1 }}
                            aria-label={`Remove ${frag}`}
                          >
                            ✕
                          </button>
                        </span>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder="Add new fragrance (e.g. Oud, Cinnamon)..."
                        value={newFragranceInput}
                        onChange={e => setNewFragranceInput(e.target.value)}
                        className="admin-input"
                        style={{ flex: 1 }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const val = newFragranceInput.trim();
                          if (!val) return;
                          const current = config.fragrances || ['Lavender', 'Cardamom', 'Vanilla', 'Sandalwood', 'Sweet Blossom', 'Ocean Bliss', 'Coffee', 'Clove', 'Jesmin', 'Orange', 'Rose', 'New fragrance'];
                          if (!current.includes(val)) {
                            setConfig({ ...config, fragrances: [...current, val] });
                          }
                          setNewFragranceInput('');
                        }}
                        className="admin-btn-secondary"
                      >
                        + Add Fragrance
                      </button>
                    </div>
                  </div>

                  {/* ================= COUPON CODE MANAGER ================= */}
                  <div style={{ background: '#0e0b09', border: '1px solid rgba(201,164,106,0.18)', borderRadius: '8px', padding: '16px', marginTop: '16px' }}>
                    <h4 style={{ fontSize: '13px', color: '#C9A46A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>
                      🎟️ Storefront Coupon Code Manager
                    </h4>
                    <p style={{ fontSize: '11px', color: '#888', marginBottom: '12px' }}>
                      Create discount coupons (% or flat ₹) for Cart Checkout. Click Save below to publish live.
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
                      {(config.coupons || []).map((c, cIdx) => (
                        <div
                          key={`${c.code}-${cIdx}`}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '8px',
                            background: '#14110E',
                            border: '1px solid rgba(201,164,106,0.2)',
                            padding: '8px 12px',
                            borderRadius: '6px'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                            <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#C9A46A', fontSize: '13px' }}>{c.code}</span>
                            <span style={{ fontSize: '12px', color: '#F5EBDD' }}>
                              {c.type === 'percent' ? `${c.value}% OFF` : `₹${c.value} OFF`}
                            </span>
                            <span style={{ fontSize: '11px', color: '#888' }}>
                              {c.minOrder > 0 ? `(Min ₹${c.minOrder})` : '(No min)'}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = [...(config.coupons || [])];
                                updated[cIdx] = { ...updated[cIdx], active: !updated[cIdx].active };
                                setConfig({ ...config, coupons: updated });
                              }}
                              style={{
                                fontSize: '10px',
                                padding: '3px 8px',
                                borderRadius: '4px',
                                border: `1px solid ${c.active ? 'rgba(34,197,94,0.4)' : 'rgba(239,68,68,0.4)'}`,
                                background: c.active ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                                color: c.active ? '#22C55E' : '#F87171',
                                cursor: 'pointer',
                                fontWeight: 600
                              }}
                            >
                              {c.active ? '✓ Active' : 'Paused'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setConfig({
                                  ...config,
                                  coupons: (config.coupons || []).filter((_, idx) => idx !== cIdx)
                                });
                              }}
                              style={{ background: 'transparent', border: 'none', color: '#F87171', cursor: 'pointer', fontSize: '12px' }}
                            >
                              🗑
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr 0.8fr 0.9fr auto', gap: '8px', alignItems: 'center' }}>
                      <input
                        type="text"
                        placeholder="Code (e.g. DIWALI15)"
                        value={newCouponCode}
                        onChange={e => setNewCouponCode(e.target.value.toUpperCase())}
                        className="admin-input"
                        style={{ fontSize: '12px' }}
                      />
                      <select
                        value={newCouponType}
                        onChange={e => setNewCouponType(e.target.value as 'percent' | 'flat')}
                        className="admin-select"
                        style={{ fontSize: '12px' }}
                      >
                        <option value="percent">% Off</option>
                        <option value="flat">Flat ₹ Off</option>
                      </select>
                      <input
                        type="number"
                        placeholder="Value"
                        min={1}
                        value={newCouponValue}
                        onChange={e => setNewCouponValue(Number(e.target.value) || 0)}
                        className="admin-input"
                        style={{ fontSize: '12px' }}
                      />
                      <input
                        type="number"
                        placeholder="Min ₹"
                        min={0}
                        value={newCouponMinOrder}
                        onChange={e => setNewCouponMinOrder(Number(e.target.value) || 0)}
                        className="admin-input"
                        style={{ fontSize: '12px' }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const code = newCouponCode.trim().toUpperCase();
                          if (!code || newCouponValue <= 0) return;
                          const current = config.coupons || [];
                          if (current.some(c => c.code === code)) {
                            alert('Coupon code already exists!');
                            return;
                          }
                          setConfig({
                            ...config,
                            coupons: [...current, { code, type: newCouponType, value: newCouponValue, minOrder: newCouponMinOrder, active: true }]
                          });
                          setNewCouponCode('');
                        }}
                        className="admin-btn-secondary"
                        style={{ padding: '10px 12px', fontSize: '11px' }}
                      >
                        + Add
                      </button>
                    </div>
                  </div>

                  {/* ================= HOMEPAGE VISUAL MEDIA & HERO IMAGES ================= */}
                  <div style={{ borderTop: '1px solid rgba(201,164,106,0.15)', paddingTop: '24px', marginTop: '24px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <h3 style={{ fontSize: '15px', color: '#C9A46A', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>
                        🖼️ Homepage Image Asset Management (Hero & Sections)
                      </h3>
                      {uploadingImage && (
                        <span style={{ fontSize: '11px', color: '#C9A46A', background: 'rgba(201,164,106,0.1)', padding: '4px 10px', borderRadius: '4px' }}>
                          ⚡ {compressionStatus || 'Uploading image...'}
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '12px', color: '#888', marginBottom: '20px' }}>
                      Update the primary hero cinematic background, editorial story visual, custom gifting image, and collection card banners. Click <strong>Upload / Replace Image</strong> on any card to pick an image from your computer — it will automatically compress to WebP and update live!
                    </p>

                    {/* Helper Component inside Map */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                      {[
                        {
                          key: 'heroImage',
                          label: '1. Hero Background Cinematic Image',
                          defaultSrc: '/assets/reference_crops/hero_candle_full_scene.webp',
                          desc: 'Main visual banner behind hero headline'
                        },
                        {
                          key: 'storyImage',
                          label: '2. Editorial Story Candle Image',
                          defaultSrc: '/assets/reference_crops/story_candle_hd.webp',
                          desc: 'Visual for "More than a candle... It\'s an emotion"'
                        },
                        {
                          key: 'giftingImage',
                          label: '3. Custom Gifting Section Image',
                          defaultSrc: '/assets/reference_crops/gifting_boxes_hd.webp',
                          desc: 'Visual beside the Bespoke Gifting Atelier section'
                        },
                        {
                          key: 'colFloralImage',
                          label: '4. Floral Collection Card Banner',
                          defaultSrc: '/assets/reference_crops/ref_col_floral_hd.webp',
                          desc: 'Category card image for Floral & Botanical candles'
                        },
                        {
                          key: 'colJarImage',
                          label: '5. Jar Candles Banner',
                          defaultSrc: '/assets/reference_crops/ref_col_jar_hd.webp',
                          desc: 'Category card image for Amber & Frosted Jar collection'
                        },
                        {
                          key: 'colSculptImage',
                          label: '6. Sculptural Banner',
                          defaultSrc: '/assets/reference_crops/ref_col_sculpt_hd.webp',
                          desc: 'Category card image for Pillar & Sculptural art'
                        },
                        {
                          key: 'colHamperImage',
                          label: '7. Gift Hamper Banner',
                          defaultSrc: '/assets/reference_crops/ref_col_hamper_hd.webp',
                          desc: 'Category card image for Curated Luxury Hampers'
                        }
                      ].map((item) => {
                        const currentVal = (config as unknown as Record<string, string | undefined>)[item.key] || item.defaultSrc;
                        return (
                          <div
                            key={item.key}
                            style={{
                              background: '#120F0C',
                              border: '1px solid rgba(201,164,106,0.2)',
                              borderRadius: '8px',
                              padding: '14px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '10px'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <div>
                                <span style={{ fontSize: '12px', fontWeight: 600, color: '#C9A46A', display: 'block' }}>
                                  {item.label}
                                </span>
                                <span style={{ fontSize: '10px', color: '#777', display: 'block', marginTop: '2px' }}>
                                  {item.desc}
                                </span>
                              </div>
                            </div>

                            {/* Live Thumbnail Preview */}
                            <div
                              style={{
                                width: '100%',
                                height: '140px',
                                borderRadius: '6px',
                                overflow: 'hidden',
                                border: '1px solid rgba(255,255,255,0.08)',
                                background: '#080705',
                                position: 'relative'
                              }}
                            >
                              <img
                                src={currentVal}
                                alt={item.label}
                                style={{
                                  width: '100%',
                                  height: '140px',
                                  objectFit: 'cover',
                                  display: 'block'
                                }}
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).src = item.defaultSrc;
                                }}
                              />
                              <div
                                style={{
                                  position: 'absolute',
                                  bottom: '6px',
                                  right: '6px',
                                  background: 'rgba(0,0,0,0.7)',
                                  color: '#fff',
                                  fontSize: '9px',
                                  padding: '2px 6px',
                                  borderRadius: '3px',
                                  backdropFilter: 'blur(4px)'
                                }}
                              >
                                Live Preview
                              </div>
                            </div>

                            {/* Upload Action & Path */}
                            <div>
                              <label
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '6px',
                                  width: '100%',
                                  justifyContent: 'center',
                                  background: 'linear-gradient(135deg, #C9A46A 0%, #A68042 100%)',
                                  color: '#080705',
                                  fontWeight: 600,
                                  fontSize: '11px',
                                  padding: '8px 12px',
                                  borderRadius: '5px',
                                  cursor: 'pointer',
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.04em',
                                  transition: 'opacity 0.2s ease'
                                }}
                              >
                                📤 Upload / Replace Image
                                <input
                                  type="file"
                                  accept="image/*"
                                  style={{ display: 'none' }}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      setUploadingImage(true);
                                      handlePhotoUploadWithCompression(file, 'homepage', (uploadedUrl) => {
                                        setConfig((prev) => ({ ...prev, [item.key]: uploadedUrl }));
                                      });
                                    }
                                  }}
                                />
                              </label>

                              {/* Manual text path fallback if client prefers URL */}
                              <div style={{ marginTop: '8px' }}>
                                <input
                                  type="text"
                                  value={(config as unknown as Record<string, string | undefined>)[item.key] || ''}
                                  onChange={(e) => setConfig({ ...config, [item.key]: e.target.value })}
                                  placeholder={item.defaultSrc}
                                  style={{
                                    width: '100%',
                                    fontSize: '10px',
                                    color: '#aaa',
                                    background: '#080705',
                                    border: '1px solid rgba(255,255,255,0.08)',
                                    borderRadius: '4px',
                                    padding: '5px 8px',
                                    fontFamily: 'monospace'
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Packaging Pricing, Razorpay & Shiprocket Controls */}
                  <div style={{ borderTop: '1px solid rgba(201, 164, 106, 0.15)', marginTop: '28px', paddingTop: '24px' }}>
                    <h4 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#C9A46A', marginBottom: '12px' }}>
                      🎁 Packaging &amp; Gifting Pricing Controls
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                      <div className="admin-input-group">
                        <label className="admin-label">Single Item Gift Packaging Fee (₹)</label>
                        <input
                          type="number"
                          min={0}
                          value={config.singleGiftPackagingFee ?? 49}
                          onChange={e => setConfig({ ...config, singleGiftPackagingFee: Math.max(0, Number(e.target.value)) })}
                          className="admin-input"
                        />
                        <span style={{ fontSize: '10px', color: '#888', display: 'block', marginTop: '4px' }}>
                          Added when customer selects Gift Packaging on a single candle.
                        </span>
                      </div>
                      <div className="admin-input-group">
                        <label className="admin-label">Gift Hamper Keepsake Box Extra Fee (₹)</label>
                        <input
                          type="number"
                          min={0}
                          value={config.comboBoxExtraFee ?? 149}
                          onChange={e => setConfig({ ...config, comboBoxExtraFee: Math.max(0, Number(e.target.value)) })}
                          className="admin-input"
                        />
                        <span style={{ fontSize: '10px', color: '#888', display: 'block', marginTop: '4px' }}>
                          Added when customer upgrades a Gift Hamper combo from Hamper Bag to Keepsake Box.
                        </span>
                      </div>
                    </div>

                    <h4 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#C9A46A', marginBottom: '12px' }}>
                      💳 Razorpay Online Payments
                    </h4>
                    <div style={{ background: '#120F0C', border: '1px solid rgba(201,164,106,0.2)', borderRadius: '8px', padding: '16px', marginBottom: '24px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#F5EBDD', marginBottom: '14px', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={Boolean(config.razorpayEnabled)}
                          onChange={e => setConfig({ ...config, razorpayEnabled: e.target.checked })}
                          style={{ accentColor: '#C9A46A' }}
                        />
                        <span>Enable Razorpay Checkout Button in Cart Drawer</span>
                      </label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                        <div className="admin-input-group" style={{ marginBottom: 0 }}>
                          <label className="admin-label">Razorpay Key ID (Public)</label>
                          <input
                            type="text"
                            placeholder="rzp_live_... or rzp_test_..."
                            value={config.razorpayKeyId || ''}
                            onChange={e => setConfig({ ...config, razorpayKeyId: e.target.value })}
                            className="admin-input"
                          />
                        </div>
                        <div className="admin-input-group" style={{ marginBottom: 0 }}>
                          <label className="admin-label">
                            Razorpay Key Secret {hasRazorpaySecret ? '(Saved ✓)' : '(Not Set)'}
                          </label>
                          <input
                            type="password"
                            placeholder={hasRazorpaySecret ? '•••••••• (leave blank to keep)' : 'Enter Razorpay Key Secret'}
                            value={razorpayKeySecret}
                            onChange={e => setRazorpayKeySecret(e.target.value)}
                            className="admin-input"
                          />
                        </div>
                      </div>
                    </div>

                    <h4 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#C9A46A', marginBottom: '12px' }}>
                      🚚 Shiprocket Free-Plan Automation
                    </h4>
                    <div style={{ background: '#120F0C', border: '1px solid rgba(201,164,106,0.2)', borderRadius: '8px', padding: '16px', marginBottom: '20px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '12px' }}>
                        <div className="admin-input-group" style={{ marginBottom: 0 }}>
                          <label className="admin-label">Shiprocket API Email</label>
                          <input
                            type="email"
                            placeholder="api@yourdomain.com"
                            value={config.shiprocketEmail || ''}
                            onChange={e => setConfig({ ...config, shiprocketEmail: e.target.value })}
                            className="admin-input"
                          />
                        </div>
                        <div className="admin-input-group" style={{ marginBottom: 0 }}>
                          <label className="admin-label">
                            Shiprocket API Password {hasShiprocketPassword ? '(Saved ✓)' : '(Not Set)'}
                          </label>
                          <input
                            type="password"
                            placeholder={hasShiprocketPassword ? '•••••••• (leave blank to keep)' : 'Enter Shiprocket API Password'}
                            value={shiprocketPassword}
                            onChange={e => setShiprocketPassword(e.target.value)}
                            className="admin-input"
                          />
                        </div>
                        <div className="admin-input-group" style={{ marginBottom: 0 }}>
                          <label className="admin-label">Pickup Location Name</label>
                          <input
                            type="text"
                            placeholder="Primary"
                            value={config.shiprocketPickupLocation || 'Primary'}
                            onChange={e => setConfig({ ...config, shiprocketPickupLocation: e.target.value })}
                            className="admin-input"
                          />
                        </div>
                      </div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#F5EBDD', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={Boolean(config.shiprocketAutoPush)}
                          onChange={e => setConfig({ ...config, shiprocketAutoPush: e.target.checked })}
                          style={{ accentColor: '#C9A46A' }}
                        />
                        <span>Auto-Push Paid Razorpay Orders to Shiprocket</span>
                      </label>
                    </div>
                  </div>

                  <div style={{ marginTop: '24px' }}>
                    <button type="submit" className="admin-btn-primary">
                      ✨ Save & Broadcast Live to Website
                    </button>
                  </div>
                </form>

                {/* Update Admin Password Panel */}
                <div style={{ borderTop: '1px solid rgba(201, 164, 106, 0.2)', marginTop: '32px', paddingTop: '24px' }}>
                  <h4 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#C9A46A', marginBottom: '12px' }}>
                    🔐 Update Admin Password
                  </h4>
                  <form onSubmit={handleUpdatePassword} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', alignItems: 'end' }}>
                    <div>
                      <label className="admin-label">Current Password</label>
                      <input
                        type="password"
                        required
                        value={currentPassword}
                        onChange={e => setCurrentPassword(e.target.value)}
                        className="admin-input"
                      />
                    </div>
                    <div>
                      <label className="admin-label">New Password (min 12 chars)</label>
                      <input
                        type="password"
                        required
                        minLength={12}
                        value={newPassword}
                        onChange={e => setNewPassword(e.target.value)}
                        className="admin-input"
                      />
                    </div>
                    <div>
                      <label className="admin-label">Confirm New Password</label>
                      <input
                        type="password"
                        required
                        minLength={12}
                        value={confirmNewPassword}
                        onChange={e => setConfirmNewPassword(e.target.value)}
                        className="admin-input"
                      />
                    </div>
                    <button type="submit" className="admin-btn-primary" style={{ height: '40px' }}>
                      Update Password
                    </button>
                  </form>
                  {passwordStatus && (
                    <div style={{ fontSize: '12px', marginTop: '10px', color: passwordStatus.startsWith('✅') ? '#34D399' : '#F87171' }}>
                      {passwordStatus}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 7: TAX INVOICE ================= */}
          {activeTab === 'invoice' && (
            <div>
              <div className="admin-page-header">
                <div>
                  <h2 className="admin-page-title">Client Tax Invoice & Packaging Slip Generator</h2>
                  <p className="admin-page-desc">
                    Generate professional branded PDF invoices with GST calculations to send to customers on WhatsApp or print for parcels.
                  </p>
                </div>
              </div>

              <div className="admin-invoice-split-layout">
                <div className="admin-card-panel">
                  <h3 className="admin-panel-title" style={{ marginBottom: '16px', paddingBottom: '10px', borderBottom: '1px solid rgba(201,164,106,0.15)' }}>
                    Client & Dispatch Info
                  </h3>

                  <div className="admin-input-group">
                    <label className="admin-label">Invoice Number</label>
                    <input
                      type="text"
                      value={invoiceCustomer.invoiceNo}
                      onChange={e => setInvoiceCustomer({ ...invoiceCustomer, invoiceNo: e.target.value })}
                      className="admin-input"
                    />
                  </div>

                  <div className="admin-input-group">
                    <label className="admin-label">Client Name</label>
                    <input
                      type="text"
                      value={invoiceCustomer.name}
                      onChange={e => setInvoiceCustomer({ ...invoiceCustomer, name: e.target.value })}
                      className="admin-input"
                    />
                  </div>

                  <div className="admin-input-group">
                    <label className="admin-label">Phone Number</label>
                    <input
                      type="text"
                      value={invoiceCustomer.phone}
                      onChange={e => setInvoiceCustomer({ ...invoiceCustomer, phone: e.target.value })}
                      className="admin-input"
                    />
                  </div>

                  <div className="admin-input-group">
                    <label className="admin-label">Shipping Address</label>
                    <textarea
                      rows={2}
                      value={invoiceCustomer.address}
                      onChange={e => setInvoiceCustomer({ ...invoiceCustomer, address: e.target.value })}
                      className="admin-textarea"
                    />
                  </div>

                  <div style={{ borderTop: '1px solid rgba(201,164,106,0.15)', paddingTop: '16px', marginTop: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <label className="admin-label" style={{ margin: 0 }}>Select Item From Inventory</label>
                      <span style={{ fontSize: '10px', color: '#C9A46A' }}>✦ Auto-fills Price & SKU</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {/* SKU / Name Search Filter for Dropdown */}
                      <div style={{ position: 'relative' }}>
                        <input
                          type="text"
                          placeholder="Search SKU (e.g. FL-TEA-001) or candle name..."
                          value={skuSearchQuery}
                          onChange={e => setSkuSearchQuery(e.target.value)}
                          className="admin-input"
                          style={{ paddingRight: '28px', fontSize: '12px' }}
                        />
                        {skuSearchQuery && (
                          <button
                            type="button"
                            onClick={() => setSkuSearchQuery('')}
                            style={{ position: 'absolute', right: '8px', top: '9px', background: 'transparent', border: 'none', color: '#A89886', cursor: 'pointer', fontSize: '11px' }}
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      {/* Inventory Dropdown Selector */}
                      <select
                        value={selectedProductId}
                        onChange={e => handleSelectProductForInvoice(e.target.value)}
                        className="admin-select"
                        style={{ fontSize: '12px', padding: '10px' }}
                      >
                        <option value="">-- Choose from Catalog ({products.length} candles) --</option>
                        {products
                          .filter(p => {
                            if (!skuSearchQuery.trim()) return true;
                            const q = skuSearchQuery.trim().toLowerCase();
                            const skuM = p.sku && p.sku.toLowerCase().includes(q);
                            const nameM = p.name && p.name.toLowerCase().includes(q);
                            const catM = p.category && p.category.toLowerCase().includes(q);
                            return skuM || nameM || catM;
                          })
                          .map(p => (
                            <option key={p.id} value={p.id}>
                              {p.sku ? `[${p.sku}] ` : ''}{p.name} — ₹{p.price}
                            </option>
                          ))}
                      </select>

                      {/* Item Title Preview / Custom Edit */}
                      <div className="admin-input-group" style={{ marginBottom: 0 }}>
                        <label className="admin-label" style={{ fontSize: '9px', color: 'rgba(245,235,221,0.5)' }}>Item Name on Bill</label>
                        <input
                          type="text"
                          placeholder="Select above or type custom item name"
                          value={newItemName}
                          onChange={e => setNewItemName(e.target.value)}
                          className="admin-input"
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <div>
                          <label className="admin-label" style={{ fontSize: '9px', color: 'rgba(245,235,221,0.5)' }}>Quantity</label>
                          <input
                            type="number"
                            placeholder="Qty"
                            min={1}
                            value={newItemQty}
                            onChange={e => setNewItemQty(Number(e.target.value))}
                            className="admin-input"
                          />
                        </div>
                        <div>
                          <label className="admin-label" style={{ fontSize: '9px', color: 'rgba(245,235,221,0.5)' }}>Price per unit (₹)</label>
                          <input
                            type="number"
                            placeholder="Price (₹)"
                            value={newItemPrice}
                            onChange={e => setNewItemPrice(Number(e.target.value))}
                            className="admin-input"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={addInvoiceItem}
                        className="admin-btn-secondary"
                        style={{ justifyContent: 'center', marginTop: '4px' }}
                      >
                        + Add To Invoice Bill
                      </button>
                    </div>
                  </div>

                  <div style={{ marginTop: '24px' }}>
                    <button
                      onClick={printInvoice}
                      className="admin-btn-primary"
                      style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
                    >
                      🖨️ Print / Download PDF
                    </button>
                  </div>
                </div>

                {/* Printable Invoice Card */}
                <div
                  id="printable-invoice"
                  style={{
                    background: '#FFFFFF',
                    color: '#111827',
                    padding: '40px',
                    borderRadius: '12px',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
                    border: '1px solid #E5E7EB',
                    boxSizing: 'border-box'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #E5E7EB', paddingBottom: '20px', marginBottom: '20px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                        <img
                          src="/assets/logo/header_brand_logo.png"
                          alt="FLAURA"
                          style={{ width: '38px', height: '38px', objectFit: 'contain' }}
                        />
                        <span style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '24px', fontWeight: 700, letterSpacing: '0.1em' }}>
                          FLAURA
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#6B7280', fontStyle: 'italic' }}>
                        Handcrafted Botanical Luxury Sanctuary
                      </div>
                      <div style={{ fontSize: '11px', color: '#6B7280', marginTop: '4px' }}>
                        {config.email} &nbsp;|&nbsp; {config.phone}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <h2 style={{ fontFamily: 'Playfair Display, Georgia, serif', fontSize: '20px', margin: '0 0 4px 0', letterSpacing: '0.05em' }}>
                        TAX INVOICE
                      </h2>
                      <div style={{ fontSize: '11px', color: '#4B5563' }}>Invoice #: <strong>{invoiceCustomer.invoiceNo}</strong></div>
                      <div style={{ fontSize: '11px', color: '#4B5563' }}>Date: {invoiceCustomer.date}</div>
                    </div>
                  </div>

                  <div style={{ marginBottom: '24px' }}>
                    <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9CA3AF', fontWeight: 700, marginBottom: '4px' }}>
                      Billed & Shipped To
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>{invoiceCustomer.name}</div>
                    <div style={{ fontSize: '12px', color: '#4B5563' }}>{invoiceCustomer.phone}</div>
                    <div style={{ fontSize: '12px', color: '#4B5563', maxWidth: '360px' }}>{invoiceCustomer.address}</div>
                  </div>

                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px', marginBottom: '24px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #D1D5DB', textTransform: 'uppercase', fontSize: '10px', letterSpacing: '0.08em', color: '#6B7280' }}>
                        <th style={{ padding: '8px 0' }}>Item Description</th>
                        <th style={{ padding: '8px 0', textAlign: 'center' }}>Qty</th>
                        <th style={{ padding: '8px 0', textAlign: 'right' }}>Unit Price</th>
                        <th style={{ padding: '8px 0', textAlign: 'right' }}>Total</th>
                        <th style={{ padding: '8px 0', textAlign: 'center' }} className="print:hidden"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoiceItems.map((item, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #F3F4F6' }}>
                          <td style={{ padding: '10px 0', fontWeight: 500 }}>{item.name}</td>
                          <td style={{ padding: '10px 0', textAlign: 'center', color: '#4B5563' }}>{item.qty}</td>
                          <td style={{ padding: '10px 0', textAlign: 'right', color: '#4B5563' }}>₹{item.price}</td>
                          <td style={{ padding: '10px 0', textAlign: 'right', fontWeight: 600 }}>₹{item.qty * item.price}</td>
                          <td style={{ padding: '10px 0', textAlign: 'center' }} className="print:hidden">
                            <button
                              onClick={() => removeInvoiceItem(idx)}
                              style={{ background: 'transparent', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: '12px' }}
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #E5E7EB', paddingTop: '16px' }}>
                    <div style={{ width: '220px', fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563' }}>
                        <span>Subtotal:</span>
                        <span>₹{invoiceSubtotal}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563' }}>
                        <span>GST (18%):</span>
                        <span>₹{invoiceTax}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4B5563' }}>
                        <span>Shipping:</span>
                        <span style={{ color: '#059669', fontWeight: 600 }}>FREE</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #D1D5DB', paddingTop: '8px', fontSize: '14px', fontWeight: 700, color: '#111827' }}>
                        <span>Grand Total:</span>
                        <span>₹{invoiceGrandTotal}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: '36px', paddingTop: '16px', borderTop: '1px solid #F3F4F6', textAlign: 'center', fontSize: '11px', color: '#9CA3AF' }}>
                    Thank you for bringing Flaura into your home. Hand-poured with love & pure botanical soy wax.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 7: LUXURY HAMPER STUDIO CONTROLS ================= */}
          {activeTab === 'hampers' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <h2 className="admin-panel-title">Custom Gift Hamper Configuration</h2>
                  <p className="admin-panel-desc">
                    Control box packaging options, pricing, max candle slots, and bundle discount incentives.
                  </p>
                </div>
                <button
                  onClick={handleSaveHamperConfig}
                  disabled={savingHamperConfig}
                  className="admin-btn admin-btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <span>{savingHamperConfig ? 'Saving...' : '💾 Save Hamper Settings'}</span>
                </button>
              </div>

              {/* Global Rules Card */}
              <div className="admin-card-panel" style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '15px', color: '#C9A46A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>
                  ⚙️ Hamper Capacity & Discount Rules
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '6px' }}>
                      Max Selectable Items (Capacity)
                    </label>
                    <input
                      type="number"
                      min="2"
                      max="12"
                      value={hamperConfig.maxItems}
                      onChange={(e) => setHamperConfig({ ...hamperConfig, maxItems: Number(e.target.value) || 6 })}
                      className="admin-input"
                    />
                    <span style={{ fontSize: '11px', color: '#666', marginTop: '4px', display: 'block' }}>
                      Currently set to {hamperConfig.maxItems} slots on customer builder page.
                    </span>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '6px' }}>
                      Hamper Bundle Discount (%)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={hamperConfig.discountPercent}
                      onChange={(e) => setHamperConfig({ ...hamperConfig, discountPercent: Number(e.target.value) || 0 })}
                      className="admin-input"
                    />
                    <span style={{ fontSize: '11px', color: '#666', marginTop: '4px', display: 'block' }}>
                      Automatic price deduction applied when threshold is met.
                    </span>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '6px' }}>
                      Min Items Required for Discount
                    </label>
                    <input
                      type="number"
                      min="2"
                      max="8"
                      value={hamperConfig.discountMinItems}
                      onChange={(e) => setHamperConfig({ ...hamperConfig, discountMinItems: Number(e.target.value) || 4 })}
                      className="admin-input"
                    />
                    <span style={{ fontSize: '11px', color: '#666', marginTop: '4px', display: 'block' }}>
                      E.g. unlocks discount when {hamperConfig.discountMinItems}+ items are added.
                    </span>
                  </div>
                </div>
              </div>

              {/* Box Packaging Styles */}
              <div className="admin-card-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 style={{ fontSize: '15px', color: '#C9A46A', textTransform: 'uppercase', letterSpacing: '0.08em', margin: 0 }}>
                    🎁 Packaging Boxes & Keepsake Cases ({hamperConfig.boxes.length})
                  </h3>
                  <button
                    onClick={() => {
                      const newBox: BoxOption = {
                        id: `box-${Date.now()}`,
                        title: 'New Luxury Box',
                        subtitle: 'Velvet Lining • Satin Ribbon',
                        price: 550,
                        image: '/assets/reference_crops/ref_box_amber_hd.jpg',
                        inStock: true
                      };
                      setHamperConfig({ ...hamperConfig, boxes: [...hamperConfig.boxes, newBox] });
                    }}
                    className="admin-btn admin-btn-secondary"
                    style={{ fontSize: '12px', padding: '6px 12px' }}
                  >
                    + Add New Box Style
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                  {hamperConfig.boxes.map((box, idx) => (
                    <div
                      key={box.id}
                      style={{
                        background: '#120F0C',
                        border: '1px solid rgba(201,164,106,0.2)',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        padding: '16px'
                      }}
                    >
                      <div style={{ height: '140px', borderRadius: '6px', overflow: 'hidden', marginBottom: '12px', background: '#080705', position: 'relative' }}>
                        <img
                          src={box.image}
                          alt={box.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div style={{ position: 'absolute', top: '8px', right: '8px' }}>
                          <span
                            style={{
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '10px',
                              textTransform: 'uppercase',
                              fontWeight: 600,
                              background: box.inStock ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)',
                              color: box.inStock ? '#22C55E' : '#EF4444',
                              border: `1px solid ${box.inStock ? 'rgba(34,197,94,0.4)' : 'rgba(239,68,68,0.4)'}`
                            }}
                          >
                            {box.inStock ? 'In Stock' : 'Out of Stock'}
                          </span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div>
                          <label style={{ fontSize: '11px', color: '#888' }}>Box Title</label>
                          <input
                            type="text"
                            value={box.title}
                            onChange={(e) => {
                              const updated = [...hamperConfig.boxes];
                              updated[idx].title = e.target.value;
                              setHamperConfig({ ...hamperConfig, boxes: updated });
                            }}
                            className="admin-input"
                            style={{ padding: '6px 10px', fontSize: '13px' }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: '11px', color: '#888' }}>Subtitle / Inclusions</label>
                          <input
                            type="text"
                            value={box.subtitle}
                            onChange={(e) => {
                              const updated = [...hamperConfig.boxes];
                              updated[idx].subtitle = e.target.value;
                              setHamperConfig({ ...hamperConfig, boxes: updated });
                            }}
                            className="admin-input"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
                          />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                          <div>
                            <label style={{ fontSize: '11px', color: '#888' }}>Price (₹)</label>
                            <input
                              type="number"
                              value={box.price}
                              onChange={(e) => {
                                const updated = [...hamperConfig.boxes];
                                updated[idx].price = Number(e.target.value) || 0;
                                setHamperConfig({ ...hamperConfig, boxes: updated });
                              }}
                              className="admin-input"
                              style={{ padding: '6px 10px', fontSize: '13px' }}
                            />
                          </div>

                          <div>
                            <label style={{ fontSize: '11px', color: '#888' }}>Status</label>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = [...hamperConfig.boxes];
                                updated[idx].inStock = !updated[idx].inStock;
                                setHamperConfig({ ...hamperConfig, boxes: updated });
                              }}
                              className="admin-btn"
                              style={{
                                width: '100%',
                                padding: '6px 8px',
                                fontSize: '12px',
                                background: box.inStock ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                                color: box.inStock ? '#22C55E' : '#EF4444',
                                border: `1px solid ${box.inStock ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`
                              }}
                            >
                              {box.inStock ? '✓ In Stock' : '✕ Disabled'}
                            </button>
                          </div>
                        </div>

                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                            <label style={{ fontSize: '11px', color: '#888' }}>Image Path / URL</label>
                            <label
                              style={{
                                fontSize: '11px',
                                color: '#0A0908',
                                background: '#C9A46A',
                                padding: '4px 10px',
                                borderRadius: '4px',
                                fontWeight: 700,
                                cursor: uploadingImage ? 'wait' : 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px'
                              }}
                            >
                              <span>{uploadingImage ? '⏳ Uploading...' : '📸 Upload Box Photo'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                disabled={uploadingImage}
                                style={{ display: 'none' }}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    setUploadingImage(true);
                                    handlePhotoUploadWithCompression(file, 'homepage', (url) => {
                                      const updated = [...hamperConfig.boxes];
                                      updated[idx].image = url;
                                      setHamperConfig({ ...hamperConfig, boxes: updated });
                                    });
                                  }
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          </div>
                          <input
                            type="text"
                            value={box.image}
                            onChange={(e) => {
                              const updated = [...hamperConfig.boxes];
                              updated[idx].image = e.target.value;
                              setHamperConfig({ ...hamperConfig, boxes: updated });
                            }}
                            className="admin-input"
                            style={{ padding: '6px 10px', fontSize: '11px', fontFamily: 'monospace' }}
                          />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
                          <button
                            type="button"
                            onClick={() => {
                              if (hamperConfig.boxes.length <= 1) {
                                alert('At least one box option must remain active.');
                                return;
                              }
                              setHamperConfig({
                                ...hamperConfig,
                                boxes: hamperConfig.boxes.filter((_, bIdx) => bIdx !== idx)
                              });
                            }}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: '#EF4444',
                              fontSize: '11px',
                              cursor: 'pointer',
                              padding: '4px 8px'
                            }}
                          >
                            🗑 Remove Box
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ================= MODAL: ADD / EDIT CANDLE (WITH WEBP AUTO COMPRESSION) ================= */}
      {editingProduct && (
        <div className="admin-modal-backdrop">
          <div className="admin-card-panel admin-modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(201,164,106,0.15)', paddingBottom: '12px', marginBottom: '20px' }}>
              <h3 className="admin-panel-title">
                {editingProduct.id ? 'Edit Candle Creation' : 'Add New Botanical Creation'}
              </h3>
              <button
                onClick={() => setEditingProduct(null)}
                style={{ background: 'transparent', border: 'none', color: '#C9A46A', fontSize: '18px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct}>
              {/* DIRECT PHOTO UPLOAD DROPZONE WITH AUTO WEBP COMPRESSION */}
              <div className="admin-input-group">
                <label className="admin-label">Product Visual (Auto WebP Compression)</label>
                <input
                  type="file"
                  accept="image/*"
                  ref={productImageInputRef}
                  style={{ display: 'none' }}
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setUploadingImage(true);
                      handlePhotoUploadWithCompression(file, 'products', url => {
                        setEditingProduct({ ...editingProduct, primary_rel: url });
                      });
                    }
                  }}
                />

                <div
                  className="admin-upload-zone"
                  onClick={() => productImageInputRef.current?.click()}
                >
                  {editingProduct.primary_rel ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', justifyContent: 'center' }}>
                      <img
                        src={getProductImgSrc(editingProduct.primary_rel)}
                        alt="Preview"
                        style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #C9A46A' }}
                      />
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: '12px', color: '#34D399', fontWeight: 600 }}>✓ WebP Photo Ready</div>
                        {compressionStatus && (
                          <div style={{ fontSize: '10px', color: '#C9A46A', marginTop: '2px' }}>
                            {compressionStatus}
                          </div>
                        )}
                        <div style={{ fontSize: '11px', color: '#A89886', marginTop: '2px' }}>Click to replace photo</div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontSize: '24px', marginBottom: '4px' }}>📷</div>
                      <div style={{ fontSize: '12px', color: '#F5EBDD', fontWeight: 600 }}>
                        {uploadingImage ? compressionStatus || 'Processing image...' : 'Click to Upload Candle Photo'}
                      </div>
                      <div style={{ fontSize: '10px', color: '#C9A46A', marginTop: '2px' }}>
                        ⚡ Automatically compresses 5MB photos into ~180KB WebP on upload
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="admin-input-group">
                <label className="admin-label">Candle Title / Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vanilla Blossom Urli Candle"
                  value={editingProduct.name || ''}
                  onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="admin-input-group">
                  <label className="admin-label">Selling Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={editingProduct.price || ''}
                    onChange={e => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="admin-input"
                  />
                </div>
                <div className="admin-input-group">
                  <label className="admin-label">Original Price (₹)</label>
                  <input
                    type="number"
                    value={editingProduct.original_price || ''}
                    onChange={e => setEditingProduct({ ...editingProduct, original_price: Number(e.target.value) })}
                    className="admin-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="admin-input-group">
                  <label className="admin-label">Category</label>
                  <select
                    value={editingProduct.category || 'Jar Candles'}
                    onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="admin-select"
                  >
                    <option value="Gift Hampers">Gift Hampers</option>
                    <option value="Jar Candles">Jar Candles</option>
                    <option value="Ceramic Candles">Ceramic Candles</option>
                    <option value="Wax Sculptures">Wax Sculptures</option>
                    <option value="Bouquets">Bouquets</option>
                    <option value="Cake Candles">Cake Candles</option>
                    <option value="Urli Candles">Urli Candles</option>
                    <option value="Tea Lights">Tea Lights</option>
                    <option value="Wax Sachets">Wax Sachets</option>
                    <option value="Pillar Candles">Pillar Candles</option>
                  </select>
                </div>
                <div className="admin-input-group">
                  <label className="admin-label">Discount / Badge Tag</label>
                  <input
                    type="text"
                    placeholder="e.g. Save 25% or Best Seller"
                    value={editingProduct.discount_tag || ''}
                    onChange={e => setEditingProduct({ ...editingProduct, discount_tag: e.target.value })}
                    className="admin-input"
                  />
                </div>
              </div>

              <div className="admin-input-group">
                <label className="admin-label">
                  Dimensions (for 3D Hamper Auto-Packing)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Width: 7cm Height: 7cm or 17.5cm (L) x 9cm (W) x 5cm (H)"
                  value={editingProduct.dimensions || ''}
                  onChange={e => setEditingProduct({ ...editingProduct, dimensions: e.target.value })}
                  className="admin-input"
                />
                <div style={{ fontSize: '10px', color: 'rgba(245,235,221,0.45)', marginTop: '4px' }}>
                  ✨ New products automatically get soft-masked 3D hamper placement &amp; tray-aware spacing.
                </div>
              </div>

              <div className="admin-input-group">
                <label className="admin-label">Product Description</label>
                <textarea
                  rows={2}
                  placeholder="Describe fragrance architecture, soy wax notes..."
                  value={editingProduct.description || ''}
                  onChange={e => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="admin-textarea"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="admin-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD / EDIT REEL (INSTAGRAM LINK OR DIRECT VIDEO) ================= */}
      {editingReel && (
        <div className="admin-modal-backdrop">
          <div className="admin-card-panel admin-modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(201,164,106,0.15)', paddingBottom: '12px', marginBottom: '20px' }}>
              <h3 className="admin-panel-title">
                {editingReel.id ? 'Edit Studio Reel' : 'Add New Studio Reel'}
              </h3>
              <button
                onClick={() => setEditingReel(null)}
                style={{ background: 'transparent', border: 'none', color: '#C9A46A', fontSize: '18px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveReel}>
              {/* INSTAGRAM REEL LINK INPUT (RECOMMENDED - 0 MB STORAGE) */}
              <div className="admin-input-group">
                <label className="admin-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Instagram Reel URL (Recommended)</span>
                  <span style={{ color: '#34D399', fontSize: '9px' }}>⚡ 0 MB Storage Used</span>
                </label>
                <input
                  type="url"
                  placeholder="https://www.instagram.com/reel/C-xyz123/"
                  value={editingReel.instagramUrl || ''}
                  onChange={e => setEditingReel({ ...editingReel, instagramUrl: e.target.value })}
                  className="admin-input"
                />
                <div style={{ fontSize: '10px', color: 'rgba(245,235,221,0.4)', marginTop: '4px' }}>
                  Paste any public Instagram reel URL. It will play directly inside the homepage card.
                </div>
              </div>

              <div style={{ textAlign: 'center', margin: '14px 0', fontSize: '11px', color: '#A89886' }}>
                &mdash; OR UPLOAD DIRECT VIDEO FILE &mdash;
              </div>

              {/* DIRECT VIDEO UPLOAD OPTION */}
              <div className="admin-input-group">
                <label className="admin-label">Direct Video File (MP4, MOV &bull; Max 4.5 MB)</label>
                <input
                  type="file"
                  accept="video/*"
                  ref={reelVideoInputRef}
                  style={{ display: 'none' }}
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 4.5 * 1024 * 1024) {
                        const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
                        alert(`⚠️ Video size (${sizeMB} MB) 4.5 MB se badi hai! Kripya 4.5 MB se chhoti MP4 video upload karein ya Instagram Reel link paste karein.`);
                        e.target.value = '';
                        return;
                      }
                      setUploadingReelMedia(true);
                      handleVideoUpload(file, url => {
                        setEditingReel({ ...editingReel, videoUrl: url });
                      });
                    }
                  }}
                />

                <div
                  className="admin-upload-zone"
                  onClick={() => reelVideoInputRef.current?.click()}
                  style={{ padding: '12px' }}
                >
                  {editingReel.videoUrl ? (
                    <div>
                      <div style={{ fontSize: '12px', color: '#34D399', fontWeight: 600 }}>✓ Video File Ready</div>
                      <div style={{ fontSize: '11px', color: '#C9A46A', marginTop: '2px' }}>Click to replace file</div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ fontSize: '11px', color: '#F5EBDD', fontWeight: 600 }}>
                        {uploadingReelMedia ? 'Uploading video...' : '🎬 Click to Upload MP4 Video (Optional)'}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* COVER / THUMBNAIL (AUTO WEBP COMPRESS) */}
              <div className="admin-input-group">
                <label className="admin-label">Cover Poster / Thumbnail (Photo)</label>
                <input
                  type="file"
                  accept="image/*"
                  ref={reelThumbInputRef}
                  style={{ display: 'none' }}
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handlePhotoUploadWithCompression(file, 'reels', url => {
                        setEditingReel({ ...editingReel, thumbnailUrl: url });
                      });
                    }
                  }}
                />

                <div
                  className="admin-upload-zone"
                  onClick={() => reelThumbInputRef.current?.click()}
                  style={{ padding: '12px' }}
                >
                  {editingReel.thumbnailUrl ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'center' }}>
                      <img
                        src={editingReel.thumbnailUrl}
                        alt="Thumbnail"
                        style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '4px' }}
                      />
                      <span style={{ fontSize: '11px', color: '#34D399', fontWeight: 600 }}>✓ Cover Selected (Click to change)</span>
                    </div>
                  ) : (
                    <div style={{ fontSize: '11px', color: '#C9A46A' }}>
                      📷 Click to Upload Cover Image (Auto-Compress to WebP)
                    </div>
                  )}
                </div>
              </div>

              <div className="admin-input-group">
                <label className="admin-label">Reel Title / Heading *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hand-Throwing Heirloom Stoneware"
                  value={editingReel.title || ''}
                  onChange={e => setEditingReel({ ...editingReel, title: e.target.value })}
                  className="admin-input"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="admin-input-group">
                  <label className="admin-label">Reel Category / Tag</label>
                  <input
                    type="text"
                    placeholder="e.g. Studio Process or Artisan Floral"
                    value={editingReel.category || ''}
                    onChange={e => setEditingReel({ ...editingReel, category: e.target.value })}
                    className="admin-input"
                  />
                </div>
                <div className="admin-input-group">
                  <label className="admin-label">Estimated Views</label>
                  <input
                    type="text"
                    placeholder="e.g. 15.4K"
                    value={editingReel.views || ''}
                    onChange={e => setEditingReel({ ...editingReel, views: e.target.value })}
                    className="admin-input"
                  />
                </div>
              </div>

              <div className="admin-input-group">
                <label className="admin-label">Reel Caption</label>
                <textarea
                  rows={2}
                  placeholder="Short note about the studio pouring ritual..."
                  value={editingReel.caption || ''}
                  onChange={e => setEditingReel({ ...editingReel, caption: e.target.value })}
                  className="admin-textarea"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                <button
                  type="button"
                  onClick={() => setEditingReel(null)}
                  className="admin-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  Publish Reel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
