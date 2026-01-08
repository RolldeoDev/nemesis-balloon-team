// ========================================
// Salt Lake Soaring - Site Settings Service
// ========================================

import { prisma, isDbAvailable } from '@/lib/db';
import { COMPANY, SOCIAL, BOOKING, TRUST_STATS, IMAGES, LOCATIONS } from '@/lib/constants';
import { createCachedFn, CACHE_TAGS, CACHE_DURATIONS } from '@/lib/cache';
import { getImageUrl } from '@/lib/image-url';

// ========================================
// Types
// ========================================

export type CompanySettings = {
  name: string;
  taglineTop: string;
  taglineBottom: string;
  phone: string;
  email: string;
  city: string;
  state: string;
};

export type SocialSettings = {
  facebook: string;
  instagram: string;
  youtube: string;
  tripadvisor: string;
  tiktok: string;
};

export type BookingSettings = {
  url: string;
  ctaText: string;
};

export type TrustStat = {
  value: string;
  label: string;
};

export type TrustStats = {
  stat1: TrustStat;
  stat2: TrustStat;
  stat3: TrustStat;
  stat4: TrustStat;
};

export type ContactSettings = {
  phoneFormatted: string;
  phoneLink: string;
  emailLink: string;
};

export type Location = {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

// ========================================
// Setting Keys
// ========================================

export const SETTING_KEYS = {
  // Company
  COMPANY_NAME: 'company_name',
  COMPANY_TAGLINE_TOP: 'company_tagline_top',
  COMPANY_TAGLINE_BOTTOM: 'company_tagline_bottom',
  COMPANY_PHONE: 'company_phone',
  COMPANY_EMAIL: 'company_email',
  COMPANY_CITY: 'company_city',
  COMPANY_STATE: 'company_state',

  // Social
  SOCIAL_FACEBOOK: 'social_facebook',
  SOCIAL_INSTAGRAM: 'social_instagram',
  SOCIAL_YOUTUBE: 'social_youtube',
  SOCIAL_TRIPADVISOR: 'social_tripadvisor',
  SOCIAL_TIKTOK: 'social_tiktok',

  // Booking
  BOOKING_URL: 'booking_url',
  BOOKING_CTA_TEXT: 'booking_cta_text',

  // Images
  HERO_IMAGE_ID: 'hero_image_id',
  ABOUT_HERO_IMAGE_ID: 'about_hero_image_id',

  // Trust Stats
  TRUST_STAT_1_VALUE: 'trust_stat_1_value',
  TRUST_STAT_1_LABEL: 'trust_stat_1_label',
  TRUST_STAT_2_VALUE: 'trust_stat_2_value',
  TRUST_STAT_2_LABEL: 'trust_stat_2_label',
  TRUST_STAT_3_VALUE: 'trust_stat_3_value',
  TRUST_STAT_3_LABEL: 'trust_stat_3_label',
  TRUST_STAT_4_VALUE: 'trust_stat_4_value',
  TRUST_STAT_4_LABEL: 'trust_stat_4_label',

  // Contact
  CONTACT_PHONE_FORMATTED: 'contact_phone_formatted',
  CONTACT_PHONE_LINK: 'contact_phone_link',
  CONTACT_EMAIL_LINK: 'contact_email_link',
} as const;

// ========================================
// Core Operations
// ========================================

/**
 * Get a single setting value by key
 * Returns null if the setting doesn't exist
 */
export async function getSetting(key: string): Promise<string | null> {
  const setting = await prisma.siteSettings.findUnique({
    where: { key },
  });
  return setting?.value ?? null;
}

/**
 * Get multiple settings as a key-value object
 * Only includes keys that exist in the database
 */
export async function getSettings(keys: string[]): Promise<Record<string, string>> {
  const settings = await prisma.siteSettings.findMany({
    where: { key: { in: keys } },
  });

  return settings.reduce(
    (acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    },
    {} as Record<string, string>
  );
}

/**
 * Get all settings as a key-value object
 */
export async function getAllSettings(): Promise<Record<string, string>> {
  const settings = await prisma.siteSettings.findMany();

  return settings.reduce(
    (acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    },
    {} as Record<string, string>
  );
}

/**
 * Create or update a single setting
 */
export async function setSetting(key: string, value: string): Promise<void> {
  await prisma.siteSettings.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

/**
 * Batch create or update multiple settings
 * Empty strings will delete the setting (restoring to default)
 */
export async function setSettings(settings: Record<string, string>): Promise<void> {
  const entries = Object.entries(settings);

  // Separate entries into upserts (non-empty) and deletes (empty)
  const upserts = entries.filter(([, value]) => value !== '');
  const deletes = entries.filter(([, value]) => value === '').map(([key]) => key);

  await prisma.$transaction([
    // Upsert non-empty values
    ...upserts.map(([key, value]) =>
      prisma.siteSettings.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      })
    ),
    // Delete empty values (if they exist)
    ...(deletes.length > 0
      ? [prisma.siteSettings.deleteMany({ where: { key: { in: deletes } } })]
      : []),
  ]);
}

