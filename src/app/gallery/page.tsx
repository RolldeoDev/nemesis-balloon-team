export const revalidate = 3600; // 1 hour fallback (cache invalidation handles immediate updates)

import type { Metadata } from 'next';
import GalleryClient from './GalleryClient';
import { getCachedGalleryImages } from '@/lib/services/gallery';
import { getCachedBookingSettings, getCachedContactSettings, getCachedSocialSettings } from '@/lib/services/settings';

export const metadata: Metadata = {
  title: 'Photo Gallery',
  description: 'Explore stunning photos from our hot air balloon flights over Utah. See breathtaking views of Park City, the Wasatch Mountains, and more.',
  alternates: {
    canonical: '/gallery',
  },
};

export default async function GalleryPage() {
  const [images, booking, contact, social] = await Promise.all([
    getCachedGalleryImages(),
    getCachedBookingSettings(),
    getCachedContactSettings(),
    getCachedSocialSettings(),
  ]);

  return <GalleryClient images={images} booking={booking} contact={contact} social={social} />;
}
