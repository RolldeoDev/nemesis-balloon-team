import type { BookingSettings, ContactSettings, Blurbs } from '@/lib/services/settings';
import { getBlurbValue } from '@/lib/config/blurbs';

interface CTABannerProps {
  booking: BookingSettings;
  contact: ContactSettings;
  variant?: 'primary' | 'secondary';
  title?: string;
  subtitle?: string;
  blurbs?: Blurbs;
}

export default function CTABanner({
  booking,
  contact,
  variant = 'primary',
  title,
  subtitle,
  blurbs = {},
}: CTABannerProps) {
  // Use blurbs if provided, with fallbacks
  const displayTitle = title ?? getBlurbValue(blurbs, 'blurb_cta_default_headline', 'Ready to Rise Above?');
  const displaySubtitle = subtitle ?? getBlurbValue(blurbs, 'blurb_cta_default_description', 'Book your private balloon flight today and create memories that will last a lifetime.');
  const trustNote = getBlurbValue(blurbs, 'blurb_cta_default_trust_note', 'No booking fees * Free rescheduling for weather * 100% satisfaction guarantee');
  if (variant === 'secondary') {
    return (
      <section className="section-padding bg-earth-50">
        <div className="container-wide">
          <div className="card bg-white p-8 md:p-12 text-center max-w-3xl mx-auto">
            <h2 className="heading-2 text-earth-900 mb-4">{displayTitle}</h2>
            <p className="text-body-lg text-earth-600 mb-8">{displaySubtitle}</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href={booking.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <span>{booking.ctaText}</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </a>
              <a
                href={contact.phoneLink}
                className="btn-ghost"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>Call {contact.phoneFormatted}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative py-24 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-sunrise-500 via-sunrise-600 to-sunrise-700" />

      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-sunrise-400/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-coral-400/20 rounded-full blur-3xl" />

        {/* Balloon silhouettes */}
        <div className="absolute top-10 left-10 opacity-10">
          <svg viewBox="0 0 80 100" className="w-20 h-24 text-white" fill="currentColor">
            <ellipse cx="40" cy="36" rx="32" ry="36" />
            <path d="M20 70 L24 74 L40 88 L56 74 L60 70" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="28" y="88" width="24" height="10" rx="2" />
          </svg>
        </div>
        <div className="absolute bottom-10 right-20 opacity-10">
          <svg viewBox="0 0 60 75" className="w-16 h-20 text-white" fill="currentColor">
            <ellipse cx="30" cy="27" rx="24" ry="27" />
            <path d="M15 52 L18 55 L30 66 L42 55 L45 52" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <rect x="21" y="66" width="18" height="8" rx="1.5" />
          </svg>
        </div>
      </div>

      {/* Noise texture */}
      <div className="absolute inset-0 noise-overlay" />

      <div className="container-wide relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-heading text-4xl md:text-5xl lg:text-6xl text-white mb-6">
            {displayTitle}
          </h2>
          <p className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto">
            {displaySubtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={booking.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-sunrise-600 font-semibold rounded-full hover:bg-sunrise-50 transition-colors shadow-lg hover:shadow-xl"
            >
              <span>{booking.ctaText}</span>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>

            <a
              href={contact.phoneLink}
              className="inline-flex items-center gap-2 text-white/90 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span className="font-medium">{contact.phoneFormatted}</span>
            </a>
          </div>

          {/* Trust note */}
          <p className="mt-8 text-white/60 text-sm">
            {trustNote.replace(/\*/g, '•')}
          </p>
        </div>
      </div>
    </section>
  );
}
