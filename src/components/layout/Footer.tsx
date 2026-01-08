'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from '@/lib/constants';
import type {
  CompanySettings,
  SocialSettings,
  BookingSettings,
  ContactSettings,
  Location,
} from '@/lib/services/settings';

interface FooterProps {
  company: CompanySettings;
  social: SocialSettings;
  booking: BookingSettings;
  contact: ContactSettings;
  locations: Location[];
}

export default function Footer({
  company,
  social,
  booking,
  contact,
  locations,
}: FooterProps) {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  // Don't render footer on admin pages (admin has its own shell)
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="relative bg-earth-900 text-earth-300 overflow-hidden">
      {/* Decorative top wave */}
      <div className="absolute top-0 left-0 right-0 overflow-hidden">
        <svg
          className="w-full h-12 text-background"
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
        >
          <path
            d="M0,0 C300,60 900,0 1200,60 L1200,0 L0,0 Z"
            fill="currentColor"
          />
        </svg>
      </div>

      {/* Main Footer Content */}
      <div className="container-wide pt-20 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-12">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-6">
              {/* SLS Logo */}
              <div className="relative w-12 h-12">
                <Image
                  src="/images/seed/logos/sls-logo.png"
                  alt="Salt Lake Soaring Logo"
                  fill
                  className="object-contain"
                />
              </div>
              <div>
                <span className="font-heading text-xl font-medium text-white">
                  {company.name}
                </span>
                <p className="text-xs text-earth-500 tracking-wider uppercase">
                  {company.city}, {company.state}
                </p>
              </div>
            </div>
            <p className="text-sm text-earth-400 mb-6 leading-relaxed">
              {company.taglineTop} {company.taglineBottom}. Experience the magic of flight over Utah&apos;s stunning landscapes.
            </p>

            {/* Social Links */}
            <div className="flex gap-3">
              <a
                href={social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 flex items-center justify-center rounded-full bg-earth-800 text-earth-400 hover:bg-sunrise-500 hover:text-white transition-all"
                aria-label="Facebook"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 flex items-center justify-center rounded-full bg-earth-800 text-earth-400 hover:bg-sunrise-500 hover:text-white transition-all"
                aria-label="Instagram"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" />
                </svg>
              </a>
              <a
                href={social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 flex items-center justify-center rounded-full bg-earth-800 text-earth-400 hover:bg-sunrise-500 hover:text-white transition-all"
                aria-label="YouTube"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
              <a
                href={social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 flex items-center justify-center rounded-full bg-earth-800 text-earth-400 hover:bg-sunrise-500 hover:text-white transition-all"
                aria-label="TikTok"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-lg font-medium text-white mb-5">
              Explore
            </h3>
            <ul className="space-y-3">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-earth-400 hover:text-sunrise-400 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Locations */}
          <div>
            <h3 className="font-heading text-lg font-medium text-white mb-5">
              We Fly In
            </h3>
            <ul className="space-y-3">
              {locations.slice(0, 6).map((location) => (
                <li key={location.id}>
                  <span className="text-sm text-earth-400">
                    {location.name}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & CTA */}
          <div>
            <h3 className="font-heading text-lg font-medium text-white mb-5">
              Contact Us
            </h3>
            <div className="space-y-4 mb-6">
              <a
                href={contact.phoneLink}
                className="flex items-center gap-3 text-earth-300 hover:text-sunrise-400 transition-colors group"
              >
                <span className="w-10 h-10 flex items-center justify-center rounded-full bg-earth-800 group-hover:bg-sunrise-500/20 transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </span>
                <span className="text-sm">{contact.phoneFormatted}</span>
              </a>
              <a
                href={contact.emailLink}
                className="flex items-center gap-3 text-earth-300 hover:text-sunrise-400 transition-colors group"
              >
                <span className="w-10 h-10 flex items-center justify-center rounded-full bg-earth-800 group-hover:bg-sunrise-500/20 transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </span>
                <span className="text-sm break-all">{company.email}</span>
              </a>
            </div>

            <a
              href={booking.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full justify-center"
            >
              <span>{booking.ctaText}</span>
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-earth-800">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-earth-500">
              &copy; {currentYear} {company.name}. All rights reserved.
            </p>
            <p className="text-xs text-earth-600">
              A partnership with Nemesis Balloon Team
            </p>
          </div>
        </div>
      </div>

      {/* Decorative balloon silhouettes */}
      <div className="absolute bottom-20 right-10 w-20 h-24 opacity-5">
        <svg viewBox="0 0 40 50" fill="currentColor" className="w-full h-full text-white">
          <ellipse cx="20" cy="18" rx="16" ry="18" />
          <path d="M12 35 L14 37 L20 42 L26 37 L28 35" fill="none" stroke="currentColor" strokeWidth="1" />
          <rect x="14" y="42" width="12" height="6" rx="1" />
        </svg>
      </div>
    </footer>
  );
}
