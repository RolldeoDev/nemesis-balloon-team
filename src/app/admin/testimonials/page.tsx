// ========================================
// Salt Lake Soaring - Testimonials Management Page
// ========================================

import { getTestimonials } from '@/lib/services/testimonials';
import TestimonialsClient from './TestimonialsClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Testimonials Management',
};

export default async function TestimonialsPage() {
  const testimonials = await getTestimonials();
  return <TestimonialsClient initialTestimonials={testimonials} />;
}
