export const revalidate = 3600; // 1 hour fallback (cache invalidation handles immediate updates)

import type { Metadata } from 'next';
import Hero from '@/components/sections/Hero';
import { META } from '@/lib/constants';
import { getBlurbValue } from '@/lib/config/blurbs';

export const metadata: Metadata = {
  alternates: {
    canonical: META.url,
  },
};
import TrustIndicators from '@/components/sections/TrustIndicators';
import ServicesPreview from '@/components/sections/ServicesPreview';
import Testimonials from '@/components/sections/Testimonials';
import CTABanner from '@/components/sections/CTABanner';
import Link from 'next/link';
import Image from 'next/image';
import { getCachedTestimonials } from '@/lib/services/testimonials';
import { getCachedPilots } from '@/lib/services/pilots';
import { getCachedServices } from '@/lib/services/services';
import { getCachedHeroImageUrl, getCachedBookingSettings, getCachedContactSettings, getCachedLocations, getCachedBlurbs, getCachedCompanySettings } from '@/lib/services/settings';

export default async function Home() {
  const [testimonials, teamMembers, services, heroImageUrl, booking, contact, locations, blurbs, company] = await Promise.all([
    getCachedTestimonials(),
    getCachedPilots(),
    getCachedServices(),
    getCachedHeroImageUrl(),
    getCachedBookingSettings(),
    getCachedContactSettings(),
    getCachedLocations(),
    getCachedBlurbs(),
    getCachedCompanySettings(),
  ]);

  // Get featured pilot for large display, or fallback to first pilot
  const featuredPilot = teamMembers.find(m => m.featured) || teamMembers[0];
  // Get non-featured pilots for small cards (exclude featured, take first 2)
  const secondaryPilots = teamMembers
    .filter(p => p.id !== featuredPilot?.id)
    .slice(0, 2);

  return (
    <>
      {/* Hero Section */}
      <Hero heroImageUrl={heroImageUrl} blurbs={blurbs} taglineTop={company.taglineTop} taglineBottom={company.taglineBottom} booking={booking} />

      {/* Trust Indicators */}
      <TrustIndicators />

      {/* Services Preview */}
      <ServicesPreview services={services} />

      {/* About Preview */}
      <section className="section-padding bg-white">
        <div className="container-wide">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Image/Visual side */}
            <div className="relative">
              <div className="relative aspect-[4/5] rounded-3xl overflow-hidden">
                {featuredPilot && (
                  <Image
                    src={featuredPilot.photo}
                    alt={`Salt Lake Soaring pilot ${featuredPilot.name}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                )}
                {/* Overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-earth-900/40 via-transparent to-transparent" />
              </div>

              {/* Floating badge */}
              <div className="absolute -bottom-6 -right-6 lg:right-auto lg:-left-6 bg-white rounded-2xl shadow-xl p-6 max-w-[200px]">
                <div className="text-sunrise-500 mb-2">
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <p className="text-2xl font-heading text-earth-900">30+</p>
                <p className="text-sm text-earth-600">Years of combined aviation experience</p>
              </div>
            </div>

            {/* Content side */}
            <div>
              <p className="text-sunrise-600 text-sm tracking-[0.2em] uppercase mb-4">
                {getBlurbValue(blurbs, 'blurb_home_about_eyebrow', 'Meet Your Pilots')}
              </p>
              <h2 className="heading-1 text-earth-900 mb-6">
                {getBlurbValue(blurbs, 'blurb_home_about_headline', 'Experienced Hands, Passionate Hearts').split('|').map((part, i) => (
                  i === 0 ? <span key={i}>{part.trim()}<br /></span> : <span key={i} className="text-sunrise-600">{part.trim()}</span>
                ))}
              </h2>
              <p className="text-body-lg text-earth-600 mb-6">
                {getBlurbValue(blurbs, 'blurb_home_about_description', 'Our FAA-certified pilots bring decades of experience and an unwavering commitment to safety. With military backgrounds and perfect safety records, you\'re in the most capable hands in Utah.')}
              </p>

              {/* Pilots preview */}
              <div className="space-y-4 mb-8">
                {secondaryPilots.map((member) => (
                  <div key={member.id} className="flex items-center gap-4 p-4 bg-earth-50 rounded-xl">
                    <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 border-2 border-sunrise-200">
                      <Image
                        src={member.photo}
                        alt={member.name}
                        width={56}
                        height={56}
                        className="object-cover w-full h-full"
                      />
                    </div>
                    <div>
                      <p className="font-medium text-earth-900">{member.name}</p>
                      <p className="text-sm text-earth-500">{member.title}</p>
                    </div>
                  </div>
                ))}
                {teamMembers.length > 3 && (
                  <div className="flex items-center gap-4 p-4 bg-sunrise-50 rounded-xl">
                    <div className="w-14 h-14 rounded-full flex-shrink-0 bg-sunrise-200 flex items-center justify-center">
                      <span className="text-sunrise-700 font-medium text-sm">+{teamMembers.length - 3}</span>
                    </div>
                    <div>
                      <p className="font-medium text-earth-900">And more...</p>
                      <p className="text-sm text-earth-500">Meet our full team</p>
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/about"
                className="btn-secondary"
              >
                <span>Meet the Full Team</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Locations Section */}
      <section className="section-padding bg-earth-50">
        <div className="container-wide">
          <div className="text-center mb-12">
            <p className="text-sunrise-600 text-sm tracking-[0.2em] uppercase mb-4">
              {getBlurbValue(blurbs, 'blurb_home_locations_eyebrow', 'Where We Fly')}
            </p>
            <h2 className="heading-2 text-earth-900 mb-4">
              {getBlurbValue(blurbs, 'blurb_home_locations_headline', '45+ Launch Locations Across Utah')}
            </h2>
            <p className="text-body text-earth-600 max-w-2xl mx-auto">
              {getBlurbValue(blurbs, 'blurb_home_locations_description', 'From Park City\'s mountain vistas to the peaceful Ogden Valley, we offer flights across Utah\'s most beautiful landscapes.')}
            </p>
          </div>

          {/* Location tags */}
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {locations.slice(0, 6).map((location) => (
              <div
                key={location.id}
                className="px-5 py-3 bg-white rounded-full border border-earth-200 text-earth-700 hover:border-sunrise-300 hover:text-sunrise-700 transition-colors cursor-default"
              >
                <span className="text-sm font-medium">{location.name}</span>
              </div>
            ))}
            {locations.length > 6 && (
              <div className="px-5 py-3 bg-sunrise-100 rounded-full text-sunrise-700">
                <span className="text-sm font-medium">+ {locations.length - 6} more</span>
              </div>
            )}
          </div>

          <p className="text-center text-sm text-earth-500">
            Don&apos;t see your preferred location? <Link href="/contact" className="text-sunrise-600 hover:underline">Contact us</Link> to discuss options.
          </p>
        </div>
      </section>

      {/* Testimonials */}
      <Testimonials testimonials={testimonials} />

      {/* FAQ Preview */}
      <section className="section-padding bg-sunrise-gradient">
        <div className="container-wide">
          <div className="text-center mb-12">
            <p className="text-sunrise-600 text-sm tracking-[0.2em] uppercase mb-4">
              {getBlurbValue(blurbs, 'blurb_home_faq_eyebrow', 'Questions?')}
            </p>
            <h2 className="heading-2 text-earth-900 mb-4">
              {getBlurbValue(blurbs, 'blurb_home_faq_headline', 'We\'ve Got Answers')}
            </h2>
            <p className="text-body text-earth-600 max-w-xl mx-auto">
              {getBlurbValue(blurbs, 'blurb_home_faq_description', 'Whether you\'re curious about safety, what to wear, or how ballooning works, our comprehensive FAQ has you covered.')}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto mb-10">
            {[
              { q: getBlurbValue(blurbs, 'blurb_home_faq_card1_q', 'Is it safe?'), a: getBlurbValue(blurbs, 'blurb_home_faq_card1_a', '100% safety record with FAA-certified pilots'), icon: '🛡️' },
              { q: getBlurbValue(blurbs, 'blurb_home_faq_card2_q', 'What if weather is bad?'), a: getBlurbValue(blurbs, 'blurb_home_faq_card2_a', 'Free rescheduling with no hassle'), icon: '🌤️' },
              { q: getBlurbValue(blurbs, 'blurb_home_faq_card3_q', 'Can I bring my camera?'), a: getBlurbValue(blurbs, 'blurb_home_faq_card3_a', 'Absolutely! Capture every moment'), icon: '📸' },
            ].map((item, idx) => (
              <div key={idx} className="card text-center">
                <span className="text-3xl mb-3 block">{item.icon}</span>
                <p className="font-medium text-earth-900 mb-2">{item.q}</p>
                <p className="text-sm text-earth-600">{item.a}</p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link href="/faq" className="btn-secondary">
              <span>View All FAQs</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <CTABanner booking={booking} contact={contact} blurbs={blurbs} />
    </>
  );
}
