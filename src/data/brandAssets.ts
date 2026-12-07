export const BRAND_INFO = {
  appName: 'Kidventure',
  shortName: 'Kidventure',
  tagline: 'Play • Learn • Create • Explore',
  ebookTitle: '365 DAYS OF FUN – A CREATIVE ACTIVITY BOOK FOR KIDS',
  ageRange: '3–12 Years',
  mascotName: 'Tigo the Tiger',
  friendsNames: 'Aarav & Maya',
} as const;

export const BRAND_IMAGES = {
  logoHero: '/src/assets/images/app_logo_hero_1796657558197.jpg',
  appIcon: '/src/assets/images/app_icon_tiger_1796657556817.jpg',
  journeyBanner: '/src/assets/images/banner_journey_365_1796657558311.jpg',
  creativeStudio: '/src/assets/images/card_creative_studio_1796657556744.jpg',
  scienceBrain: '/src/assets/images/card_science_brain_1796657559733.jpg',
} as const;

export type BrandImageKey = keyof typeof BRAND_IMAGES;