/**
 * Delete a setting by key
 */
export async function deleteSetting(key: string): Promise<void> {
  await prisma.siteSettings.delete({
    where: { key },
  });
}

// ========================================
// Typed Getters
// ========================================

/**
 * Get company settings with defaults from constants
 * Falls back to constants if database is unavailable
 */
export async function getCompanySettings(): Promise<CompanySettings> {
  // Split the default tagline for fallback
  const taglineParts = COMPANY.tagline.split(' ');
  const defaultTaglineTop = taglineParts.slice(0, 2).join(' ');
  const defaultTaglineBottom = taglineParts.slice(2).join(' ');

  // Return defaults if database not available
  if (!isDbAvailable) {
    return {
      name: COMPANY.name,
      taglineTop: defaultTaglineTop,
      taglineBottom: defaultTaglineBottom,
      phone: COMPANY.phone,
      email: COMPANY.email,
      city: COMPANY.address.city,
      state: COMPANY.address.state,
    };
  }

  try {
    const settings = await getSettings([
      SETTING_KEYS.COMPANY_NAME,
      SETTING_KEYS.COMPANY_TAGLINE_TOP,
      SETTING_KEYS.COMPANY_TAGLINE_BOTTOM,
      SETTING_KEYS.COMPANY_PHONE,
      SETTING_KEYS.COMPANY_EMAIL,
      SETTING_KEYS.COMPANY_CITY,
      SETTING_KEYS.COMPANY_STATE,
    ]);

    return {
      name: settings[SETTING_KEYS.COMPANY_NAME] ?? COMPANY.name,
      taglineTop: settings[SETTING_KEYS.COMPANY_TAGLINE_TOP] ?? defaultTaglineTop,
      taglineBottom: settings[SETTING_KEYS.COMPANY_TAGLINE_BOTTOM] ?? defaultTaglineBottom,
      phone: settings[SETTING_KEYS.COMPANY_PHONE] ?? COMPANY.phone,
      email: settings[SETTING_KEYS.COMPANY_EMAIL] ?? COMPANY.email,
      city: settings[SETTING_KEYS.COMPANY_CITY] ?? COMPANY.address.city,
      state: settings[SETTING_KEYS.COMPANY_STATE] ?? COMPANY.address.state,
    };
  } catch (error) {
    console.warn('Failed to fetch company settings, using defaults:', error);
    return {
      name: COMPANY.name,
      taglineTop: defaultTaglineTop,
      taglineBottom: defaultTaglineBottom,
      phone: COMPANY.phone,
      email: COMPANY.email,
      city: COMPANY.address.city,
      state: COMPANY.address.state,
    };
  }
}

/**
 * Get social media settings with defaults from constants
 */
export async function getSocialSettings(): Promise<SocialSettings> {
  const defaults = {
    facebook: SOCIAL.facebook,
    instagram: SOCIAL.instagram,
    youtube: SOCIAL.youtube,
    tripadvisor: SOCIAL.tripadvisor,
    tiktok: SOCIAL.tiktok,
  };

  if (!isDbAvailable) return defaults;

  try {
    const settings = await getSettings([
      SETTING_KEYS.SOCIAL_FACEBOOK,
      SETTING_KEYS.SOCIAL_INSTAGRAM,
      SETTING_KEYS.SOCIAL_YOUTUBE,
      SETTING_KEYS.SOCIAL_TRIPADVISOR,
      SETTING_KEYS.SOCIAL_TIKTOK,
    ]);

    return {
      facebook: settings[SETTING_KEYS.SOCIAL_FACEBOOK] ?? SOCIAL.facebook,
      instagram: settings[SETTING_KEYS.SOCIAL_INSTAGRAM] ?? SOCIAL.instagram,
      youtube: settings[SETTING_KEYS.SOCIAL_YOUTUBE] ?? SOCIAL.youtube,
      tripadvisor: settings[SETTING_KEYS.SOCIAL_TRIPADVISOR] ?? SOCIAL.tripadvisor,
      tiktok: settings[SETTING_KEYS.SOCIAL_TIKTOK] ?? SOCIAL.tiktok,
    };
  } catch (error) {
    console.warn('Failed to fetch social settings, using defaults:', error);
    return defaults;
  }
}

