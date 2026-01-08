export const revalidate = 3600; // 1 hour fallback (cache invalidation handles immediate updates)

import type { Metadata } from 'next';
import Link from 'next/link';
import { getCachedFAQs } from '@/lib/services/faq';
import Accordion from '@/components/ui/Accordion';
import JsonLd from '@/components/seo/JsonLd';
import { generateFAQSchema } from '@/lib/schema';
import { getCachedBookingSettings, getCachedContactSettings, getCachedBlurbs } from '@/lib/services/settings';
import CTABanner from '@/components/sections/CTABanner';
import { getBlurbValue } from '@/lib/config/blurbs';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description: 'Find answers to common questions about hot air balloon rides with Salt Lake Soaring. Safety, weather, pricing, and what to expect.',
  alternates: {
    canonical: '/faq',
  },
};

const categoryIcons: Record<string, React.ReactNode> = {
  shield: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  info: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  shirt: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
    </svg>
  ),
  accessibility: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  cloud: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
    </svg>
  ),
  clipboard: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  ),
  sparkle: (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  ),
};

export default async function FAQPage() {
  const [faqCategories, booking, contact, blurbs] = await Promise.all([
    getCachedFAQs(),
    getCachedBookingSettings(),
    getCachedContactSettings(),
    getCachedBlurbs(),
  ]);

  // Generate FAQ structured data for rich results
  const faqSchema = generateFAQSchema(faqCategories);

  return (
    <>
      {/* FAQ Schema for rich results */}
      <JsonLd data={faqSchema} />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 bg-sunrise-gradient overflow-hidden">
        <div className="absolute top-20 right-0 w-72 h-72 bg-sunrise-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-sky-200/30 rounded-full blur-3xl" />

        <div className="container-wide relative">
          <div className="max-w-3xl">
            <p className="text-sunrise-600 text-sm tracking-[0.2em] uppercase mb-4">
              {getBlurbValue(blurbs, 'blurb_faq_hero_eyebrow', 'FAQ')}
            </p>
            <h1 className="heading-display text-earth-900 mb-6">
              {getBlurbValue(blurbs, 'blurb_faq_hero_headline', 'Your Questions,|Answered').split('|').map((part, i) => (
                i === 0 ? <span key={i}>{part.trim()}<br /></span> : <span key={i} className="text-sunrise-600">{part.trim()}</span>
              ))}
            </h1>
            <p className="text-body-lg text-earth-600">
              {getBlurbValue(blurbs, 'blurb_faq_hero_description', "Everything you need to know about hot air balloon flights with Salt Lake Soaring. Can't find what you're looking for? We're just a call away.")}
            </p>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-6 bg-white border-b border-earth-200 sticky top-[72px] z-30">
        <div className="container-wide">
          <div className="flex items-center gap-3 overflow-x-auto pb-2 -mb-2 scrollbar-hide">
            <span className="text-sm text-earth-500 flex-shrink-0">Jump to:</span>
            {faqCategories.map((category) => (
              <a
                key={category.id}
                href={`#${category.slug}`}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-earth-100 text-earth-700 text-sm font-medium whitespace-nowrap hover:bg-sunrise-100 hover:text-sunrise-700 transition-colors"
              >
                {categoryIcons[category.icon]}
                <span>{category.name}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Categories */}
      <section className="section-padding bg-white">
        <div className="container-wide">
          <div className="max-w-4xl mx-auto">
            {faqCategories.map((category, catIdx) => (
              <div
                key={category.id}
                id={category.slug}
                className="scroll-mt-32 mb-16 last:mb-0"
              >
                {/* Category Header */}
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-sunrise-100 text-sunrise-600 flex items-center justify-center">
                    {categoryIcons[category.icon]}
                  </div>
                  <div>
                    <h2 className="heading-3 text-earth-900">{category.name}</h2>
                    <p className="text-sm text-earth-500">{category.description}</p>
                  </div>
                </div>

                {/* Questions */}
                <div className="bg-earth-50 rounded-2xl px-6">
                  {category.questions.map((question, qIdx) => (
                    <Accordion
                      key={question.id}
                      title={question.question}
                      defaultOpen={catIdx === 0 && qIdx === 0}
                    >
                      <p className="text-body">{question.answer}</p>
                    </Accordion>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Still Have Questions */}
      <section className="section-padding bg-earth-50">
        <div className="container-wide">
          <div className="max-w-2xl mx-auto text-center">
            <div className="w-16 h-16 rounded-full bg-sunrise-100 text-sunrise-600 flex items-center justify-center mx-auto mb-6">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>

            <h2 className="heading-2 text-earth-900 mb-4">
              {getBlurbValue(blurbs, 'blurb_faq_contact_headline', 'Still Have Questions?')}
            </h2>
            <p className="text-body-lg text-earth-600 mb-8">
              {getBlurbValue(blurbs, 'blurb_faq_contact_description', "We're here to help! Reach out directly and we'll be happy to answer any questions you have about your balloon adventure.")}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href={contact.phoneLink}
                className="btn-primary"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>Call {contact.phoneFormatted}</span>
              </a>
              <Link href="/contact" className="btn-secondary">
                <span>Send a Message</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTABanner booking={booking} contact={contact} variant="secondary" blurbs={blurbs} />
    </>
  );
}
