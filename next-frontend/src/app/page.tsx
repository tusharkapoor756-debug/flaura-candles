import fs from 'fs';
import path from 'path';
import { getSiteConfig } from '@/lib/data';
import DynamicAnnouncementBar from '@/components/DynamicAnnouncementBar';
import StudioReelsSection from '@/components/StudioReelsSection';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const filePath = path.join(process.cwd(), 'src', 'app', 'flaura-raw-home.html');
  let htmlContent = fs.readFileSync(filePath, 'utf-8');

  // Inject dynamic CMS images and texts from site_config.json
  try {
    const config = getSiteConfig();

    if (config.heroTagline) {
      htmlContent = htmlContent.replace(
        /A little luxury in every glow\./g,
        config.heroTagline
      );
    }
    if (config.heroSubtitle) {
      htmlContent = htmlContent.replace(
        /Handcrafted scented candles to bring warmth, luxury and fragrance to your space\./g,
        config.heroSubtitle
      );
    }
    if (config.heroImage) {
      htmlContent = htmlContent.replace(
        '/assets/reference_crops/hero_candle_full_scene.webp',
        config.heroImage
      );
    }
    if (config.storyImage) {
      htmlContent = htmlContent.replace(
        '/assets/reference_crops/story_candle_hd.webp',
        config.storyImage
      );
    }
    if (config.giftingImage) {
      htmlContent = htmlContent.replace(
        '/assets/reference_crops/gifting_boxes_hd.webp',
        config.giftingImage
      );
    }
    if (config.colFloralImage) {
      htmlContent = htmlContent.replace(
        '/assets/reference_crops/ref_col_floral_hd.webp',
        config.colFloralImage
      );
    }
    if (config.colJarImage) {
      htmlContent = htmlContent.replace(
        '/assets/reference_crops/ref_col_jar_hd.webp',
        config.colJarImage
      );
    }
    if (config.colSculptImage) {
      htmlContent = htmlContent.replace(
        '/assets/reference_crops/ref_col_sculpt_hd.webp',
        config.colSculptImage
      );
    }
    if (config.colHamperImage) {
      htmlContent = htmlContent.replace(
        '/assets/reference_crops/ref_col_hamper_hd.webp',
        config.colHamperImage
      );
    }

    // Dynamic Social Profile Links
    const instaLink = config.instagramUrl || (config.instagram ? `https://instagram.com/${config.instagram.replace('@', '')}` : 'https://instagram.com/flaura_co');
    htmlContent = htmlContent.replace('id="footer-social-instagram"', `id="footer-social-instagram" href="${instaLink}"`);

    if (config.pinterestUrl && config.pinterestUrl.trim()) {
      htmlContent = htmlContent.replace(
        'id="footer-social-pinterest" style="display: none;"',
        `id="footer-social-pinterest" href="${config.pinterestUrl}"`
      );
    }
    if (config.youtubeUrl && config.youtubeUrl.trim()) {
      htmlContent = htmlContent.replace(
        'id="footer-social-youtube" style="display: none;"',
        `id="footer-social-youtube" href="${config.youtubeUrl}"`
      );
    }
    if (config.whatsapp) {
      htmlContent = htmlContent.replace(
        'https://wa.me/919999217589',
        `https://wa.me/${config.whatsapp.replace(/\D/g, '')}`
      );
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
          }),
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