/**
 * Get booking settings with defaults from constants
 */
export async function getBookingSettings(): Promise<BookingSettings> {
  const defaults = {
    url: BOOKING.url,
    ctaText: BOOKING.ctaText,
  };

  if (!isDbAvailable) return defaults;

  try {
    const settings = await getSettings([SETTING_KEYS.BOOKING_URL, SETTING_KEYS.BOOKING_CTA_TEXT]);

    return {
      url: settings[SETTING_KEYS.BOOKING_URL] ?? BOOKING.url,
      ctaText: settings[SETTING_KEYS.BOOKING_CTA_TEXT] ?? BOOKING.ctaText,
    };
  } catch (error) {
    console.warn('Failed to fetch booking settings, using defaults:', error);
    return defaults;
  }
}

/**
 * Get trust stats settings with defaults from constants
 */
export async function getTrustStats(): Promise<TrustStats> {
  const defaults: TrustStats = {
    stat1: { value: TRUST_STATS[0].value, label: TRUST_STATS[0].label },
    stat2: { value: TRUST_STATS[1].value, label: TRUST_STATS[1].label },
    stat3: { value: TRUST_STATS[2].value, label: TRUST_STATS[2].label },
    stat4: { value: TRUST_STATS[3].value, label: TRUST_STATS[3].label },
  };

  if (!isDbAvailable) return defaults;

  try {
    const settings = await getSettings([
      SETTING_KEYS.TRUST_STAT_1_VALUE,
      SETTING_KEYS.TRUST_STAT_1_LABEL,
      SETTING_KEYS.TRUST_STAT_2_VALUE,
      SETTING_KEYS.TRUST_STAT_2_LABEL,
      SETTING_KEYS.TRUST_STAT_3_VALUE,
      SETTING_KEYS.TRUST_STAT_3_LABEL,
      SETTING_KEYS.TRUST_STAT_4_VALUE,
      SETTING_KEYS.TRUST_STAT_4_LABEL,
    ]);

    return {
      stat1: {
        value: settings[SETTING_KEYS.TRUST_STAT_1_VALUE] ?? TRUST_STATS[0].value,
        label: settings[SETTING_KEYS.TRUST_STAT_1_LABEL] ?? TRUST_STATS[0].label,
      },
      stat2: {
        value: settings[SETTING_KEYS.TRUST_STAT_2_VALUE] ?? TRUST_STATS[1].value,
        label: settings[SETTING_KEYS.TRUST_STAT_2_LABEL] ?? TRUST_STATS[1].label,
      },
      stat3: {
        value: settings[SETTING_KEYS.TRUST_STAT_3_VALUE] ?? TRUST_STATS[2].value,
        label: settings[SETTING_KEYS.TRUST_STAT_3_LABEL] ?? TRUST_STATS[2].label,
      },
      stat4: {
        value: settings[SETTING_KEYS.TRUST_STAT_4_VALUE] ?? TRUST_STATS[3].value,
        label: settings[SETTING_KEYS.TRUST_STAT_4_LABEL] ?? TRUST_STATS[3].label,
      },
    };
  } catch (error) {
    console.warn('Failed to fetch trust stats, using defaults:', error);
    return defaults;
  }
}

/**
 * Get hero image URL from Image record or default
 */
export async function getHeroImageUrl(): Promise<string> {
  if (!isDbAvailable) return IMAGES.hero;

  try {
    const imageId = await getSetting(SETTING_KEYS.HERO_IMAGE_ID);

    if (imageId) {
      const image = await prisma.image.findUnique({
        where: { id: imageId },
      });

      if (image) {
        return getImageUrl(image.filename) ?? IMAGES.hero;
      }
    }

    return IMAGES.hero;
  } catch (error) {
    console.warn('Failed to fetch hero image, using default:', error);
    return IMAGES.hero;
  }
}

