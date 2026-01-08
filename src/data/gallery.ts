import type { GalleryImage } from '@/types';

// Gallery images using local seed images
export const galleryImages: GalleryImage[] = [
  {
    id: 'gallery-1',
    src: '/images/seed/services/private-flight.jpg',
    alt: 'Hot air balloon floating over calm water with stunning reflection',
    category: 'flight',
    featured: true,
    width: 1200,
    height: 800,
  },
  {
    id: 'gallery-2',
    src: '/images/seed/team/derek-white.jpg',
    alt: 'Derek White - Chief Pilot at a balloon festival',
    category: 'team',
    featured: true,
    width: 800,
    height: 800,
  },
  {
    id: 'gallery-3',
    src: '/images/seed/team/stephen-harrison.jpg',
    alt: 'Stephen Harrison - Commercial Pilot with balloon backdrop',
    category: 'team',
    featured: true,
    width: 1024,
    height: 1024,
  },
  {
    id: 'gallery-4',
    src: '/images/seed/gallery/gallery-arch-view.jpg',
    alt: 'Balloon viewed through natural rock arch in Utah desert',
    category: 'landscape',
    featured: true,
    width: 1600,
    height: 900,
  },
  {
    id: 'gallery-5',
    src: '/images/seed/gallery/gallery-winter-flight.jpg',
    alt: 'Colorful balloon soaring over snowy mountain landscape',
    category: 'flight',
    featured: true,
    width: 1400,
    height: 900,
  },
  {
    id: 'gallery-6',
    src: '/images/seed/services/warriors-aloft.jpg',
    alt: 'Aerial view of Utah valley at golden hour',
    category: 'landscape',
    width: 1400,
    height: 900,
  },
  {
    id: 'gallery-7',
    src: '/images/seed/balloons/alchemy.jpg',
    alt: 'Alchemy balloon against red rock formations',
    category: 'balloon',
    featured: true,
    width: 768,
    height: 960,
  },
  {
    id: 'gallery-8',
    src: '/images/seed/balloons/nemesis.jpg',
    alt: 'Nemesis balloon flying over Utah countryside',
    category: 'balloon',
    width: 1200,
    height: 800,
  },
  {
    id: 'gallery-9',
    src: '/images/seed/team/michelle-white.jpg',
    alt: 'Michelle White - Marketing Manager and RC Balloon Pilot',
    category: 'team',
    width: 800,
    height: 800,
  },
  {
    id: 'gallery-10',
    src: '/images/seed/services/tethered-rides.jpg',
    alt: 'Multiple colorful balloons in flight over forested landscape',
    category: 'flight',
    width: 1200,
    height: 800,
  },
];

export const featuredImages = galleryImages.filter(img => img.featured);
export const galleryCategories = ['all', 'flight', 'balloon', 'landscape', 'team', 'celebration'] as const;
