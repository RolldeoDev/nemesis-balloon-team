// ========================================
// Salt Lake Soaring - Site Settings Page
// ========================================

import SettingsClient from './SettingsClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Site Settings',
};

export default function SettingsPage() {
  return <SettingsClient />;
}
