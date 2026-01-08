// ========================================
// Salt Lake Soaring - Gallery Management Page
// ========================================

import { getGalleryImages } from '@/lib/services/gallery';
import GalleryClient from './GalleryClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Gallery Management',
};

export default async function GalleryPage() {
  const images = await getGalleryImages();
  return <GalleryClient initialImages={images} />;
}
