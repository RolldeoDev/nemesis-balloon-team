'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { COMPANY, BOOKING, IMAGES } from '@/lib/constants';
import type { Blurbs, BookingSettings } from '@/lib/services/settings';
import { getBlurbValue } from '@/lib/config/blurbs';

interface HeroProps {
  heroImageUrl?: string;
  blurbs?: Blurbs;
  taglineTop?: string;
  taglineBottom?: string;
  booking?: BookingSettings;
}

export default function Hero({ heroImageUrl, blurbs = {}, taglineTop, taglineBottom, booking }: HeroProps) {
  // Use provided taglines or fall back to split constant
  const taglineParts = COMPANY.tagline.split(' ');
  const displayTaglineTop = taglineTop || taglineParts.slice(0, 2).join(' ');
  const displayTaglineBottom = taglineBottom || taglineParts.slice(2).join(' ');
  // Use provided booking settings or fall back to constants
  const bookingUrl = booking?.url || BOOKING.url;
  const bookingCtaText = booking?.ctaText || BOOKING.ctaText;
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Use requestAnimationFrame to defer state update and avoid synchronous render cascade
    const frameId = requestAnimationFrame(() => {
      setIsLoaded(true);
    });
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with Strong Overlay */}
      <div className="absolute inset-0 z-0">
        <Image
          src={heroImageUrl || IMAGES.hero}
          alt="Hot air balloon floating over Utah mountains at sunrise"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        {/* Strong dark overlay for text contrast */}
        <div className="absolute inset-0 bg-earth-900/70" />
        {/* Gradient for depth - darker at top and bottom */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/50" />
        {/* Subtle warm vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]" />
      </div>

      {/* Content */}
      <div className="relative z-20 container-wide text-center px-4 sm:px-6">
        <div className="max-w-4xl mx-auto pt-16 sm:pt-0">
          {/* Tagline */}
          <p
            className={`
              text-white/70 text-sm sm:text-base tracking-[0.3em] uppercase mb-6
              transition-all duration-1000 ease-out
              ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
            `}
            style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}
          >
            {COMPANY.address.city}, {COMPANY.address.state}
          </p>

          {/* Main Heading */}
          <h1
            className={`
              font-heading leading-[0.95]
              text-[clamp(2.5rem,8vw,6rem)]
              mb-6
              transition-all duration-1000 delay-150 ease-out
              ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
            `}
            style={{ textShadow: '0 4px 20px rgba(0,0,0,0.5)' }}
          >
            <span className="block text-white">{displayTaglineTop}</span>
            <span className="block text-sunrise-400 drop-shadow-[0_2px_10px_rgba(245,158,11,0.3)]">
              {displayTaglineBottom}
            </span>
          </h1>

          {/* Subheading with backdrop */}
          <div
            className={`
              inline-block backdrop-blur-sm bg-black/20 rounded-2xl px-4 py-3 sm:px-8 sm:py-4 mb-8 sm:mb-10
              transition-all duration-1000 delay-300 ease-out
              ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}
            `}
          >
            <p className="text-base sm:text-lg md:text-xl text-white max-w-2xl mx-auto leading-relaxed">
              {getBlurbValue(blurbs, 'blurb_home_hero_subheadline', 'Experience the magic of a private hot air balloon flight over Utah\'s breathtaking landscapes. Sunrise or sunset—your unforgettable adventure awaits.')}
            </p>
          </div>

          {/* CTAs */}
          <div
            className={`
              flex flex-col sm:flex-row items-center justify-center gap-4
              transition-all duration-1000 delay-500 ease-out
              ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}
            `}
          >
            <a
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-base px-8 py-4 shadow-xl shadow-sunrise-500/30"
            >
              <span>{bookingCtaText}</span>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
            <a
              href="#experience"
              className="group flex items-center gap-2 px-6 py-3 bg-white/10 backdrop-blur-sm rounded-full text-white hover:bg-white/20 transition-colors"
            >
              <span className="text-sm font-medium">{getBlurbValue(blurbs, 'blurb_home_hero_secondary_cta', 'Discover the Experience')}</span>
              <svg className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </a>
          </div>

          {/* Trust Badge */}
          <div
            className={`
              mt-10 sm:mt-16 inline-flex items-center justify-center gap-4 sm:gap-6 md:gap-8 px-4 sm:px-6 py-2 sm:py-3 bg-white/10 backdrop-blur-sm rounded-full
              transition-all duration-1000 delay-700 ease-out
              ${isLoaded ? 'opacity-100' : 'opacity-0'}
            `}
          >
            <div className="flex items-center gap-1.5 sm:gap-2 text-white">
              <svg className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-xs sm:text-sm font-medium">{getBlurbValue(blurbs, 'blurb_home_hero_trust_1', 'FAA Certified Pilots')}</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-white">
              <svg className="w-5 h-5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-sm font-medium">{getBlurbValue(blurbs, 'blurb_home_hero_trust_2', '100% Safety Record')}</span>
            </div>
            <div className="hidden md:flex items-center gap-2 text-white">
              <svg className="w-5 h-5 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-sm font-medium">{getBlurbValue(blurbs, 'blurb_home_hero_trust_3', 'Private Flights Only')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div
        className={`
          absolute bottom-8 left-1/2 -translate-x-1/2 z-20
          transition-all duration-1000 delay-1000 ease-out
          ${isLoaded ? 'opacity-100' : 'opacity-0'}
        `}
      >
        <a
          href="#experience"
          className="flex flex-col items-center gap-2 text-white/70 hover:text-white transition-colors"
          aria-label="Scroll to content"
        >
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <div className="w-6 h-10 border-2 border-current rounded-full flex justify-center pt-2">
            <div className="w-1 h-2 bg-current rounded-full animate-bounce" />
          </div>
        </a>
      </div>
    </section>
  );
}
