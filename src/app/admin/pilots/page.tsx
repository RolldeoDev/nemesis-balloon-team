// ========================================
// Salt Lake Soaring - Pilots Management Page
// ========================================

import { getPilots } from '@/lib/services/pilots';
import PilotsClient from './PilotsClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Pilots Management',
};

export default async function PilotsPage() {
  const pilots = await getPilots();
  return <PilotsClient initialPilots={pilots} />;
}
