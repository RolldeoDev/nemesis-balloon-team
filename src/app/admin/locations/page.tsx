// ========================================
// Salt Lake Soaring - Locations Management Page
// ========================================

import { getAllLocations } from '@/lib/services/settings';
import LocationsClient from './LocationsClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Locations Management',
};

export default async function LocationsPage() {
  const locations = await getAllLocations();
  return <LocationsClient initialLocations={locations} />;
}
