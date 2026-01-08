// ========================================
// Salt Lake Soaring - Admin Dashboard
// ========================================

import Link from 'next/link';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Dashboard',
};

export default async function AdminDashboard() {
  const [faqCount, pilotCount, serviceCount, fleetCount, testimonialCount, galleryCount] =
    await Promise.all([
      prisma.fAQ.count(),
      prisma.pilot.count(),
      prisma.service.count(),
      prisma.fleet.count(),
      prisma.testimonial.count(),
      prisma.galleryImage.count(),
    ]);

  const stats = [
    { label: 'FAQs', count: faqCount, href: '/admin/faqs' },
    { label: 'Pilots', count: pilotCount, href: '/admin/pilots' },
    { label: 'Services', count: serviceCount, href: '/admin/services' },
    { label: 'Fleet', count: fleetCount, href: '/admin/fleet' },
    { label: 'Testimonials', count: testimonialCount, href: '/admin/testimonials' },
    { label: 'Gallery Images', count: galleryCount, href: '/admin/gallery' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-heading font-bold text-earth-900 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <p className="text-4xl font-bold text-sunrise-600">{stat.count}</p>
            <p className="text-earth-600 mt-1">{stat.label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-12 bg-white rounded-xl p-6 shadow-sm">
        <h2 className="text-xl font-heading font-semibold text-earth-900 mb-4">
          Quick Actions
        </h2>
        <p className="text-earth-600">
          Welcome to the Salt Lake Soaring admin panel. Use the sidebar to manage your content.
        </p>
      </div>
    </div>
  );
}
