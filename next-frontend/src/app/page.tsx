import fs from 'fs';
import path from 'path';
import { getServerSiteConfig } from '@/lib/configServer';
import DynamicAnnouncementBar from '@/components/DynamicAnnouncementBar';
import StudioReelsSection from '@/components/StudioReelsSection';

export const revalidate = 60;

let cachedRawHomeHtml: string | null = null;
function getRawHomeHtml(): string {
  if (cachedRawHomeHtml !== null) return cachedRawHomeHtml;
  const filePath = path.join(process.cwd(), 'src', 'app', 'flaura-raw-home.html');
  cachedRawHomeHtml = fs.readFileSync(filePath, 'utf-8');
  return cachedRawHomeHtml;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeUrl(raw: string | undefined, fallback: string): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return escapeHtml(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return escapeHtml(trimmed);
    }
  } catch {
    // invalid URL
  }
  return fallback;
}

export default async function HomePage() {
  let htmlContent = getRawHomeHtml();

  // Inject dynamic CMS images and texts from site_config (HTML-escaped)
  try {
    const config = await getServerSiteConfig();

    if (config.heroTagline) {
      const safeTagline = escapeHtml(config.heroTagline);
      htmlContent = htmlContent.replace(
        /A little luxury in every glow\./g,
        () => safeTagline
      );
    }
    if (config.heroSubtitle) {
      const safeSubtitle = escapeHtml(config.heroSubtitle);
      htmlContent = htmlContent.replace(
        /Handcrafted scented candles to bring warmth, luxury and fragrance to your space\./g,
        () => safeSubtitle
      );
    }
    if (config.heroImage) {
      const safeHeroImg = sanitizeUrl(
        config.heroImage,
        '/assets/reference_crops/hero_candle_full_scene.webp'
      );
      htmlContent = htmlContent.replace(
        '/assets/reference_crops/hero_candle_full_scene.webp',
        () => safeHeroImg
      );
    }
    if (config.storyImage) {
      const safeStoryImg = sanitizeUrl(
        config.storyImage,
        '/assets/reference_crops/story_candle_hd.webp'
      );
      htmlContent = htmlContent.replace(
        '/assets/reference_crops/story_candle_hd.webp',
        () => safeStoryImg
      );
    }
    if (config.giftingImage) {
      const safeGiftingImg = sanitizeUrl(
        config.giftingImage,
        '/assets/reference_crops/gifting_boxes_hd.webp'
      );
      htmlContent = htmlContent.replace(
        '/assets/reference_crops/gifting_boxes_hd.webp',
        () => safeGiftingImg
      );
    }
    if (config.colFloralImage) {
      const safeFloralImg = sanitizeUrl(
        config.colFloralImage,
        '/assets/reference_crops/ref_col_floral_hd.webp'
      );
      htmlContent = htmlContent.replace(
        '/assets/reference_crops/ref_col_floral_hd.webp',
        () => safeFloralImg
      );
    }
    if (config.colJarImage) {
      const safeJarImg = sanitizeUrl(
        config.colJarImage,
        '/assets/reference_crops/ref_col_jar_hd.webp'
      );
      htmlContent = htmlContent.replace(
        '/assets/reference_crops/ref_col_jar_hd.webp',
        () => safeJarImg
      );
    }
    if (config.colSculptImage) {
      const safeSculptImg = sanitizeUrl(
        config.colSculptImage,
        '/assets/reference_crops/ref_col_sculpt_hd.webp'
      );
      htmlContent = htmlContent.replace(
        '/assets/reference_crops/ref_col_sculpt_hd.webp',
        () => safeSculptImg
      );
    }
    if (config.colHamperImage) {
      const safeHamperImg = sanitizeUrl(
        config.colHamperImage,
        '/assets/reference_crops/ref_col_hamper_hd.webp'
      );
      htmlContent = htmlContent.replace(
        '/assets/reference_crops/ref_col_hamper_hd.webp',
        () => safeHamperImg
      );
    }

    // Dynamic Social Profile Links
    const rawInstaLink =
      config.instagramUrl ||
      (config.instagram
        ? `https://instagram.com/${config.instagram.replace('@', '').replace(/[^A-Za-z0-9_.]/g, '')}`
        : 'https://instagram.com/flaura_co');
    const safeInstaLink = sanitizeUrl(rawInstaLink, 'https://instagram.com/flaura_co');
    htmlContent = htmlContent.replace(
      'id="footer-social-instagram"',
      () => `id="footer-social-instagram" href="${safeInstaLink}"`
    );

    if (config.pinterestUrl && config.pinterestUrl.trim()) {
      const safePinterest = sanitizeUrl(config.pinterestUrl, '');
      if (safePinterest) {
        htmlContent = htmlContent.replace(
          'id="footer-social-pinterest" style="display: none;"',
          () => `id="footer-social-pinterest" href="${safePinterest}"`
        );
      }
    }
    if (config.youtubeUrl && config.youtubeUrl.trim()) {
      const safeYoutube = sanitizeUrl(config.youtubeUrl, '');
      if (safeYoutube) {
        htmlContent = htmlContent.replace(
          'id="footer-social-youtube" style="display: none;"',
          () => `id="footer-social-youtube" href="${safeYoutube}"`
        );
      }
    }
    if (config.whatsapp) {
      const safeWa = config.whatsapp.replace(/\D/g, '');
      if (safeWa) {
        htmlContent = htmlContent.replace(
          'https://wa.me/919999217589',
          () => `https://wa.me/${safeWa}`
        );
      }
    }

    // Remove the static announcement bar container from raw html so DynamicAnnouncementBar takes over seamlessly
    htmlContent = htmlContent.replace(
      /<div class="announcement-bar-exact">[\s\S]*?<\/div>\s*<\/div>/,
      ''
    );
  } catch (err) {
    console.error('Error hydrating home page from config:', err);
  }

  const reelsSplitRegex = /<section class="reels-dark-section" id="reels">[\s\S]*?<\/section>/;
  const parts = htmlContent.split(reelsSplitRegex);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'What wax are FLAURA scented candles made of?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'All FLAURA candles are hand-poured in Delhi, India using 100% pure botanical soy wax, lead-free cotton wicks, and IFRA-certified phthalate-free fragrance oils.',
                },
              },
              {
                '@type': 'Question',
                name: 'Do you offer custom gift hampers and gift packaging?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes! You can add gift packaging to any single candle, choose between a Hamper Bag or Signature Navy Keepsake Box for Gift Hamper combos, or build a bespoke hamper on our Custom Hamper Studio.',
                },
              },
              {
                '@type': 'Question',
                name: 'What is FLAURA’s shipping and refund policy?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'We offer complimentary Pan-India shipping on orders above ₹999 (₹99 flat below ₹999). Because every candle is handcrafted and poured to order, all sales are 100% non-refundable with no replacements or cancellations.',
                },
              },
            ],
          }).replace(/</g, '\\u003c'),
        }}
      />
      <DynamicAnnouncementBar />
      {parts.length === 2 ? (
        <div id="flaura-production-storefront">
          <div dangerouslySetInnerHTML={{ __html: parts[0] }} />
          <StudioReelsSection />
          <div dangerouslySetInnerHTML={{ __html: parts[1] }} />
        </div>
      ) : (
        <div
          id="flaura-production-storefront"
          dangerouslySetInnerHTML={{ __html: htmlContent }}
        />
      )}
    </>
  );
}
