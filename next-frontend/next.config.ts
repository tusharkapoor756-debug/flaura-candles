import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Compress assets using gzip/brotli
  compress: true,
  
  // Powerfully cache static assets for low bandwidth
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
  },

  // HTTP Cache Headers for instant repeat visits
  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|png|webp|avif|woff2)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
