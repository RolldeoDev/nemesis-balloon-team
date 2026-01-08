// ========================================
// Salt Lake Soaring - Blurbs Configuration
// ========================================
//
// This file defines all editable text blurbs across the website.
// Blurbs are organized by page and section for easy management.
// Each blurb is stored in SiteSettings with the key pattern:
//   blurb_<page>_<section>_<field>
//

// ========================================
// Types
// ========================================

export type BlurbField = {
  key: string;
  label: string;
  type: 'text' | 'textarea';
  placeholder?: string;
  helpText?: string;
  rows?: number; // For textarea type
};

export type BlurbSection = {
  id: string;
  title: string;
  description?: string;
  fields: BlurbField[];
};

export type PageConfig = {
  id: string;
  label: string;
  sections: BlurbSection[];
};

// ========================================
// Page Configurations
// ========================================

export const PAGE_CONFIGS: PageConfig[] = [
  // ----------------------------------------
  // HOME PAGE
  // ----------------------------------------
  {
    id: 'home',
    label: 'Home',
    sections: [
      {
        id: 'hero',
        title: 'Hero Section',
        description: 'The main landing area - first thing visitors see',
        fields: [
          {
            key: 'blurb_home_hero_subheadline',
            label: 'Subheadline',
            type: 'textarea',
            placeholder: 'Experience the magic of a private hot air balloon flight over Utah\'s breathtaking landscapes. Sunrise or sunset—your unforgettable adventure awaits.',
            helpText: 'The descriptive text below the main headline',
            rows: 3,
          },
          {
            key: 'blurb_home_hero_secondary_cta',
            label: 'Secondary CTA Text',
            type: 'text',
            placeholder: 'Discover the Experience',
            helpText: 'Text for the secondary button that scrolls to content',
          },
          {
            key: 'blurb_home_hero_trust_1',
            label: 'Trust Badge 1',
            type: 'text',
            placeholder: 'FAA Certified Pilots',
          },
          {
            key: 'blurb_home_hero_trust_2',
            label: 'Trust Badge 2',
            type: 'text',
            placeholder: '100% Safety Record',
          },
          {
            key: 'blurb_home_hero_trust_3',
            label: 'Trust Badge 3',
            type: 'text',
            placeholder: 'Private Flights Only',
          },
        ],
      },
      {
        id: 'about_preview',
        title: 'About Preview Section',
        description: 'Introduces the pilots on the homepage',
        fields: [
          {
            key: 'blurb_home_about_eyebrow',
            label: 'Eyebrow Text',
            type: 'text',
            placeholder: 'Meet Your Pilots',
            helpText: 'Small uppercase text above the headline',
          },
          {
            key: 'blurb_home_about_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'Experienced Hands, Passionate Hearts',
            helpText: 'Main section headline (use | for line break)',
          },
          {
            key: 'blurb_home_about_description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'Our FAA-certified pilots bring decades of experience and an unwavering commitment to safety. With military backgrounds and perfect safety records, you\'re in the most capable hands in Utah.',
            rows: 4,
          },
          {
            key: 'blurb_home_about_experience_badge',
            label: 'Experience Badge Text',
            type: 'text',
            placeholder: 'Years of combined aviation experience',
            helpText: 'Text below the "30+" in the floating badge',
          },
        ],
      },
      {
        id: 'locations',
        title: 'Locations Section',
        description: 'Showcases where flights are available',
        fields: [
          {
            key: 'blurb_home_locations_eyebrow',
            label: 'Eyebrow Text',
            type: 'text',
            placeholder: 'Where We Fly',
          },
          {
            key: 'blurb_home_locations_headline',
            label: 'Headline',
            type: 'text',
            placeholder: '45+ Launch Locations Across Utah',
          },
          {
            key: 'blurb_home_locations_description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'From Park City\'s mountain vistas to the peaceful Ogden Valley, we offer flights across Utah\'s most beautiful landscapes.',
            rows: 3,
          },
          {
            key: 'blurb_home_locations_cta',
            label: 'Bottom CTA Text',
            type: 'text',
            placeholder: 'Don\'t see your preferred location? Contact us to discuss options.',
          },
        ],
      },
      {
        id: 'faq_preview',
        title: 'FAQ Preview Section',
        description: 'Quick FAQ highlights on homepage',
        fields: [
          {
            key: 'blurb_home_faq_eyebrow',
            label: 'Eyebrow Text',
            type: 'text',
            placeholder: 'Questions?',
          },
          {
            key: 'blurb_home_faq_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'We\'ve Got Answers',
          },
          {
            key: 'blurb_home_faq_description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'Whether you\'re curious about safety, what to wear, or how ballooning works, our comprehensive FAQ has you covered.',
            rows: 3,
          },
          {
            key: 'blurb_home_faq_card1_q',
            label: 'FAQ Card 1 Question',
            type: 'text',
            placeholder: 'Is it safe?',
          },
          {
            key: 'blurb_home_faq_card1_a',
            label: 'FAQ Card 1 Answer',
            type: 'text',
            placeholder: '100% safety record with FAA-certified pilots',
          },
          {
            key: 'blurb_home_faq_card2_q',
            label: 'FAQ Card 2 Question',
            type: 'text',
            placeholder: 'What if weather is bad?',
          },
          {
            key: 'blurb_home_faq_card2_a',
            label: 'FAQ Card 2 Answer',
            type: 'text',
            placeholder: 'Free rescheduling with no hassle',
          },
          {
            key: 'blurb_home_faq_card3_q',
            label: 'FAQ Card 3 Question',
            type: 'text',
            placeholder: 'Can I bring my camera?',
          },
          {
            key: 'blurb_home_faq_card3_a',
            label: 'FAQ Card 3 Answer',
            type: 'text',
            placeholder: 'Absolutely! Capture every moment',
          },
        ],
      },
    ],
  },

  // ----------------------------------------
  // ABOUT PAGE
  // ----------------------------------------
  {
    id: 'about',
    label: 'About',
    sections: [
      {
        id: 'hero',
        title: 'Hero Section',
        description: 'About page introduction',
        fields: [
          {
            key: 'blurb_about_hero_eyebrow',
            label: 'Eyebrow Text',
            type: 'text',
            placeholder: 'About Us',
          },
          {
            key: 'blurb_about_hero_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'Passion for Flight, Commitment to Safety',
            helpText: 'Use | for line break if needed',
          },
          {
            key: 'blurb_about_hero_description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'Salt Lake Soaring brings together decades of aviation expertise and an unwavering passion for sharing the magic of balloon flight. Our partnership with Nemesis Balloon Team ensures every flight is safe, memorable, and truly extraordinary.',
            rows: 4,
          },
        ],
      },
      {
        id: 'partnership',
        title: 'Partnership Section',
        description: 'Utah Balloon Flights partnership highlight',
        fields: [
          {
            key: 'blurb_about_partnership_eyebrow',
            label: 'Eyebrow Text',
            type: 'text',
            placeholder: 'Our Partner',
          },
          {
            key: 'blurb_about_partnership_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'Partnering with Utah Balloon Flights',
          },
          {
            key: 'blurb_about_partnership_description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'Partnering with Utah Balloon Flights to provide the best quality rides in Utah! For the last three years, we\'ve been partnered with UBF to help connect people with their dream of riding through the crisp morning air with unbeatable views!',
            rows: 4,
          },
        ],
      },
      {
        id: 'story',
        title: 'Our Story Section',
        description: 'Company narrative and history',
        fields: [
          {
            key: 'blurb_about_story_eyebrow',
            label: 'Eyebrow Text',
            type: 'text',
            placeholder: 'Our Story',
          },
          {
            key: 'blurb_about_story_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'Born from a Love of the Sky',
          },
          {
            key: 'blurb_about_story_paragraph1',
            label: 'Paragraph 1',
            type: 'textarea',
            placeholder: 'Hot air ballooning isn\'t just what we do—it\'s who we are. Our team has been captivated by the art of flight since childhood, with combined experience spanning over three decades.',
            rows: 4,
          },
          {
            key: 'blurb_about_story_paragraph2',
            label: 'Paragraph 2',
            type: 'textarea',
            placeholder: 'What started as a personal passion has grown into a mission: sharing the indescribable feeling of floating peacefully above Utah\'s stunning landscapes with others. There\'s something magical about watching the world wake up from a hot air balloon, and we believe everyone deserves to experience it.',
            rows: 5,
          },
          {
            key: 'blurb_about_story_paragraph3',
            label: 'Paragraph 3',
            type: 'textarea',
            placeholder: 'Today, as part of the Nemesis Balloon Team family, we operate with the highest standards of safety, professionalism, and genuine care for every passenger who trusts us with their adventure.',
            rows: 4,
          },
        ],
      },
      {
        id: 'pilots',
        title: 'Pilots Section',
        description: 'Section header for team members',
        fields: [
          {
            key: 'blurb_about_pilots_eyebrow',
            label: 'Eyebrow Text',
            type: 'text',
            placeholder: 'Your Pilots',
          },
          {
            key: 'blurb_about_pilots_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'Meet the Team',
          },
          {
            key: 'blurb_about_pilots_description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'Our FAA-certified pilots bring military precision, decades of experience, and genuine passion to every flight.',
            rows: 3,
          },
        ],
      },
      {
        id: 'fleet',
        title: 'Fleet Section',
        description: 'Section header for balloons',
        fields: [
          {
            key: 'blurb_about_fleet_eyebrow',
            label: 'Eyebrow Text',
            type: 'text',
            placeholder: 'Our Fleet',
          },
          {
            key: 'blurb_about_fleet_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'Meet the Balloons',
          },
          {
            key: 'blurb_about_fleet_description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'Each balloon in our fleet has its own personality and story. Get to know the aircraft that will carry you through Utah\'s skies.',
            rows: 3,
          },
        ],
      },
      {
        id: 'safety',
        title: 'Safety Section',
        description: 'Safety commitment messaging',
        fields: [
          {
            key: 'blurb_about_safety_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'Safety is Non-Negotiable',
          },
          {
            key: 'blurb_about_safety_description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'With 100% safety records and FAA certification, our pilots never compromise on safety. We only fly in optimal conditions, maintain our equipment meticulously, and follow rigorous pre-flight procedures for every single flight.',
            rows: 4,
          },
          {
            key: 'blurb_about_safety_stat1_value',
            label: 'Stat 1 Value',
            type: 'text',
            placeholder: '100%',
          },
          {
            key: 'blurb_about_safety_stat1_label',
            label: 'Stat 1 Label',
            type: 'text',
            placeholder: 'Safety Record',
          },
          {
            key: 'blurb_about_safety_stat2_value',
            label: 'Stat 2 Value',
            type: 'text',
            placeholder: 'FAA',
          },
          {
            key: 'blurb_about_safety_stat2_label',
            label: 'Stat 2 Label',
            type: 'text',
            placeholder: 'Certified Pilots',
          },
          {
            key: 'blurb_about_safety_stat3_value',
            label: 'Stat 3 Value',
            type: 'text',
            placeholder: '24/7',
          },
          {
            key: 'blurb_about_safety_stat3_label',
            label: 'Stat 3 Label',
            type: 'text',
            placeholder: 'Weather Monitoring',
          },
        ],
      },
    ],
  },

  // ----------------------------------------
  // SERVICES PAGE
  // ----------------------------------------
  {
    id: 'services',
    label: 'Services',
    sections: [
      {
        id: 'hero',
        title: 'Hero Section',
        description: 'Services page introduction',
        fields: [
          {
            key: 'blurb_services_hero_eyebrow',
            label: 'Eyebrow Text',
            type: 'text',
            placeholder: 'Our Services',
          },
          {
            key: 'blurb_services_hero_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'Choose Your Adventure',
            helpText: 'Use | for line break if needed',
          },
          {
            key: 'blurb_services_hero_description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'From intimate private flights to corporate events, we offer experiences tailored to create unforgettable memories above Utah\'s stunning landscapes.',
            rows: 3,
          },
        ],
      },
      {
        id: 'featured',
        title: 'Featured Service Section',
        description: 'Header for the main featured service',
        fields: [
          {
            key: 'blurb_services_featured_badge',
            label: 'Featured Badge Text',
            type: 'text',
            placeholder: 'Most Popular Experience',
          },
        ],
      },
      {
        id: 'additional',
        title: 'Additional Services Section',
        description: 'Header for other services',
        fields: [
          {
            key: 'blurb_services_additional_eyebrow',
            label: 'Eyebrow Text',
            type: 'text',
            placeholder: 'More Experiences',
          },
          {
            key: 'blurb_services_additional_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'Additional Services',
          },
        ],
      },
      {
        id: 'expect',
        title: 'What to Expect Section',
        description: 'The flight experience walkthrough',
        fields: [
          {
            key: 'blurb_services_expect_eyebrow',
            label: 'Eyebrow Text',
            type: 'text',
            placeholder: 'Your Experience',
          },
          {
            key: 'blurb_services_expect_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'What to Expect',
          },
          {
            key: 'blurb_services_expect_description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'From arrival to champagne toast, here\'s how your balloon adventure unfolds.',
            rows: 2,
          },
          {
            key: 'blurb_services_expect_step1_title',
            label: 'Step 1 Title',
            type: 'text',
            placeholder: 'Arrival & Briefing',
          },
          {
            key: 'blurb_services_expect_step1_time',
            label: 'Step 1 Time',
            type: 'text',
            placeholder: '45 min before sunrise',
          },
          {
            key: 'blurb_services_expect_step1_description',
            label: 'Step 1 Description',
            type: 'textarea',
            placeholder: 'Meet your pilot at the designated launch site. You\'ll receive a safety briefing and learn about the flight ahead.',
            rows: 3,
          },
          {
            key: 'blurb_services_expect_step2_title',
            label: 'Step 2 Title',
            type: 'text',
            placeholder: 'Inflation & Launch',
          },
          {
            key: 'blurb_services_expect_step2_time',
            label: 'Step 2 Time',
            type: 'text',
            placeholder: '30 minutes',
          },
          {
            key: 'blurb_services_expect_step2_description',
            label: 'Step 2 Description',
            type: 'textarea',
            placeholder: 'Watch (and help if you\'d like!) as the balloon inflates. It\'s a fascinating process that many guests love. Then, climb aboard for a gentle liftoff.',
            rows: 3,
          },
          {
            key: 'blurb_services_expect_step3_title',
            label: 'Step 3 Title',
            type: 'text',
            placeholder: 'The Flight',
          },
          {
            key: 'blurb_services_expect_step3_time',
            label: 'Step 3 Time',
            type: 'text',
            placeholder: '~1 hour',
          },
          {
            key: 'blurb_services_expect_step3_description',
            label: 'Step 3 Description',
            type: 'textarea',
            placeholder: 'Float peacefully above Utah\'s landscapes. Your pilot will navigate different altitudes, point out landmarks, and ensure you get the best views.',
            rows: 3,
          },
          {
            key: 'blurb_services_expect_step4_title',
            label: 'Step 4 Title',
            type: 'text',
            placeholder: 'Landing & Celebration',
          },
          {
            key: 'blurb_services_expect_step4_time',
            label: 'Step 4 Time',
            type: 'text',
            placeholder: '30 minutes',
          },
          {
            key: 'blurb_services_expect_step4_description',
            label: 'Step 4 Description',
            type: 'textarea',
            placeholder: 'Touch down softly, help pack up if you wish, then enjoy the traditional champagne toast celebrating your adventure.',
            rows: 3,
          },
        ],
      },
    ],
  },

  // ----------------------------------------
  // FAQ PAGE
  // ----------------------------------------
  {
    id: 'faq',
    label: 'FAQ',
    sections: [
      {
        id: 'hero',
        title: 'Hero Section',
        description: 'FAQ page introduction',
        fields: [
          {
            key: 'blurb_faq_hero_eyebrow',
            label: 'Eyebrow Text',
            type: 'text',
            placeholder: 'FAQ',
          },
          {
            key: 'blurb_faq_hero_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'Your Questions, Answered',
            helpText: 'Use | for line break if needed',
          },
          {
            key: 'blurb_faq_hero_description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'Everything you need to know about hot air balloon flights with Salt Lake Soaring. Can\'t find what you\'re looking for? We\'re just a call away.',
            rows: 3,
          },
        ],
      },
      {
        id: 'contact',
        title: 'Still Have Questions Section',
        description: 'Bottom CTA section',
        fields: [
          {
            key: 'blurb_faq_contact_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'Still Have Questions?',
          },
          {
            key: 'blurb_faq_contact_description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'We\'re here to help! Reach out directly and we\'ll be happy to answer any questions you have about your balloon adventure.',
            rows: 3,
          },
        ],
      },
    ],
  },

  // ----------------------------------------
  // CTA SECTIONS (Global)
  // ----------------------------------------
  {
    id: 'cta',
    label: 'CTAs',
    sections: [
      {
        id: 'default',
        title: 'Default CTA Banner',
        description: 'Used on multiple pages as the main call-to-action',
        fields: [
          {
            key: 'blurb_cta_default_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'Ready to Rise Above?',
          },
          {
            key: 'blurb_cta_default_description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'Book your private balloon flight today and create memories that will last a lifetime.',
            rows: 2,
          },
          {
            key: 'blurb_cta_default_trust_note',
            label: 'Trust Note',
            type: 'text',
            placeholder: 'No booking fees * Free rescheduling for weather * 100% satisfaction guarantee',
            helpText: 'Small text below the CTA buttons',
          },
        ],
      },
      {
        id: 'about',
        title: 'About Page CTA',
        description: 'CTA specific to the About page',
        fields: [
          {
            key: 'blurb_cta_about_headline',
            label: 'Headline',
            type: 'text',
            placeholder: 'Ready to Fly With Us?',
          },
          {
            key: 'blurb_cta_about_description',
            label: 'Description',
            type: 'textarea',
            placeholder: 'Join the hundreds of adventurers who have trusted us with their balloon experience.',
            rows: 2,
          },
        ],
      },
    ],
  },
];

