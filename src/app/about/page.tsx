export const revalidate = 3600; // 1 hour fallback (cache invalidation handles immediate updates)

import type { Metadata } from 'next';
import Image from 'next/image';
import CTABanner from '@/components/sections/CTABanner';
import { getCachedPilots } from '@/lib/services/pilots';
import { getCachedFleet } from '@/lib/services/fleet';
import { getCachedAboutHeroImageUrl, getCachedBookingSettings, getCachedContactSettings, getCachedBlurbs, getCachedSocialSettings } from '@/lib/services/settings';
import { getBlurbValue } from '@/lib/config/blurbs';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Meet the experienced pilots and stunning balloons of Salt Lake Soaring. Our FAA-certified team brings decades of aviation experience to every flight.',
  alternates: {
    canonical: '/about',
  },
};

export default async function AboutPage() {
  const [teamMembers, fleet, aboutHeroImageUrl, booking, contact, blurbs, social] = await Promise.all([
    getCachedPilots(),
    getCachedFleet(),
    getCachedAboutHeroImageUrl(),
    getCachedBookingSettings(),
    getCachedContactSettings(),
    getCachedBlurbs(),
    getCachedSocialSettings(),
  ]);
  return (
    <>
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 bg-sunrise-gradient overflow-hidden">
        <div className="absolute top-20 right-0 w-72 h-72 bg-sunrise-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-sky-200/30 rounded-full blur-3xl" />

        <div className="container-wide relative">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Hero Text */}
            <div>
              <p className="text-sunrise-600 text-sm tracking-[0.2em] uppercase mb-4">
                {getBlurbValue(blurbs, 'blurb_about_hero_eyebrow', 'About Us')}
              </p>
              <h1 className="heading-display text-earth-900 mb-6">
                {getBlurbValue(blurbs, 'blurb_about_hero_headline', 'Passion for Flight, Commitment to Safety').split('|').map((part, i) => (
                  i === 0 ? <span key={i}>{part.trim()}<br /></span> : <span key={i} className="text-sunrise-600">{part.trim()}</span>
                ))}
              </h1>
              <p className="text-body-lg text-earth-600">
                {getBlurbValue(blurbs, 'blurb_about_hero_description', 'Salt Lake Soaring brings together decades of aviation expertise and an unwavering passion for sharing the magic of balloon flight. Our partnership with Nemesis Balloon Team ensures every flight is safe, memorable, and truly extraordinary.')}
              </p>
            </div>

            {/* Partnership Equation Card */}
            <div className="relative">
              {/* Main card with glassmorphic effect */}
              <div className="bg-white/90 backdrop-blur-md rounded-[2rem] p-8 shadow-[0_8px_60px_-12px_rgba(217,119,6,0.25)] border border-sunrise-100/50">

                {/* Eyebrow */}
                <p className="text-sunrise-600 text-xs tracking-[0.25em] uppercase mb-6 text-center font-medium">
                  {getBlurbValue(blurbs, 'blurb_about_partnership_eyebrow', 'Our Partner')}
                </p>

                {/* Partner logos row: SLS + NBT */}
                <div className="flex items-center justify-center gap-4 mb-4">
                  {/* SLS Logo */}
                  <div className="relative group">
                    <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-gradient-to-br from-earth-50 to-earth-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] flex items-center justify-center p-3 transition-transform duration-300 hover:scale-105">
                      <Image
                        src="/images/about/sls-768x1145.png"
                        alt="Salt Lake Soaring"
                        width={80}
                        height={80}
                        className="object-contain"
                      />
                    </div>
                  </div>

                  {/* Plus sign */}
                  <div className="flex items-center justify-center w-8 h-8">
                    <span className="text-2xl font-light text-sunrise-400 select-none">+</span>
                  </div>

                  {/* NBT Logo */}
                  <div className="relative group">
                    <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-gradient-to-br from-earth-50 to-earth-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] flex items-center justify-center p-3 transition-transform duration-300 hover:scale-105">
                      <Image
                        src="/images/about/nbt.png"
                        alt="Nemesis Balloon Team"
                        width={80}
                        height={80}
                        className="object-contain"
                      />
                    </div>
                  </div>
                </div>

                {/* Equals/Arrow indicator */}
                <div className="flex justify-center mb-4">
                  <div className="flex flex-col items-center gap-0.5 text-sunrise-300">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5L12 21m0 0l-7.5-7.5M12 21V3" />
                    </svg>
                  </div>
                </div>

                {/* Result: UBF Logo */}
                <div className="flex justify-center mb-6">
                  <div className="relative">
                    <div className="w-36 h-36 md:w-44 md:h-44 rounded-3xl bg-gradient-to-br from-sunrise-50 via-white to-sky-50 shadow-[0_8px_32px_-8px_rgba(217,119,6,0.2)] flex items-center justify-center p-4 ring-1 ring-sunrise-100/50">
                      <Image
                        src="/images/about/UtahBalloonFlights.png"
                        alt="Utah Balloon Flights"
                        width={140}
                        height={140}
                        className="object-contain"
                      />
                    </div>
                    {/* Subtle glow behind UBF logo */}
                    <div className="absolute inset-0 -z-10 bg-gradient-to-br from-sunrise-200/40 to-sky-200/40 rounded-3xl blur-xl scale-110" />
                  </div>
                </div>

                {/* Text content */}
                <h2 className="font-heading text-xl md:text-2xl text-earth-900 mb-2 text-center leading-tight">
                  {getBlurbValue(blurbs, 'blurb_about_partnership_headline', 'Partnering with Utah Balloon Flights')}
                </h2>
                <p className="text-sm text-earth-500 text-center leading-relaxed max-w-xs mx-auto">
                  {getBlurbValue(blurbs, 'blurb_about_partnership_description', 'Partnering with Utah Balloon Flights to provide the best quality rides in Utah! For the last three years, we\'ve been partnered with UBF to help connect people with their dream of riding through the crisp morning air with unbeatable views!')}
                </p>
              </div>

              {/* Decorative elements */}
              <div className="absolute -bottom-3 -right-3 w-20 h-20 bg-gradient-to-br from-sky-300 to-sky-400 rounded-2xl -z-10 opacity-80" />
              <div className="absolute -top-3 -left-3 w-14 h-14 bg-gradient-to-br from-sunrise-300 to-sunrise-400 rounded-full -z-10 opacity-80" />
            </div>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="section-padding bg-white">
        <div className="container-wide">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div>
              <p className="text-sunrise-600 text-sm tracking-[0.2em] uppercase mb-4">
                {getBlurbValue(blurbs, 'blurb_about_story_eyebrow', 'Our Story')}
              </p>
              <h2 className="heading-2 text-earth-900 mb-6">
                {getBlurbValue(blurbs, 'blurb_about_story_headline', 'Born from a Love of the Sky')}
              </h2>
              <div className="space-y-4 text-body text-earth-600">
                <p>
                  {getBlurbValue(blurbs, 'blurb_about_story_paragraph1', 'Hot air ballooning isn\'t just what we do—it\'s who we are. Our team has been captivated by the art of flight since childhood, with combined experience spanning over three decades.')}
                </p>
                <p>
                  {getBlurbValue(blurbs, 'blurb_about_story_paragraph2', 'What started as a personal passion has grown into a mission: sharing the indescribable feeling of floating peacefully above Utah\'s stunning landscapes with others. There\'s something magical about watching the world wake up from a hot air balloon, and we believe everyone deserves to experience it.')}
                </p>
                <p>
                  {getBlurbValue(blurbs, 'blurb_about_story_paragraph3', 'Today, as part of the Nemesis Balloon Team family, we operate with the highest standards of safety, professionalism, and genuine care for every passenger who trusts us with their adventure.')}
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="relative aspect-square rounded-3xl overflow-hidden">
                <Image
                  src={aboutHeroImageUrl}
                  alt="Hot air balloon over Utah landscape"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
              {/* Decorative element */}
              <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-sunrise-400 rounded-2xl -z-10" />
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-sky-300 rounded-full -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* Meet the Pilots */}
      <section className="section-padding bg-earth-50">
        <div className="container-wide">
          <div className="text-center mb-16">
            <p className="text-sunrise-600 text-sm tracking-[0.2em] uppercase mb-4">
              {getBlurbValue(blurbs, 'blurb_about_pilots_eyebrow', 'Your Pilots')}
            </p>
            <h2 className="heading-1 text-earth-900 mb-6">
              {getBlurbValue(blurbs, 'blurb_about_pilots_headline', 'Meet the Team')}
            </h2>
            <p className="text-body-lg text-earth-600 max-w-2xl mx-auto">
              {getBlurbValue(blurbs, 'blurb_about_pilots_description', 'Our FAA-certified pilots bring military precision, decades of experience, and genuine passion to every flight.')}
            </p>
          </div>

          <div className="space-y-24">
            {teamMembers.map((member, idx) => (
              <div
                key={member.id}
                className={`grid lg:grid-cols-2 gap-12 lg:gap-16 items-center ${
                  idx % 2 === 1 ? 'lg:flex-row-reverse' : ''
                }`}
              >
                {/* Photo */}
                <div className={`relative ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <div className="relative aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl">
                    <Image
                      src={member.photo}
                      alt={`${member.name} - ${member.title}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-earth-900/50 via-transparent to-transparent" />
                  </div>

                  {/* Stats badge */}
                  <div className="absolute -bottom-6 right-6 lg:right-auto lg:left-6 bg-white rounded-2xl shadow-xl p-5">
                    <div className="grid grid-cols-2 gap-4">
                      {member.highlights.slice(0, 2).map((stat) => (
                        <div key={stat.label} className="text-center">
                          <p className="text-xl font-heading text-sunrise-600">{stat.value}</p>
                          <p className="text-xs text-earth-500">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className={idx % 2 === 1 ? 'lg:order-1' : ''}>
                  <h3 className="heading-2 text-earth-900 mb-2">{member.name}</h3>
                  <p className="text-sunrise-600 font-medium mb-6">{member.title}</p>

                  <p className="text-body text-earth-600 mb-8">{member.bio}</p>

                  {/* Credentials */}
                  <div className="space-y-3 mb-8">
                    <h4 className="text-sm font-semibold text-earth-900 uppercase tracking-wider">
                      Certifications & Experience
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {member.credentials.map((cred) => (
                        <span
                          key={cred}
                          className="px-3 py-1.5 bg-white border border-earth-200 rounded-full text-sm text-earth-700"
                        >
                          {cred}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Additional highlights */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {member.highlights.slice(2).map((stat) => (
                      <div key={stat.label} className="bg-white p-4 rounded-xl border border-earth-100">
                        <p className="text-lg font-heading text-earth-900">{stat.value}</p>
                        <p className="text-xs text-earth-500">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Fleet */}
      <section className="section-padding bg-white">
        <div className="container-wide">
          <div className="text-center mb-16">
            <p className="text-sunrise-600 text-sm tracking-[0.2em] uppercase mb-4">
              {getBlurbValue(blurbs, 'blurb_about_fleet_eyebrow', 'Our Fleet')}
            </p>
            <h2 className="heading-1 text-earth-900 mb-6">
              {getBlurbValue(blurbs, 'blurb_about_fleet_headline', 'Meet the Balloons')}
            </h2>
            <p className="text-body-lg text-earth-600 max-w-2xl mx-auto">
              {getBlurbValue(blurbs, 'blurb_about_fleet_description', 'Each balloon in our fleet has its own personality and story. Get to know the aircraft that will carry you through Utah\'s skies.')}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {fleet.map((balloon) => (
              <div
                key={balloon.id}
                className="card p-0 overflow-hidden group"
              >
                {/* Visual header */}
                <div className="relative h-64 overflow-hidden">
                  <Image
                    src={balloon.photo}
                    alt={balloon.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-earth-900/30 to-transparent" />

                  {/* Badge */}
                  {balloon.nickname && (
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-sunrise-700 text-sm font-medium">
                        &ldquo;{balloon.nickname}&rdquo;
                      </span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-8">
                  <h3 className="heading-3 text-earth-900 mb-2">{balloon.name}</h3>
                  <p className="text-sm text-earth-500 mb-4">
                    {balloon.specs.year} {balloon.specs.manufacturer} {balloon.specs.model}
                  </p>

                  <p className="text-body-sm text-earth-600 mb-6">
                    {balloon.description}
                  </p>

                  {/* Specs */}
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-earth-50 p-3 rounded-lg">
                      <p className="text-xs text-earth-500">Volume</p>
                      <p className="font-medium text-earth-900">{balloon.specs.volume}</p>
                    </div>
                    <div className="bg-earth-50 p-3 rounded-lg">
                      <p className="text-xs text-earth-500">Capacity</p>
                      <p className="font-medium text-earth-900">{balloon.specs.capacity} passengers</p>
                    </div>
                    <div className="bg-earth-50 p-3 rounded-lg">
                      <p className="text-xs text-earth-500">Registration</p>
                      <p className="font-medium text-earth-900">{balloon.specs.registration}</p>
                    </div>
                    <div className="bg-earth-50 p-3 rounded-lg">
                      <p className="text-xs text-earth-500">Year</p>
                      <p className="font-medium text-earth-900">{balloon.specs.year}</p>
                    </div>
                  </div>

                  {/* Features */}
                  <div className="flex flex-wrap gap-2">
                    {balloon.features.slice(0, 3).map((feature) => (
                      <span
                        key={feature}
                        className="px-2 py-1 bg-sunrise-50 text-sunrise-700 text-xs rounded-md"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Safety Commitment */}
      <section className="section-padding bg-earth-900 text-white relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 basket-pattern" />
        </div>

        <div className="container-wide relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-sunrise-500/20 text-sunrise-400 mb-6">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>

            <h2 className="font-heading text-4xl md:text-5xl text-white mb-6">
              {getBlurbValue(blurbs, 'blurb_about_safety_headline', 'Safety is Non-Negotiable')}
            </h2>

            <p className="text-lg text-earth-300 mb-10 leading-relaxed">
              {getBlurbValue(blurbs, 'blurb_about_safety_description', 'With 100% safety records and FAA certification, our pilots never compromise on safety. We only fly in optimal conditions, maintain our equipment meticulously, and follow rigorous pre-flight procedures for every single flight.')}
            </p>

            <div className="grid sm:grid-cols-3 gap-6">
              {[
                { value: getBlurbValue(blurbs, 'blurb_about_safety_stat1_value', '100%'), label: getBlurbValue(blurbs, 'blurb_about_safety_stat1_label', 'Safety Record') },
                { value: getBlurbValue(blurbs, 'blurb_about_safety_stat2_value', 'FAA'), label: getBlurbValue(blurbs, 'blurb_about_safety_stat2_label', 'Certified Pilots') },
                { value: getBlurbValue(blurbs, 'blurb_about_safety_stat3_value', '24/7'), label: getBlurbValue(blurbs, 'blurb_about_safety_stat3_label', 'Weather Monitoring') },
              ].map((stat) => (
                <div key={stat.label} className="bg-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10">
                  <p className="text-3xl font-heading text-sunrise-400 mb-1">{stat.value}</p>
                  <p className="text-sm text-earth-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Follow Our Journey - Social Links */}
      <section className="section-padding bg-earth-50">
        <div className="container-wide">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-sunrise-600 text-sm tracking-[0.2em] uppercase mb-4">
              Stay Connected
            </p>
            <h2 className="heading-2 text-earth-900 mb-6">
              Follow Our Journey
            </h2>
            <p className="text-body-lg text-earth-600 mb-8">
              Stay connected with us on social media for flight updates, behind-the-scenes content, and stunning aerial photography from Utah&apos;s skies.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-xl bg-white border-2 border-earth-200 flex items-center justify-center text-earth-500 hover:border-sunrise-500 hover:text-sunrise-600 transition-all"
                aria-label="Instagram"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>

              <a
                href={social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-xl bg-white border-2 border-earth-200 flex items-center justify-center text-earth-500 hover:border-sunrise-500 hover:text-sunrise-600 transition-all"
                aria-label="YouTube"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>

              <a
                href={social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-xl bg-white border-2 border-earth-200 flex items-center justify-center text-earth-500 hover:border-sunrise-500 hover:text-sunrise-600 transition-all"
                aria-label="Facebook"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>

              <a
                href={social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 rounded-xl bg-white border-2 border-earth-200 flex items-center justify-center text-earth-500 hover:border-sunrise-500 hover:text-sunrise-600 transition-all"
                aria-label="TikTok"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTABanner
        booking={booking}
        contact={contact}
        title={getBlurbValue(blurbs, 'blurb_cta_about_headline', 'Ready to Fly With Us?')}
        subtitle={getBlurbValue(blurbs, 'blurb_cta_about_description', 'Join the hundreds of adventurers who have trusted us with their balloon experience.')}
        blurbs={blurbs}
      />
    </>
  );
}