/**
 * Get about page hero image URL from Image record or default
 */
export async function getAboutHeroImageUrl(): Promise<string> {
  if (!isDbAvailable) return IMAGES.hero;

  try {
    const imageId = await getSetting(SETTING_KEYS.ABOUT_HERO_IMAGE_ID);

    if (imageId) {
      const image = await prisma.image.findUnique({
        where: { id: imageId },
      });

      if (image) {
        return getImageUrl(image.filename) ?? IMAGES.hero;
      }
    }

    // Default to the main hero image if no about hero is set
    return IMAGES.hero;
  } catch (error) {
    console.warn('Failed to fetch about hero image, using default:', error);
    return IMAGES.hero;
  }
}

/**
 * Get contact settings with defaults from constants
 */
export async function getContactSettings(): Promise<ContactSettings> {
  const defaults = {
    phoneFormatted: COMPANY.phoneFormatted,
    phoneLink: COMPANY.phoneLink,
    emailLink: COMPANY.emailLink,
  };

  if (!isDbAvailable) return defaults;

  try {
    const settings = await getSettings([
      SETTING_KEYS.CONTACT_PHONE_FORMATTED,
      SETTING_KEYS.CONTACT_PHONE_LINK,
      SETTING_KEYS.CONTACT_EMAIL_LINK,
    ]);

    return {
      phoneFormatted: settings[SETTING_KEYS.CONTACT_PHONE_FORMATTED] ?? COMPANY.phoneFormatted,
      phoneLink: settings[SETTING_KEYS.CONTACT_PHONE_LINK] ?? COMPANY.phoneLink,
      emailLink: settings[SETTING_KEYS.CONTACT_EMAIL_LINK] ?? COMPANY.emailLink,
    };
  } catch (error) {
    console.warn('Failed to fetch contact settings, using defaults:', error);
    return defaults;
  }
}

// ========================================
// Locations
// ========================================

/**
 * Get all active locations ordered by sortOrder
 * Falls back to constants if no locations in database
 */
export async function getLocations(): Promise<Location[]> {
  const getDefaults = (): Location[] => {
    const now = new Date();
    return LOCATIONS.map((loc, index) => ({
      id: `default-${index}`,
      name: loc.name,
      description: loc.description,
      sortOrder: index,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    }));
  };

  if (!isDbAvailable) return getDefaults();

  try {
    const locations = await prisma.location.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });

    // Fallback to constants if no locations in DB
    if (locations.length === 0) {
      return getDefaults();
    }

    return locations;
  } catch (error) {
    console.warn('Failed to fetch locations, using defaults:', error);
    return getDefaults();
  }
}

/**
 * Get all locations (including inactive) for admin
 */
export async function getAllLocations(): Promise<Location[]> {
  return prisma.location.findMany({
    orderBy: { sortOrder: 'asc' },
  });
}

/**
 * Get a single location by ID
 */
export async function getLocation(id: string) {
  return prisma.location.findUnique({
    where: { id },
  });
}

/**
 * Create a new location
 */
export async function createLocation(data: {
  name: string;
  description: string;
  sortOrder?: number;
  isActive?: boolean;
}) {
  return prisma.location.create({
    data: {
      name: data.name,
      description: data.description,
      sortOrder: data.sortOrder ?? 0,
      isActive: data.isActive ?? true,
    },
  });
}

/**
 * Update a location
 */
export async function updateLocation(
  id: string,
  data: {
    name?: string;
    description?: string;
    sortOrder?: number;
    isActive?: boolean;
  }
) {
  return prisma.location.update({
    where: { id },
    data,
  });
}

/**
 * Delete a location
 */
export async function deleteLocation(id: string) {
  return prisma.location.delete({
    where: { id },
  });
}

// ========================================
// Cached Public API
// ========================================

export const getCachedCompanySettings = createCachedFn(
  getCompanySettings,
  ['settings-company'],
  [CACHE_TAGS.SETTINGS],
  CACHE_DURATIONS.SETTINGS
);

export const getCachedSocialSettings = createCachedFn(
  getSocialSettings,
  ['settings-social'],
  [CACHE_TAGS.SETTINGS],
  CACHE_DURATIONS.SETTINGS
);

