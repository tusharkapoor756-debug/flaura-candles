import type { MetadataRoute } from 'next';
import { getProducts } from '@/lib/data';

const BASE_URL = 'https://flaura-candles.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    '',
    '/shop',
    '/custom-hamper',
    '/about',
    '/journal',
    '/contact',
    '/privacy-policy',
    '/cookie-policy',
    '/refund-policy',
    '/shipping-policy',
    '/terms',
    '/copyright',
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/shop' ? ('daily' as const) : ('monthly' as const),
    priority: route === '' ? 1 : route === '/shop' || route === '/custom-hamper' ? 0.9 : 0.7,
  }));

  const products = getProducts();
  const productRoutes = products.map((product) => ({
    url: `${BASE_URL}/product/${product.slug || product.id}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes];
}
