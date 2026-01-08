'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { Testimonial } from '@/types';

interface TestimonialsProps {
  testimonials: Testimonial[];
}

export default function Testimonials({ testimonials }: TestimonialsProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const nextTestimonial = () => {
    setActiveIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setActiveIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section className="section-padding bg-white relative overflow-hidden">
      {/* Decorative quote mark */}
      <div className="absolute top-20 left-10 text-sunrise-100 pointer-events-none">
        <svg className="w-48 h-48" fill="currentColor" viewBox="0 0 24 24">
          <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
        </svg>
      </div>

      <div className="container-wide relative">
        {/* Section Header */}
        <div className="text-center mb-16">
          <p className="text-sunrise-600 text-sm tracking-[0.2em] uppercase mb-4">
            Guest Stories
          </p>
          <h2 className="heading-1 text-earth-900">
            Unforgettable Moments
          </h2>
        </div>

        {/* Testimonial Carousel */}
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            {/* Main testimonial */}
            <div className="text-center">
              {/* Stars */}
              <div className="flex justify-center gap-1 mb-8">
                {[...Array(5)].map((_, i) => (
                  <svg
                    key={i}
                    className={cn(
                      'w-6 h-6 transition-colors',
                      i < testimonials[activeIndex].rating
                        ? 'text-sunrise-400'
                        : 'text-earth-200'
                    )}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>

              {/* Quote */}
              <blockquote className="font-heading text-2xl md:text-3xl lg:text-4xl text-earth-800 leading-relaxed mb-8">
                &ldquo;{testimonials[activeIndex].text}&rdquo;
              </blockquote>

              {/* Attribution */}
              <div className="space-y-1">
                <p className="font-medium text-earth-900">
                  {testimonials[activeIndex].name}
                </p>
                <p className="text-sm text-earth-500">
                  {testimonials[activeIndex].location}
                  {testimonials[activeIndex].flightType && (
                    <span className="text-sunrise-500"> — {testimonials[activeIndex].flightType}</span>
                  )}
                </p>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-center gap-4 mt-12">
              <button
                onClick={prevTestimonial}
                className="w-12 h-12 rounded-full border-2 border-earth-200 flex items-center justify-center text-earth-500 hover:border-sunrise-300 hover:text-sunrise-600 transition-colors"
                aria-label="Previous testimonial"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              {/* Dots */}
              <div className="flex gap-2">
                {testimonials.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      'w-2 h-2 rounded-full transition-all',
                      idx === activeIndex
                        ? 'w-8 bg-sunrise-500'
                        : 'bg-earth-300 hover:bg-earth-400'
                    )}
                    aria-label={`Go to testimonial ${idx + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={nextTestimonial}
                className="w-12 h-12 rounded-full border-2 border-earth-200 flex items-center justify-center text-earth-500 hover:border-sunrise-300 hover:text-sunrise-600 transition-colors"
                aria-label="Next testimonial"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
