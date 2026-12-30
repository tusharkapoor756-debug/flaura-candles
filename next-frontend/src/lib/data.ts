import fs from 'fs';
import path from 'path';

export interface Product {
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
  personalization?: string;
  primary_rel: string;
  has_primary?: boolean;
  gallery_rels?: string[];
  in_stock?: boolean;
}

export interface OrderItem {
  id: string;
  productId?: string;
  sku?: string;
  name: string;
  slug?: string;
  price: number;
  quantity: number;
  packagingType?: string;
  packagingChoice?: 'standard' | 'upgraded';
  packagingFee?: number;
  hamperBoxId?: string;
  hamperItemIds?: string[];
}

export interface CustomerOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  city?: string;
  pincode?: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: 'Pending' | 'Confirmed' | 'Crafting' | 'In Transit' | 'Delivered' | 'Cancelled';
  paymentMethod: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  paymentStatus?: string;
  shiprocketOrderId?: string;
  shiprocketShipmentId?: string;
  awbCode?: string;
  courierName?: string;
  createdAt: string;
}

export interface SiteConfig {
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

export interface ReelItem {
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

const productsPath = path.join(process.cwd(), 'public', 'products.json');
const configPath = path.join(process.cwd(), 'public', 'site_config.json');
const reelsPath = path.join(process.cwd(), 'public', 'reels.json');
const ordersDir = path.join(process.cwd(), '.data');
const ordersPath = path.join(ordersDir, 'orders.json');

export function getOrders(): CustomerOrder[] {
  try {
    if (fs.existsSync(ordersPath)) {
      const data = fs.readFileSync(ordersPath, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading orders:', err);
  }
  return [];
}

export function saveOrders(orders: CustomerOrder[]): boolean {
  if (process.env.VERCEL) {
    return false;
  }
  try {
    if (!fs.existsSync(ordersDir)) {
      fs.mkdirSync(ordersDir, { recursive: true });
    }
    fs.writeFileSync(ordersPath, JSON.stringify(orders, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing orders:', err);
    return false;
  }
}

export function getProducts(): Product[] {
  try {
    if (fs.existsSync(productsPath)) {
      const data = fs.readFileSync(productsPath, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading products:', err);
  }
  return [];
}

export function saveProducts(products: Product[]): boolean {
  try {
    fs.writeFileSync(productsPath, JSON.stringify(products, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing products:', err);
    return false;
  }
}

export function getSiteConfig(): SiteConfig {
  try {
    if (fs.existsSync(configPath)) {
      const data = fs.readFileSync(configPath, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading site config:', err);
  }
  return {
    announcement: "+ FREE SHIPPING ON ORDERS ABOVE ₹999",
    heroTagline: "A little luxury in every glow.",
    heroSubtitle: "Handcrafted scented candles to bring warmth, luxury and fragrance to your space.",
    phone: "+91 99992 17589",
    email: "flaurascentedcandles@gmail.com",
    instagram: "@flaura_co",
    whatsapp: "919999217589"
  };
}

export function saveSiteConfig(config: SiteConfig): boolean {
  try {
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing site config:', err);
    return false;
  }
}

export function getReels(): ReelItem[] {
  try {
    if (fs.existsSync(reelsPath)) {
      const data = fs.readFileSync(reelsPath, 'utf8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading reels:', err);
  }
  return [];
}

export function saveReels(reels: ReelItem[]): boolean {
  try {
    fs.writeFileSync(reelsPath, JSON.stringify(reels, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing reels:', err);
    return false;
  }
}
