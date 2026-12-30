import { cachedFetch, invalidateCache } from './cache';
import { getSiteConfig, SiteConfig } from './data';
import { supabaseAdmin } from './supabase';

export const SITE_CONFIG_CACHE_KEY = 'server_site_config';

export function invalidateServerSiteConfigCache() {
  invalidateCache(SITE_CONFIG_CACHE_KEY);
}

export async function getServerSiteConfig(): Promise<SiteConfig> {
  return cachedFetch<SiteConfig>(SITE_CONFIG_CACHE_KEY, 30_000, async () => {
    const localFallback = getSiteConfig();
    try {
      const { data: rows, error } = await supabaseAdmin
        .from('site_config')
        .select('*')
        .in('id', ['current', 'coupons', 'fragrances', 'settings_extra']);

      if (!error && rows && rows.length > 0) {
        const data = rows.find((r) => r.id === 'current');
        const couponsRow = rows.find((r) => r.id === 'coupons');
        const fragrancesRow = rows.find((r) => r.id === 'fragrances');
        const extraRow = rows.find((r) => r.id === 'settings_extra');
        const extra =
          extraRow?.announcements &&
          typeof extraRow.announcements === 'object' &&
          !Array.isArray(extraRow.announcements)
            ? extraRow.announcements
            : Array.isArray(extraRow?.announcements) &&
                extraRow.announcements[0] &&
                typeof extraRow.announcements[0] === 'object'
              ? extraRow.announcements[0]
              : {};

        if (data) {
          const coupons = Array.isArray(data.coupons)
            ? data.coupons
            : Array.isArray(couponsRow?.announcements)
              ? couponsRow.announcements
              : localFallback.coupons || [];
          const fragrances = Array.isArray(data.fragrances)
            ? data.fragrances
            : Array.isArray(fragrancesRow?.announcements)
              ? fragrancesRow.announcements
              : localFallback.fragrances || [];

          return {
            ...localFallback,
            announcement: data.announcement ?? localFallback.announcement,
            announcements: Array.isArray(data.announcements)
              ? data.announcements
              : localFallback.announcements,
            announcementMode: data.announcement_mode ?? localFallback.announcementMode,
            heroTagline: data.hero_tagline ?? localFallback.heroTagline,
            heroSubtitle: data.hero_subtitle ?? localFallback.heroSubtitle,
            heroImage: data.hero_image ?? localFallback.heroImage,
            storyImage: data.story_image ?? localFallback.storyImage,
            giftingImage: data.gifting_image ?? localFallback.giftingImage,
            colFloralImage: data.col_floral_image ?? localFallback.colFloralImage,
            colJarImage: data.col_jar_image ?? localFallback.colJarImage,
            colSculptImage: data.col_sculpt_image ?? localFallback.colSculptImage,
            colHamperImage: data.col_hamper_image ?? localFallback.colHamperImage,
            phone: data.phone ?? localFallback.phone,
            email: data.email ?? localFallback.email,
            instagram: data.instagram ?? localFallback.instagram,
            instagramUrl: data.instagram_url ?? localFallback.instagramUrl,
            pinterestUrl: data.pinterest_url ?? localFallback.pinterestUrl,
            youtubeUrl: data.youtube_url ?? localFallback.youtubeUrl,
            whatsapp: data.whatsapp ?? localFallback.whatsapp,
            singleGiftPackagingFee: Number(
              extra.singleGiftPackagingFee ?? localFallback.singleGiftPackagingFee ?? 49
            ),
            comboBoxExtraFee: Number(
              extra.comboBoxExtraFee ?? localFallback.comboBoxExtraFee ?? 149
            ),
            razorpayEnabled: Boolean(
              extra.razorpayEnabled ?? localFallback.razorpayEnabled ?? false
            ),
            razorpayKeyId: String(extra.razorpayKeyId ?? localFallback.razorpayKeyId ?? ''),
            shiprocketEmail: String(
              extra.shiprocketEmail ?? localFallback.shiprocketEmail ?? ''
            ),
            shiprocketPickupLocation: String(
              extra.shiprocketPickupLocation ?? localFallback.shiprocketPickupLocation ?? 'Primary'
            ),
            shiprocketAutoPush: Boolean(
              extra.shiprocketAutoPush ?? localFallback.shiprocketAutoPush ?? false
            ),
            fragrances,
            coupons,
          };
        }
      }
    } catch (err) {
      console.warn('getServerSiteConfig fallback:', err);
    }
    return localFallback;
  });
}
