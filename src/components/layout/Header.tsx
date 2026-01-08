'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import MobileMenu from './MobileMenu';
import type { CompanySettings, BookingSettings, ContactSettings, SocialSettings } from '@/lib/services/settings';

interface HeaderProps {
  company: CompanySettings;
  booking: BookingSettings;
  contact: ContactSettings;
  social: SocialSettings;
}

export default function Header({ company, booking, contact, social }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Determine if we're on the homepage (which has a dark hero background)
  const isHomepage = pathname === '/';
  // Only use light text when on homepage AND not scrolled (dark background visible)
  const hasDarkBackground = isHomepage && !isScrolled;
  // Check if on admin pages
  const isAdminPage = pathname?.startsWith('/admin');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    // Use requestAnimationFrame to defer state update
    const frameId = requestAnimationFrame(() => {
      setIsMobileMenuOpen(false);
    });
    return () => cancelAnimationFrame(frameId);
  }, [pathname]);

  // Don't render header on admin pages (admin has its own shell)
  if (isAdminPage) {
    return null;
  }

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-500',
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-sm py-2 sm:py-3'
            : 'bg-transparent py-3 sm:py-5'
        )}
      >
        <div className="container-wide">
          <nav className="flex items-center justify-between">
            {/* Logo */}
            <Link
              href="/"
              className="relative z-10 flex items-center gap-2 sm:gap-3 group"
            >
              {/* SLS Logo */}
              <div className="relative w-10 h-10 sm:w-12 sm:h-12 transition-transform group-hover:scale-105 flex-shrink-0">
                <Image
                  src="/images/seed/logos/sls-logo.png"
                  alt="Salt Lake Soaring Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>

              <div className="flex flex-col">
                <span
                  className={cn(
                    'font-heading text-lg sm:text-xl font-medium tracking-tight transition-colors',
                    hasDarkBackground ? 'text-white' : 'text-earth-900'
                  )}
                  style={hasDarkBackground ? { textShadow: '0 2px 4px rgba(0,0,0,0.3)' } : undefined}
                >
                  {company.name}
                </span>
                <span
                  className={cn(
                    'text-xs tracking-widest uppercase transition-colors hidden sm:block',
                    hasDarkBackground ? 'text-white/70' : 'text-earth-500'
                  )}
                >
                  Utah
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'relative px-4 py-2 text-sm font-medium transition-colors',
                    pathname === item.href
                      ? hasDarkBackground ? 'text-sunrise-400' : 'text-sunrise-600'
                      : hasDarkBackground
                      ? 'text-white/90 hover:text-white'
                      : 'text-earth-700 hover:text-sunrise-600'
                  )}
                  style={hasDarkBackground ? { textShadow: '0 1px 3px rgba(0,0,0,0.3)' } : undefined}
                >
                  {item.label}
                  {pathname === item.href && (
                    <span className={cn(
                      'absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full',
                      hasDarkBackground ? 'bg-sunrise-400' : 'bg-sunrise-500'
                    )} />
                  )}
                </Link>
              ))}
            </div>

            {/* CTA Button & Mobile Toggle */}
            <div className="flex items-center gap-4">
              <a
                href={booking.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:inline-flex btn-primary"
              >
                <span>{booking.ctaText}</span>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14 5l7 7m0 0l-7 7m7-7H3"
                  />
                </svg>
              </a>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden relative w-10 h-10 flex items-center justify-center"
                aria-label="Open menu"
              >
                <div className="flex flex-col gap-1.5">
                  <span
                    className={cn(
                      'w-6 h-0.5 rounded-full transition-colors',
                      hasDarkBackground ? 'bg-white' : 'bg-earth-800'
                    )}
                  />
                  <span
                    className={cn(
                      'w-4 h-0.5 rounded-full transition-colors',
                      hasDarkBackground ? 'bg-white' : 'bg-earth-800'
                    )}
                  />
                  <span
                    className={cn(
                      'w-5 h-0.5 rounded-full transition-colors',
                      hasDarkBackground ? 'bg-white' : 'bg-earth-800'
                    )}
                  />
                </div>
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Menu */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        company={company}
        booking={booking}
        contact={contact}
        social={social}
      />
    </>
  );
}
