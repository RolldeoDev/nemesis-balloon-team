// ========================================
// Salt Lake Soaring - Constants
// ========================================

export const COMPANY = {
  name: 'Salt Lake Soaring',
  legalName: 'Salt Lake Soaring LLC',
  tagline: 'Rise Above the Ordinary',
  description: 'Utah\'s premier private hot air balloon experience. Soar over stunning mountain landscapes at sunrise or sunset.',
  phone: '385-255-6247',
  phoneFormatted: '(385) 255-6247',
  phoneLink: 'tel:+13852556247',
  email: 'NemesisBalloonTeam@gmail.com',
  emailLink: 'mailto:NemesisBalloonTeam@gmail.com',
  address: {
    city: 'Salt Lake City',
    state: 'Utah',
    stateAbbr: 'UT',
  },
  foundedYear: 2020,
} as const;

export const BOOKING = {
  url: 'https://tripworks.com/salt-lake-soaring',
  ctaText: 'Book Your Flight',
  ctaTextShort: 'Book Now',
} as const;

export const SOCIAL = {
  facebook: 'https://facebook.com/nemesisballoonteam',
  instagram: 'https://instagram.com/nemesisballoonteam',
  youtube: 'https://youtube.com/@nemesisballoonteam',
  tripadvisor: 'https://tripadvisor.com/Attraction_Review-g56972-d27165450-Reviews-Nemesis_Balloon_Team-Eden_Utah.html',
  tiktok: 'https://www.tiktok.com/@saltlakesoaring',
} as const;

export const LOCATIONS = [
  { name: 'Park City', description: 'Mountain resort town with stunning views' },
  { name: 'Ogden Valley', description: 'Serene valley surrounded by peaks' },
  { name: 'American Fork', description: 'Gateway to Utah Valley' },
  { name: 'Eden', description: 'Picturesque Wasatch Mountain setting' },
  { name: 'Layton', description: 'Northern Utah access point' },
  { name: 'Salt Lake City', description: 'Urban meets mountain adventure' },
] as const;

export const TRUST_STATS = [
  { value: '30+', label: 'Years Combined Experience', icon: 'calendar' },
  { value: '436+', label: 'Passengers Flown', icon: 'users' },
  { value: '100%', label: 'Safety Record', icon: 'shield' },
  { value: '61', label: 'Balloon Festivals', icon: 'star' },
] as const;

export const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
] as const;

export const IMAGES = {
  logo: '/images/seed/logos/sls-logo.png',
  logoAlt: 'Salt Lake Soaring Logo',
  hero: '/images/seed/services/private-flight.jpg',
  ogImage: '/images/seed/services/private-flight.jpg',
} as const;

export const META = {
  title: 'Salt Lake Soaring | Utah Hot Air Balloon Rides',
  titleTemplate: '%s | Salt Lake Soaring',
  description: 'Experience Utah from above with Salt Lake Soaring. Private sunrise and sunset hot air balloon flights over Park City, Salt Lake City, and more. Book your unforgettable adventure today.',
  keywords: [
    'hot air balloon rides Utah',
    'balloon flights Salt Lake City',
    'Park City balloon rides',
    'Utah balloon experience',
    'private balloon flights',
    'sunrise balloon rides',
    'romantic balloon rides Utah',
    'adventure activities Utah',
  ],
  url: 'https://saltlakesoaring.com',
} as const;
