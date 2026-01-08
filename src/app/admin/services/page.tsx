// ========================================
// Salt Lake Soaring - Services Management Page
// ========================================

import { getServices } from '@/lib/services/services';
import ServicesClient from './ServicesClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Services Management',
};

export default async function ServicesPage() {
  const services = await getServices();
  return <ServicesClient initialServices={services} />;
}