export const getCachedBookingSettings = createCachedFn(
  getBookingSettings,
  ['settings-booking'],
  [CACHE_TAGS.SETTINGS],
  CACHE_DURATIONS.SETTINGS
);

export const getCachedTrustStats = createCachedFn(
  getTrustStats,
  ['settings-trust'],
  [CACHE_TAGS.SETTINGS],
  CACHE_DURATIONS.SETTINGS
);

export const getCachedHeroImageUrl = createCachedFn(
  getHeroImageUrl,
  ['settings-hero-image'],
  [CACHE_TAGS.SETTINGS, CACHE_TAGS.IMAGES],
  CACHE_DURATIONS.SETTINGS
);

export const getCachedAboutHeroImageUrl = createCachedFn(
  getAboutHeroImageUrl,
  ['settings-about-hero-image'],
  [CACHE_TAGS.SETTINGS, CACHE_TAGS.IMAGES],
  CACHE_DURATIONS.SETTINGS
);

export const getCachedContactSettings = createCachedFn(
  getContactSettings,
  ['settings-contact'],
  [CACHE_TAGS.SETTINGS],
  CACHE_DURATIONS.SETTINGS
);

export const getCachedLocations = createCachedFn(
  getLocations,
  ['locations'],
  [CACHE_TAGS.LOCATIONS],
  CACHE_DURATIONS.CONTENT
);

// ========================================
// Blurbs
// ========================================

import { BLURB_DEFAULTS, getAllBlurbKeys } from '@/lib/config/blurbs';

/**
 * Blurbs type - a record of blurb keys to their values
 */
export type Blurbs = Record<string, string>;

/**
 * Get all blurbs with defaults for missing values
 * Hidden blurbs (with _hidden flag set to 'true') return empty string
 */
export async function getBlurbs(): Promise<Blurbs> {
  if (!isDbAvailable) return { ...BLURB_DEFAULTS };

  try {
    const allKeys = getAllBlurbKeys();
    // Also fetch all _hidden keys to check visibility
    const hiddenKeys = allKeys.map(k => `${k}_hidden`);
    const settings = await getSettings([...allKeys, ...hiddenKeys]);

    // Merge with defaults - database values take precedence
    const blurbs: Blurbs = { ...BLURB_DEFAULTS };
    for (const key of allKeys) {
      const hiddenKey = `${key}_hidden`;
      const isHidden = settings[hiddenKey] === 'true';

      if (isHidden) {
        // Hidden blurbs return empty string (overrides default)
        blurbs[key] = '';
      } else if (settings[key]) {
        // Use database value if present and not hidden
        blurbs[key] = settings[key];
      }
      // Otherwise keep default from BLURB_DEFAULTS
    }

    return blurbs;
  } catch (error) {
    console.warn('Failed to fetch blurbs, using defaults:', error);
    return { ...BLURB_DEFAULTS };
  }
}

/**
 * Get blurbs for a specific page
 * Returns only the blurbs that start with blurb_<pageId>_
 */
export async function getPageBlurbs(pageId: string): Promise<Blurbs> {
  const allBlurbs = await getBlurbs();
  const prefix = `blurb_${pageId}_`;

  const pageBlurbs: Blurbs = {};
  for (const [key, value] of Object.entries(allBlurbs)) {
    if (key.startsWith(prefix)) {
      pageBlurbs[key] = value;
    }
  }

  return pageBlurbs;
}

/**
 * Get a single blurb value with a default fallback
 */
export async function getBlurb(key: string, defaultValue?: string): Promise<string> {
  const blurbs = await getBlurbs();
  return blurbs[key] ?? defaultValue ?? BLURB_DEFAULTS[key] ?? '';
}

// Cached versions
export const getCachedBlurbs = createCachedFn(
  getBlurbs,
  ['blurbs-all'],
  [CACHE_TAGS.BLURBS],
  CACHE_DURATIONS.SETTINGS
);

export const getCachedPageBlurbs = async (pageId: string): Promise<Blurbs> => {
  const allBlurbs = await getCachedBlurbs();
  const prefix = `blurb_${pageId}_`;

  const pageBlurbs: Blurbs = {};
  for (const [key, value] of Object.entries(allBlurbs)) {
    if (key.startsWith(prefix)) {
      pageBlurbs[key] = value;
    }
  }

  return pageBlurbs;
};
