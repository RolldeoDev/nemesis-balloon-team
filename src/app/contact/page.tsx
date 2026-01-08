export const revalidate = 3600; // 1 hour fallback (cache invalidation handles immediate updates)

import type { Metadata } from 'next';
import ContactClient from './ContactClient';
import { getCachedServices } from '@/lib/services/services';
import {
  getCachedCompanySettings,
  getCachedSocialSettings,
  getCachedBookingSettings,
  getCachedContactSettings,
  getCachedLocations,
} from '@/lib/services/settings';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with Salt Lake Soaring for questions about hot air balloon flights, booking inquiries, or special events. We serve Park City, Salt Lake City, and all of Utah.',
  alternates: {
    canonical: '/contact',
  },
};

export default async function ContactPage() {
  const [services, company, social, booking, contact, locations] = await Promise.all([
    getCachedServices(),
    getCachedCompanySettings(),
    getCachedSocialSettings(),
    getCachedBookingSettings(),
    getCachedContactSettings(),
    getCachedLocations(),
  ]);

  return (
    <ContactClient
      services={services}
      company={company}
      social={social}
      booking={booking}
      contact={contact}
      locations={locations}
    />
  );
}
