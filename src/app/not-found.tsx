import Link from 'next/link';
import { COMPANY } from '@/lib/constants';

export default function NotFound() {
  return (
    <section className="min-h-[80vh] flex items-center justify-center bg-sunrise-gradient">
      <div className="container-wide">
        <div className="max-w-2xl mx-auto text-center">
          {/* Balloon illustration */}
          <div className="relative mb-8">
            <svg
              viewBox="0 0 200 260"
              className="w-40 h-52 mx-auto text-sunrise-500/20 animate-float"
              fill="currentColor"
            >
              <ellipse cx="100" cy="90" rx="80" ry="90" />
              <path d="M50 175 L60 185 L100 220 L140 185 L150 175" fill="none" stroke="currentColor" strokeWidth="4" />
              <rect x="70" y="220" width="60" height="35" rx="4" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-7xl font-heading text-earth-900">404</span>
            </div>
          </div>

          <h1 className="heading-2 text-earth-900 mb-4">
            Page Not Found
          </h1>
          <p className="text-body-lg text-earth-600 mb-8">
            Looks like this page drifted away with the wind. Let&apos;s get you back on course.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/" className="btn-primary">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span>Back to Home</span>
            </Link>
            <Link href="/contact" className="btn-secondary">
              <span>Contact Us</span>
            </Link>
          </div>

          <p className="mt-12 text-sm text-earth-500">
            Need help? Call us at{' '}
            <a href={COMPANY.phoneLink} className="text-sunrise-600 hover:underline">
              {COMPANY.phoneFormatted}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
