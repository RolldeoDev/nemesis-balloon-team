'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Service } from '@/types';
import type {
  CompanySettings,
  SocialSettings,
  BookingSettings,
  ContactSettings,
  Location,
} from '@/lib/services/settings';
import CTABanner from '@/components/sections/CTABanner';
import { cn } from '@/lib/utils';

interface FormData {
  name: string;
  email: string;
  phone: string;
  service: string;
  preferredContact: 'email' | 'phone';
  message: string;
  preferredDate: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

interface ContactClientProps {
  services: Service[];
  company: CompanySettings;
  social: SocialSettings;
  booking: BookingSettings;
  contact: ContactSettings;
  locations: Location[];
}

export default function ContactClient({
  services,
  company,
  social,
  booking,
  contact,
  locations,
}: ContactClientProps) {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    service: '',
    preferredContact: 'email',
    message: '',
    preferredDate: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    // Simulate form submission (replace with actual API call)
    await new Promise(resolve => setTimeout(resolve, 1500));

    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  return (
    <>
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 bg-sunrise-gradient overflow-hidden">
        <div className="absolute top-20 right-0 w-72 h-72 bg-sunrise-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-sky-200/30 rounded-full blur-3xl" />

        <div className="container-wide relative">
          <div className="max-w-3xl">
            <p className="text-sunrise-600 text-sm tracking-[0.2em] uppercase mb-4">
              Contact
            </p>
            <h1 className="heading-display text-earth-900 mb-6">
              Let&apos;s Plan Your<br />
              <span className="text-sunrise-600">Adventure</span>
            </h1>
            <p className="text-body-lg text-earth-600">
              Have questions? Ready to book? We&apos;re here to help make your balloon
              flight dreams a reality. Reach out and we&apos;ll get back to you within 24 hours.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="section-padding bg-white">
        <div className="container-wide">
          <div className="grid lg:grid-cols-5 gap-12 lg:gap-16">
            {/* Contact Form */}
            <div className="lg:col-span-3">
              {isSubmitted ? (
                <div className="bg-sunrise-50 rounded-2xl p-8 text-center">
                  <div className="w-16 h-16 rounded-full bg-sunrise-500 text-white flex items-center justify-center mx-auto mb-6">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h2 className="heading-3 text-earth-900 mb-4">Message Sent!</h2>
                  <p className="text-body text-earth-600 mb-6">
                    Thank you for reaching out. We&apos;ll get back to you within 24 hours.
                  </p>
                  <button
                    onClick={() => {
                      setIsSubmitted(false);
                      setFormData({
                        name: '',
                        email: '',
                        phone: '',
                        service: '',
                        preferredContact: 'email',
                        message: '',
                        preferredDate: '',
                      });
                    }}
                    className="btn-secondary"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    {/* Name */}
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-earth-700 mb-2">
                        Name <span className="text-sunrise-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className={cn(
                          'w-full px-4 py-3 rounded-xl border bg-white transition-colors',
                          'focus:outline-none focus:ring-2 focus:ring-sunrise-500/20 focus:border-sunrise-500',
                          errors.name ? 'border-red-500' : 'border-earth-200'
                        )}
                        placeholder="Your name"
                      />
                      {errors.name && (
                        <p className="mt-1 text-sm text-red-500">{errors.name}</p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-earth-700 mb-2">
                        Email <span className="text-sunrise-500">*</span>
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={cn(
                          'w-full px-4 py-3 rounded-xl border bg-white transition-colors',
                          'focus:outline-none focus:ring-2 focus:ring-sunrise-500/20 focus:border-sunrise-500',
                          errors.email ? 'border-red-500' : 'border-earth-200'
                        )}
                        placeholder="you@example.com"
                      />
                      {errors.email && (
                        <p className="mt-1 text-sm text-red-500">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6">
                    {/* Phone */}
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-earth-700 mb-2">
                        Phone
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-earth-200 bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-sunrise-500/20 focus:border-sunrise-500"
                        placeholder="(555) 123-4567"
                      />
                    </div>

                    {/* Service Interest */}
                    <div>
                      <label htmlFor="service" className="block text-sm font-medium text-earth-700 mb-2">
                        Interested In
                      </label>
                      <select
                        id="service"
                        name="service"
                        value={formData.service}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-earth-200 bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-sunrise-500/20 focus:border-sunrise-500"
                      >
                        <option value="">Select a service</option>
                        {services.map(service => (
                          <option key={service.id} value={service.id}>
                            {service.name}
                          </option>
                        ))}
                        <option value="other">Other / General Inquiry</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6">
                    {/* Preferred Date */}
                    <div>
                      <label htmlFor="preferredDate" className="block text-sm font-medium text-earth-700 mb-2">
                        Preferred Date
                      </label>
                      <input
                        type="date"
                        id="preferredDate"
                        name="preferredDate"
                        value={formData.preferredDate}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-earth-200 bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-sunrise-500/20 focus:border-sunrise-500"
                      />
                    </div>

                    {/* Preferred Contact Method */}
                    <div>
                      <label className="block text-sm font-medium text-earth-700 mb-2">
                        Preferred Contact Method
                      </label>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="preferredContact"
                            value="email"
                            checked={formData.preferredContact === 'email'}
                            onChange={handleChange}
                            className="w-4 h-4 text-sunrise-500 border-earth-300 focus:ring-sunrise-500"
                          />
                          <span className="text-earth-700">Email</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="preferredContact"
                            value="phone"
                            checked={formData.preferredContact === 'phone'}
                            onChange={handleChange}
                            className="w-4 h-4 text-sunrise-500 border-earth-300 focus:ring-sunrise-500"
                          />
                          <span className="text-earth-700">Phone</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-earth-700 mb-2">
                      Message <span className="text-sunrise-500">*</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      className={cn(
                        'w-full px-4 py-3 rounded-xl border bg-white transition-colors resize-none',
                        'focus:outline-none focus:ring-2 focus:ring-sunrise-500/20 focus:border-sunrise-500',
                        errors.message ? 'border-red-500' : 'border-earth-200'
                      )}
                      placeholder="Tell us about your plans or questions..."
                    />
                    {errors.message && (
                      <p className="mt-1 text-sm text-red-500">{errors.message}</p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={cn(
                      'btn-primary w-full justify-center',
                      isSubmitting && 'opacity-75 cursor-not-allowed'
                    )}
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Message</span>
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Contact Info Sidebar */}
            <div className="lg:col-span-2 space-y-8">
              {/* Quick Book */}
              <div className="bg-gradient-to-br from-sunrise-500 to-sunrise-600 rounded-2xl p-6 text-white">
                <h3 className="font-heading text-xl mb-3">Ready to Book?</h3>
                <p className="text-white/90 text-sm mb-4">
                  Skip the form and book your flight directly through our secure booking system.
                </p>
                <a
                  href={booking.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-sunrise-600 rounded-lg font-medium text-sm hover:bg-white/90 transition-colors"
                >
                  <span>{booking.ctaText}</span>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              </div>

              {/* Direct Contact */}
              <div className="bg-earth-50 rounded-2xl p-6">
                <h3 className="font-heading text-xl text-earth-900 mb-4">Direct Contact</h3>
                <div className="space-y-4">
                  <a
                    href={contact.phoneLink}
                    className="flex items-center gap-3 text-earth-700 hover:text-sunrise-600 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center group-hover:bg-sunrise-100 transition-colors">
                      <svg className="w-5 h-5 text-sunrise-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium">{contact.phoneFormatted}</p>
                      <p className="text-sm text-earth-500">Call or text</p>
                    </div>
                  </a>

                  <a
                    href={contact.emailLink}
                    className="flex items-center gap-3 text-earth-700 hover:text-sunrise-600 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center group-hover:bg-sunrise-100 transition-colors">
                      <svg className="w-5 h-5 text-sunrise-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium break-all">{company.email}</p>
                      <p className="text-sm text-earth-500">Email us anytime</p>
                    </div>
                  </a>
                </div>
              </div>

              {/* Service Areas */}
              <div className="bg-earth-50 rounded-2xl p-6">
                <h3 className="font-heading text-xl text-earth-900 mb-4">Service Areas</h3>
                <div className="flex flex-wrap gap-2">
                  {locations.map(location => (
                    <span
                      key={location.id}
                      className="px-3 py-1.5 bg-white rounded-full text-sm text-earth-700 border border-earth-200"
                    >
                      {location.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Social Links */}
              <div className="bg-earth-50 rounded-2xl p-6">
                <h3 className="font-heading text-xl text-earth-900 mb-4">Follow Us</h3>
                <div className="flex gap-3">
                  <a
                    href={social.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-earth-500 hover:text-sunrise-500 hover:bg-sunrise-50 transition-colors"
                    aria-label="Facebook"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </a>
                  <a
                    href={social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-earth-500 hover:text-sunrise-500 hover:bg-sunrise-50 transition-colors"
                    aria-label="Instagram"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </a>
                  <a
                    href={social.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-earth-500 hover:text-sunrise-500 hover:bg-sunrise-50 transition-colors"
                    aria-label="YouTube"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                  </a>
                  <a
                    href={social.tiktok}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-earth-500 hover:text-sunrise-500 hover:bg-sunrise-50 transition-colors"
                    aria-label="TikTok"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z"/>
                    </svg>
                  </a>
                </div>
              </div>

              {/* FAQ Link */}
              <div className="text-center">
                <p className="text-earth-500 text-sm mb-2">Have a quick question?</p>
                <Link href="/faq" className="text-sunrise-600 font-medium hover:underline">
                  Check our FAQ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section Placeholder */}
      <section className="bg-earth-100">
        <div className="container-wide py-12">
          <div className="text-center">
            <p className="text-earth-500 text-sm mb-2">We fly over multiple locations in Utah</p>
            <p className="text-earth-700">
              Launch sites vary based on weather conditions. We&apos;ll confirm your exact
              meeting location 24 hours before your flight.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTABanner
        booking={booking}
        contact={contact}
        title="Ready for the Adventure of a Lifetime?"
        subtitle="Book your private balloon flight today and see Utah like never before."
      />
    </>
  );
}
