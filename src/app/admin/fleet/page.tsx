// ========================================
// Salt Lake Soaring - Fleet Management Page
// ========================================

import { getFleet } from '@/lib/services/fleet';
import FleetClient from './FleetClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Fleet Management',
};

export default async function FleetPage() {
  const fleet = await getFleet();
  return <FleetClient initialFleet={fleet} />;
}