// ========================================
// Default Values
// ========================================

// Generate a flat map of all blurb keys to their default values (placeholders)
export const BLURB_DEFAULTS: Record<string, string> = {};

PAGE_CONFIGS.forEach(page => {
  page.sections.forEach(section => {
    section.fields.forEach(field => {
      if (field.placeholder) {
        BLURB_DEFAULTS[field.key] = field.placeholder;
      }
    });
  });
});

// ========================================
// Utility Functions
// ========================================

/**
 * Get all blurb keys as a flat array
 */
export function getAllBlurbKeys(): string[] {
  const keys: string[] = [];
  PAGE_CONFIGS.forEach(page => {
    page.sections.forEach(section => {
      section.fields.forEach(field => {
        keys.push(field.key);
      });
    });
  });
  return keys;
}

/**
 * Get blurb keys for a specific page
 */
export function getPageBlurbKeys(pageId: string): string[] {
  const page = PAGE_CONFIGS.find(p => p.id === pageId);
  if (!page) return [];

  const keys: string[] = [];
  page.sections.forEach(section => {
    section.fields.forEach(field => {
      keys.push(field.key);
    });
  });
  return keys;
}

/**
 * Get the total count of blurb fields
 */
export function getTotalBlurbCount(): number {
  let count = 0;
  PAGE_CONFIGS.forEach(page => {
    page.sections.forEach(section => {
      count += section.fields.length;
    });
  });
  return count;
}

/**
 * Get a blurb value with proper handling of hidden blurbs
 * Hidden blurbs return empty string from getBlurbs(), and this respects that.
 * Only falls back to the provided default if the key doesn't exist at all.
 *
 * Usage: getBlurbValue(blurbs, 'blurb_home_hero_subheadline', 'Default text')
 *
 * @param blurbs - The blurbs object from getCachedBlurbs()
 * @param key - The blurb key
 * @param defaultValue - Fallback value (only used if key is not in blurbs object)
 * @returns The blurb value, empty string for hidden blurbs, or default if key doesn't exist
 */
export function getBlurbValue(
  blurbs: Record<string, string>,
  key: string,
  defaultValue: string = ''
): string {
  // If the key exists in blurbs (including empty string for hidden), use that value
  // Only fall back to default if the key doesn't exist at all
  return key in blurbs ? blurbs[key] : (BLURB_DEFAULTS[key] ?? defaultValue);
}
