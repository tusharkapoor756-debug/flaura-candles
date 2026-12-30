import { getSiteConfig, SiteConfig } from './data';
import { supabaseAdmin } from './supabase';

export async function getServerSiteConfig(): Promise<SiteConfig> {
  const localFallback = getSiteConfig();
  try {
    const { data: rows, error } = await supabaseAdmin
      .from('site_config')
      .select('*')
      .in('id', ['current', 'settings_extra']);

    if (!error && rows && rows.length > 0) {
      const data = rows.find((r) => r.id === 'current');
      const extraRow = rows.find((r) => r.id === 'settings_extra');
      const extra =
        extraRow?.announcements && typeof extraRow.announcements === 'object' && !Array.isArray(extraRow.announcements)
          ? extraRow.announcements
          : Array.isArray(extraRow?.announcements) && extraRow.announcements[0] && typeof extraRow.announcements[0] === 'object'
            ? extraRow.announcements[0]
            : {};

      if (data) {
        return {
          ...localFallback,
          announcement: data.announcement ?? localFallback.announcement,
          heroTagline: data.hero_tagline ?? localFallback.heroTagline,
          heroSubtitle: data.hero_subtitle ?? localFallback.heroSubtitle,
          phone: data.phone ?? localFallback.phone,
          email: data.email ?? localFallback.email,
          instagram: data.instagram ?? localFallback.instagram,
          whatsapp: data.whatsapp ?? localFallback.whatsapp,
          singleGiftPackagingFee: Number(extra.singleGiftPackagingFee ?? localFallback.singleGiftPackagingFee ?? 49),
          comboBoxExtraFee: Number(extra.comboBoxExtraFee ?? localFallback.comboBoxExtraFee ?? 149),
          razorpayEnabled: Boolean(extra.razorpayEnabled ?? localFallback.razorpayEnabled ?? false),
          razorpayKeyId: String(extra.razorpayKeyId ?? localFallback.razorpayKeyId ?? ''),
          shiprocketEmail: String(extra.shiprocketEmail ?? localFallback.shiprocketEmail ?? ''),
          shiprocketPickupLocation: String(extra.shiprocketPickupLocation ?? localFallback.shiprocketPickupLocation ?? 'Primary'),
          shiprocketAutoPush: Boolean(extra.shiprocketAutoPush ?? localFallback.shiprocketAutoPush ?? false),
        };
      }
    }
  } catch (err) {
    console.warn('getServerSiteConfig fallback:', err);
  }
  return localFallback;
}
