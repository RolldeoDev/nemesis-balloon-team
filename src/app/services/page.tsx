export const revalidate = 3600; // 1 hour fallback (cache invalidation handles immediate updates)

import type { Metadata } from 'next';
import Image from 'next/image';
import { getCachedServices } from '@/lib/services/services';
import { formatPrice } from '@/lib/utils';
import { getCachedBookingSettings, getCachedContactSettings, getCachedBlurbs } from '@/lib/services/settings';
import CTABanner from '@/components/sections/CTABanner';
import { getBlurbValue } from '@/lib/config/blurbs';

export const metadata: Metadata = {
  title: 'Services & Pricing',
  description: 'Explore our hot air balloon experiences in Salt Lake City and Park City: private flights, tethered rides, corporate events, and more. Pricing starts at $1,500 for private flights.',
  alternates: {
    canonical: '/services',
  },
};

export default async function ServicesPage() {
  const [services, booking, contact, blurbs] = await Promise.all([
    getCachedServices(),
    getCachedBookingSettings(),
    getCachedContactSettings(),
    getCachedBlurbs(),
  ]);
  const featuredService = services.find(s => s.featured);
  const otherServices = services.filter(s => !s.featured);

  return (
    <>
      {/* Hero Section - Clean gradient, no image */}
      <section className="relative pt-32 pb-20 bg-sunrise-gradient overflow-hidden">
        {/* Decorative blurs */}
        <div className="absolute top-20 right-0 w-72 h-72 bg-sunrise-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-sky-200/30 rounded-full blur-3xl" />

        <div className="container-wide relative">
          <div className="max-w-3xl">
            <p className="text-sunrise-600 text-sm tracking-[0.2em] uppercase mb-4">
              {getBlurbValue(blurbs, 'blurb_services_hero_eyebrow', 'Our Services')}
            </p>
            <h1 className="heading-display text-earth-900 mb-6">
              {getBlurbValue(blurbs, 'blurb_services_hero_headline', 'Choose Your Adventure').split('|').map((part, i) => (
                i === 0 ? <span key={i}>{part.trim()}<br /></span> : <span key={i} className="text-sunrise-600">{part.trim()}</span>
              ))}
            </h1>
            <p className="text-body-lg text-earth-600">
              {getBlurbValue(blurbs, 'blurb_services_hero_description', 'From intimate private flights to corporate events, we offer experiences tailored to create unforgettable memories above Utah\'s stunning landscapes.')}
            </p>
          </div>
        </div>
      </section>

      {/* Featured Service - Side-by-side layout with light background */}
      {featuredService && (
      <section className="section-padding bg-white" id="private-flight">
        <div className="container-wide">
          {/* Section Header */}
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-sunrise-100 rounded-full text-sunrise-700 text-sm font-medium mb-4">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              {getBlurbValue(blurbs, 'blurb_services_featured_badge', 'Most Popular Experience')}
            </span>
            <h2 className="heading-1 text-earth-900 mb-4">
              {featuredService.name}
            </h2>
            <p className="text-sunrise-600 font-medium text-lg">
              {featuredService.tagline}
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Left: Featured Image */}
            <div className="relative rounded-3xl overflow-hidden shadow-xl">
              {featuredService.image && !featuredService.image.includes('placeholder') ? (
                <Image
                  src={featuredService.image}
                  alt={featuredService.name}
                  width={800}
                  height={600}
                  className="w-full aspect-[4/3] object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              ) : (
                <div className="w-full aspect-[4/3] bg-gradient-to-br from-sunrise-400 to-sunrise-600 flex items-center justify-center">
                  <svg
                    viewBox="0 0 200 260"
                    className="w-32 h-40 text-white/30"
                    fill="currentColor"
                  >
                    <ellipse cx="100" cy="90" rx="80" ry="90" />
                    <path d="M50 175 L60 185 L100 220 L140 185 L150 175" fill="none" stroke="currentColor" strokeWidth="4" />
                    <rect x="70" y="220" width="60" height="35" rx="4" />
                  </svg>
                </div>
              )}
            </div>

            {/* Right: Content */}
            <div>
              <p className="text-body-lg text-earth-600 mb-8">
                {featuredService.description}
              </p>

              <div className="mb-8">
                <h3 className="text-sm font-semibold text-earth-900 uppercase tracking-wider mb-4">
                  What&apos;s Included
                </h3>
                <ul className="space-y-3">
                  {featuredService.includes.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-sunrise-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-earth-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mb-8">
                <h3 className="text-sm font-semibold text-earth-900 uppercase tracking-wider mb-4">
                  Experience Highlights
                </h3>
                <div className="flex flex-wrap gap-2">
                  {featuredService.highlights.map((highlight, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-sunrise-50 text-sunrise-700 rounded-full text-sm"
                    >
                      {highlight}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Pricing Card - Below content */}
          <div className="mt-12 bg-gradient-to-br from-sunrise-50 via-white to-sky-50 rounded-3xl p-8 border-2 border-sunrise-200 shadow-xl max-w-2xl mx-auto lg:max-w-none lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:gap-8">
            {/* Left: Price info */}
            <div className="text-center lg:text-left mb-6 lg:mb-0">
              <p className="text-sm text-earth-500 mb-2 uppercase tracking-wider">Starting at</p>
              <p className="text-5xl font-heading text-earth-900">
                {formatPrice(featuredService.price)}
              </p>
              <p className="text-earth-600 mt-2">
                {featuredService.priceNote}
              </p>
            </div>

            {/* Center: Details */}
            <div className="space-y-3 mb-6 lg:mb-0 lg:border-x lg:border-earth-200 lg:px-8">
              <div className="flex items-center gap-3 text-earth-700">
                <svg className="w-5 h-5 text-sunrise-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{featuredService.duration}</span>
              </div>
              <div className="flex items-center gap-3 text-earth-700">
                <svg className="w-5 h-5 text-sunrise-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Multiple Utah locations</span>
              </div>
              <div className="flex items-center gap-3 text-earth-700">
                <svg className="w-5 h-5 text-sunrise-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>7 days a week, year-round</span>
              </div>
            </div>

            {/* Right: CTA */}
            <div className="text-center lg:text-right">
              <a
                href={featuredService.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-base py-4 px-8 mb-3"
              >
                <span>Book This Experience</span>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </a>
              <p className="text-sm text-earth-500">
                Questions? Call{' '}
                <a href={contact.phoneLink} className="text-sunrise-600 hover:underline font-medium">
                  {contact.phoneFormatted}
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Other Services - Cards with Image Headers */}
      <section className="section-padding bg-earth-50 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-20 right-0 w-80 h-80 bg-sunrise-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-0 w-96 h-96 bg-sky-200/20 rounded-full blur-3xl" />

        <div className="container-wide relative">
          <div className="text-center mb-14">
            <p className="text-sunrise-600 text-sm tracking-[0.25em] uppercase mb-4 font-medium">
              {getBlurbValue(blurbs, 'blurb_services_additional_eyebrow', 'More Experiences')}
            </p>
            <h2 className="heading-2 text-earth-900">
              {getBlurbValue(blurbs, 'blurb_services_additional_headline', 'Additional Services')}
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {otherServices.map((service) => (
              <div
                key={service.id}
                id={service.slug}
                className="card bg-white group scroll-mt-24 p-0 overflow-hidden"
              >
                {/* Image Header */}
                <div className="relative h-52 w-full overflow-hidden">
                  {service.image && !service.image.includes('placeholder') ? (
                    <Image
                      src={service.image}
                      alt={service.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-sunrise-400 via-sunrise-500 to-sunrise-700 flex items-center justify-center group-hover:scale-105 transition-transform duration-500 ease-out">
                      <svg
                        viewBox="0 0 200 260"
                        className="w-20 h-28 text-white/25"
                        fill="currentColor"
                      >
                        <ellipse cx="100" cy="90" rx="80" ry="90" />
                        <path d="M50 175 L60 185 L100 220 L140 185 L150 175" fill="none" stroke="currentColor" strokeWidth="4" />
                        <rect x="70" y="220" width="60" height="35" rx="4" />
                      </svg>
                    </div>
                  )}
                  {/* Strong gradient overlay for text readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                </div>

                {/* Content */}
                <div className="p-6">
                  {/* Service name and tagline */}
                  <div className="mb-4">
                    <h3 className="heading-4 text-earth-900 mb-1">{service.name}</h3>
                    <p className="text-sunrise-600 text-sm font-medium">{service.tagline}</p>
                  </div>

                  <p className="text-body text-earth-600 mb-6">
                    {service.description}
                  </p>

                  {/* Includes */}
                  <div className="mb-6">
                    <p className="text-xs font-semibold text-earth-500 uppercase tracking-wider mb-3">
                      Includes
                    </p>
                    <ul className="space-y-2">
                      {service.includes.slice(0, 4).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-earth-700">
                          <svg className="w-4 h-4 text-sunrise-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Price & CTA */}
                  <div className="flex items-center justify-between pt-6 border-t border-earth-100">
                    <div>
                      {service.price > 0 ? (
                        <>
                          <p className="text-2xl font-heading text-earth-900">{formatPrice(service.price)}</p>
                          {service.priceNote && (
                            <p className="text-xs text-earth-500">{service.priceNote}</p>
                          )}
                        </>
                      ) : (
                        <p className="text-sm text-earth-600 font-medium">{service.priceNote}</p>
                      )}
                    </div>
                    <a
                      href={service.price > 0 ? service.bookingUrl : '/contact'}
                      target={service.price > 0 ? '_blank' : undefined}
                      rel={service.price > 0 ? 'noopener noreferrer' : undefined}
                      className="btn-secondary text-sm py-2.5 px-5"
                    >
                      {service.price > 0 ? 'Book Now' : 'Contact Us'}
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What to Expect */}
      <section className="section-padding bg-white relative overflow-hidden">
        {/* Subtle decorative elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-px bg-gradient-to-r from-transparent via-sunrise-200 to-transparent" />

        <div className="container-wide">
          <div className="text-center mb-14">
            <p className="text-sunrise-600 text-sm tracking-[0.25em] uppercase mb-4 font-medium">
              {getBlurbValue(blurbs, 'blurb_services_expect_eyebrow', 'Your Experience')}
            </p>
            <h2 className="heading-2 text-earth-900 mb-4">
              {getBlurbValue(blurbs, 'blurb_services_expect_headline', 'What to Expect')}
            </h2>
            <p className="text-body text-earth-600 max-w-2xl mx-auto">
              {getBlurbValue(blurbs, 'blurb_services_expect_description', 'From arrival to champagne toast, here\'s how your balloon adventure unfolds.')}
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <div className="space-y-8">
              {[
                {
                  step: '1',
                  title: getBlurbValue(blurbs, 'blurb_services_expect_step1_title', 'Arrival & Briefing'),
                  time: getBlurbValue(blurbs, 'blurb_services_expect_step1_time', '45 min before sunrise'),
                  description: getBlurbValue(blurbs, 'blurb_services_expect_step1_description', 'Meet your pilot at the designated launch site. You\'ll receive a safety briefing and learn about the flight ahead.'),
                },
                {
                  step: '2',
                  title: getBlurbValue(blurbs, 'blurb_services_expect_step2_title', 'Inflation & Launch'),
                  time: getBlurbValue(blurbs, 'blurb_services_expect_step2_time', '30 minutes'),
                  description: getBlurbValue(blurbs, 'blurb_services_expect_step2_description', 'Watch (and help if you\'d like!) as the balloon inflates. It\'s a fascinating process that many guests love. Then, climb aboard for a gentle liftoff.'),
                },
                {
                  step: '3',
                  title: getBlurbValue(blurbs, 'blurb_services_expect_step3_title', 'The Flight'),
                  time: getBlurbValue(blurbs, 'blurb_services_expect_step3_time', '~1 hour'),
                  description: getBlurbValue(blurbs, 'blurb_services_expect_step3_description', 'Float peacefully above Utah\'s landscapes. Your pilot will navigate different altitudes, point out landmarks, and ensure you get the best views.'),
                },
                {
                  step: '4',
                  title: getBlurbValue(blurbs, 'blurb_services_expect_step4_title', 'Landing & Celebration'),
                  time: getBlurbValue(blurbs, 'blurb_services_expect_step4_time', '30 minutes'),
                  description: getBlurbValue(blurbs, 'blurb_services_expect_step4_description', 'Touch down softly, help pack up if you wish, then enjoy the traditional champagne toast celebrating your adventure.'),
                },
              ].map((item, idx) => (
                <div key={idx} className="flex gap-6">
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-sunrise-400 to-sunrise-600 text-white flex items-center justify-center font-heading text-xl shadow-lg shadow-sunrise-500/25">
                      {item.step}
                    </div>
                    {idx < 3 && (
                      <div className="w-0.5 flex-1 bg-gradient-to-b from-sunrise-300 to-sunrise-100 my-2" />
                    )}
                  </div>
                  <div className="flex-1 pb-8">
                    <div className="flex flex-wrap items-baseline gap-3 mb-2">
                      <h3 className="heading-4 text-earth-900">{item.title}</h3>
                      <span className="text-sm text-sunrise-600 font-medium">{item.time}</span>
                    </div>
                    <p className="text-body text-earth-600">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTABanner booking={booking} contact={contact} blurbs={blurbs} />
    </>
  );
}
