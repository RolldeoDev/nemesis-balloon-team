import type { Metadata } from 'next';
import { Cormorant_Garamond, DM_Sans } from 'next/font/google';
import './globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import JsonLd from '@/components/seo/JsonLd';
import { META, COMPANY } from '@/lib/constants';
import {
  generateOrganizationSchema,
  generateLocalBusinessSchema,
  generateServiceSchema,
  generateWebsiteSchema,
} from '@/lib/schema';
import {
  getCachedCompanySettings,
  getCachedSocialSettings,
  getCachedBookingSettings,
  getCachedContactSettings,
  getCachedLocations,
} from '@/lib/services/settings';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-heading',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(META.url),
  title: {
    default: META.title,
    template: META.titleTemplate,
  },
  description: META.description,
  keywords: [...META.keywords],
  authors: [{ name: COMPANY.name }],
  creator: COMPANY.name,
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: META.url,
    siteName: COMPANY.name,
    title: META.title,
    description: META.description,
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: `${COMPANY.name} - Hot Air Balloon Experience`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: META.title,
    description: META.description,
    images: ['/images/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    // Add these when available
    // google: 'your-google-verification-code',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Fetch all settings in parallel for optimal performance
  const [company, social, booking, contact, locations] = await Promise.all([
    getCachedCompanySettings(),
    getCachedSocialSettings(),
    getCachedBookingSettings(),
    getCachedContactSettings(),
    getCachedLocations(),
  ]);

  // Generate structured data schemas
  const schemas = [
    generateOrganizationSchema(),
    generateLocalBusinessSchema(),
    generateServiceSchema(),
    generateWebsiteSchema(),
  ];

  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
      <head>
        <JsonLd data={schemas} />
      </head>
      <body className="min-h-screen flex flex-col">
        <Header company={company} booking={booking} contact={contact} social={social} />
        <main className="flex-1">{children}</main>
        <Footer
          company={company}
          social={social}
          booking={booking}
          contact={contact}
          locations={locations}
        />
      </body>
    </html>
  );
}
