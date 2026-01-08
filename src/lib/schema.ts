// ========================================
// Salt Lake Soaring - JSON-LD Schema Utilities
// ========================================

import { COMPANY, META, SOCIAL, IMAGES } from '@/lib/constants';
import type { FAQCategory } from '@/types';

// ========================================
// Types
// ========================================

type WithContext<T> = T & { '@context': 'https://schema.org' };

// ========================================
// Organization Schema
// ========================================

export function generateOrganizationSchema(): WithContext<Record<string, unknown>> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: COMPANY.name,
    legalName: COMPANY.legalName,
    url: META.url,
    logo: `${META.url}${IMAGES.logo}`,
    description: COMPANY.description,
    foundingDate: COMPANY.foundedYear.toString(),
    sameAs: [
      SOCIAL.facebook,
      SOCIAL.instagram,
      SOCIAL.youtube,
      SOCIAL.tripadvisor,
      SOCIAL.tiktok,
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: COMPANY.phone,
      contactType: 'reservations',
      email: COMPANY.email,
      availableLanguage: 'English',
    },
  };
}

// ========================================
// LocalBusiness Schema
// ========================================

export function generateLocalBusinessSchema(): WithContext<Record<string, unknown>> {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${META.url}/#business`,
    name: COMPANY.name,
    description: META.description,
    url: META.url,
    telephone: COMPANY.phone,
    email: COMPANY.email,
    image: `${META.url}${IMAGES.logo}`,
    logo: `${META.url}${IMAGES.logo}`,
    priceRange: '$$$',
    currenciesAccepted: 'USD',
    paymentAccepted: 'Cash, Credit Card',
    address: {
      '@type': 'PostalAddress',
      addressLocality: COMPANY.address.city,
      addressRegion: COMPANY.address.stateAbbr,
      addressCountry: 'US',
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      description: 'By appointment only - flights scheduled at sunrise and sunset',
    },
    areaServed: [
      {
        '@type': 'City',
        name: 'Salt Lake City',
        containedInPlace: { '@type': 'State', name: 'Utah' },
      },
      {
        '@type': 'City',
        name: 'Park City',
        containedInPlace: { '@type': 'State', name: 'Utah' },
      },
      {
        '@type': 'City',
        name: 'Ogden',
        containedInPlace: { '@type': 'State', name: 'Utah' },
      },
      {
        '@type': 'City',
        name: 'Eden',
        containedInPlace: { '@type': 'State', name: 'Utah' },
      },
      {
        '@type': 'City',
        name: 'Layton',
        containedInPlace: { '@type': 'State', name: 'Utah' },
      },
      {
        '@type': 'City',
        name: 'American Fork',
        containedInPlace: { '@type': 'State', name: 'Utah' },
      },
    ],
    sameAs: [
      SOCIAL.facebook,
      SOCIAL.instagram,
      SOCIAL.youtube,
      SOCIAL.tripadvisor,
      SOCIAL.tiktok,
    ],
  };
}

// ========================================
// Service Schema
// ========================================

export function generateServiceSchema(): WithContext<Record<string, unknown>> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: 'Hot Air Balloon Rides',
    name: 'Private Hot Air Balloon Flights',
    description: COMPANY.description,
    provider: {
      '@type': 'LocalBusiness',
      name: COMPANY.name,
      url: META.url,
    },
    areaServed: {
      '@type': 'State',
      name: 'Utah',
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Balloon Flight Experiences',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Private Sunrise Flight',
            description: 'Exclusive private hot air balloon flight at sunrise',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Private Sunset Flight',
            description: 'Romantic private hot air balloon flight at sunset',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Group Flight',
            description: 'Shared hot air balloon experience for groups',
          },
        },
      ],
    },
  };
}

// ========================================
// FAQ Schema
// ========================================

export function generateFAQSchema(
  categories: FAQCategory[]
): WithContext<Record<string, unknown>> {
  const allQuestions = categories.flatMap((category) =>
    category.questions.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: q.answer,
      },
    }))
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: allQuestions,
  };
}

// ========================================
// Breadcrumb Schema
// ========================================

export function generateBreadcrumbSchema(
  items: { name: string; url: string }[]
): WithContext<Record<string, unknown>> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

// ========================================
// Website Schema
// ========================================

export function generateWebsiteSchema(): WithContext<Record<string, unknown>> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: COMPANY.name,
    url: META.url,
    description: META.description,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${META.url}/faq?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}
