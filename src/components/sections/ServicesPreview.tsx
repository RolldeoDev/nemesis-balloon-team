import Link from 'next/link';
import Image from 'next/image';
import type { Service } from '@/types';
import { formatPrice } from '@/lib/utils';

interface ServicesPreviewProps {
  services: Service[];
}

export default function ServicesPreview({ services }: ServicesPreviewProps) {
  // Get featured + first 2 other services
  const featured = services.find(s => s.featured);
  const otherServices = services.filter(s => !s.featured).slice(0, 2);

  return (
    <section id="experience" className="section-padding bg-sunrise-gradient relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-20 right-0 w-72 h-72 bg-sunrise-200/30 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-0 w-96 h-96 bg-sky-200/20 rounded-full blur-3xl" />

      <div className="container-wide relative">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-sunrise-600 text-sm tracking-[0.2em] uppercase mb-4">
            Our Experiences
          </p>
          <h2 className="heading-1 text-earth-900 mb-6">
            Choose Your Adventure
          </h2>
          <p className="text-body-lg text-earth-600 max-w-2xl mx-auto">
            From intimate private flights to event experiences, we offer the
            perfect way to see Utah from above.
          </p>
        </div>

        {/* Featured Service */}
        {featured && (
          <div className="mb-12">
            <div className="card card-featured p-0 overflow-hidden">
              <div className="grid lg:grid-cols-2">
                {/* Image side */}
                <div className="relative h-64 lg:h-auto lg:min-h-[400px]">
                  {featured.image && !featured.image.includes('placeholder') ? (
                    <Image
                      src={featured.image}
                      alt={featured.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-sunrise-400 to-sunrise-600 flex items-center justify-center">
                      <svg
                        viewBox="0 0 200 260"
                        className="w-40 h-52 text-white/20"
                        fill="currentColor"
                      >
                        <ellipse cx="100" cy="90" rx="80" ry="90" />
                        <path d="M50 175 L60 185 L100 220 L140 185 L150 175" fill="none" stroke="currentColor" strokeWidth="4" />
                        <rect x="70" y="220" width="60" height="35" rx="4" />
                      </svg>
                    </div>
                  )}
                  {/* Gradient overlay for text readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  {/* Badge */}
                  <div className="absolute top-6 left-6">
                    <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-full text-sunrise-700 text-sm font-medium">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      Most Popular
                    </span>
                  </div>
                </div>

                {/* Content side */}
                <div className="p-8 lg:p-12 flex flex-col justify-center">
                  <h3 className="heading-3 text-earth-900 mb-2">
                    {featured.name}
                  </h3>
                  <p className="text-sunrise-600 font-medium mb-4">
                    {featured.tagline}
                  </p>
                  <p className="text-body text-earth-600 mb-6">
                    {featured.description.slice(0, 200)}...
                  </p>

                  {/* Highlights */}
                  <ul className="space-y-2 mb-8">
                    {featured.highlights.slice(0, 4).map((highlight, idx) => (
                      <li key={idx} className="flex items-center gap-3 text-earth-700">
                        <svg className="w-5 h-5 text-sunrise-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="text-sm">{highlight}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Price & CTA */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div>
                      <span className="text-3xl font-heading text-earth-900">
                        {formatPrice(featured.price)}
                      </span>
                      {featured.priceNote && (
                        <span className="text-earth-500 text-sm ml-2">
                          {featured.priceNote}
                        </span>
                      )}
                    </div>
                    <a
                      href={featured.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary"
                    >
                      <span>Book This Experience</span>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Other Services Grid */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {otherServices.map((service) => (
            <div key={service.id} className="card group overflow-hidden p-0">
              {/* Thumbnail */}
              <div className="relative h-40 w-full">
                {service.image && !service.image.includes('placeholder') ? (
                  <Image
                    src={service.image}
                    alt={service.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-sunrise-300 to-sunrise-500 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                    <svg className="w-12 h-12 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
              {/* Content */}
              <div className="p-6">
                <div className="mb-4">
                  <h3 className="heading-4 text-earth-900 mb-1">
                    {service.name}
                  </h3>
                  <p className="text-sunrise-600 text-sm font-medium">
                    {service.tagline}
                  </p>
                </div>
                <p className="text-body-sm text-earth-600 mb-4">
                  {service.description.slice(0, 150)}...
                </p>
                <Link
                  href={`/services#${service.slug}`}
                  className="inline-flex items-center gap-2 text-sunrise-600 font-medium text-sm hover:text-sunrise-700 transition-colors"
                >
                  Learn More
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* View All Link */}
        <div className="text-center">
          <Link
            href="/services"
            className="btn-secondary"
          >
            <span>View All Services</span>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
