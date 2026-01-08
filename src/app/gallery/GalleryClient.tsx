'use client';

import { useState, useMemo, useCallback } from 'react';
import Image from 'next/image';
import { galleryCategories } from '@/data/gallery';
import Lightbox from '@/components/ui/Lightbox';
import CTABanner from '@/components/sections/CTABanner';
import type { GalleryImage } from '@/types';
import type { BookingSettings, ContactSettings, SocialSettings } from '@/lib/services/settings';
import { cn } from '@/lib/utils';

const categoryLabels: Record<typeof galleryCategories[number], string> = {
  all: 'All Photos',
  flight: 'In Flight',
  balloon: 'Our Balloons',
  landscape: 'Landscapes',
  team: 'Our Team',
  celebration: 'Celebrations',
};

interface GalleryClientProps {
  images: GalleryImage[];
  booking: BookingSettings;
  contact: ContactSettings;
  social: SocialSettings;
}

export default function GalleryClient({ images, booking, contact, social }: GalleryClientProps) {
  const [activeCategory, setActiveCategory] = useState<typeof galleryCategories[number]>('all');
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());

  const handleImageLoad = useCallback((imageId: string) => {
    setLoadedImages((prev) => new Set(prev).add(imageId));
  }, []);

  const filteredImages = useMemo(() => {
    if (activeCategory === 'all') return images;
    return images.filter(img => img.category === activeCategory);
  }, [activeCategory, images]);

  // Extract the first featured image for prominent display
  const featuredImage = useMemo(() => {
    return filteredImages.find(img => img.featured);
  }, [filteredImages]);

  // Remaining images for the masonry grid (excluding the featured hero)
  const gridImages = useMemo(() => {
    if (!featuredImage) return filteredImages;
    return filteredImages.filter(img => img.id !== featuredImage.id);
  }, [filteredImages, featuredImage]);

  const handlePrev = () => {
    if (!selectedImage) return;
    const currentIndex = filteredImages.findIndex(img => img.id === selectedImage.id);
    const prevIndex = currentIndex === 0 ? filteredImages.length - 1 : currentIndex - 1;
    setSelectedImage(filteredImages[prevIndex]);
  };

  const handleNext = () => {
    if (!selectedImage) return;
    const currentIndex = filteredImages.findIndex(img => img.id === selectedImage.id);
    const nextIndex = currentIndex === filteredImages.length - 1 ? 0 : currentIndex + 1;
    setSelectedImage(filteredImages[nextIndex]);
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
              Gallery
            </p>
            <h1 className="heading-display text-earth-900 mb-6">
              Views from<br />
              <span className="text-sunrise-600">Above</span>
            </h1>
            <p className="text-body-lg text-earth-600">
              Experience the beauty of Utah from our perspective. Browse photos from
              our balloon adventures, meet our team, and get a glimpse of what awaits you.
            </p>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="py-6 bg-white border-b border-earth-200 sticky top-[72px] z-30">
        <div className="container-wide">
          <div className="flex items-center gap-3 overflow-x-auto pb-2 -mb-2 scrollbar-hide">
            <span className="text-sm text-earth-500 flex-shrink-0">Filter:</span>
            {galleryCategories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={cn(
                  'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors',
                  activeCategory === category
                    ? 'bg-sunrise-500 text-white'
                    : 'bg-earth-100 text-earth-700 hover:bg-sunrise-100 hover:text-sunrise-700'
                )}
              >
                {categoryLabels[category]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Grid - Masonry Layout */}
      <section className="section-padding bg-white">
        <div className="container-wide">
          {filteredImages.length > 0 ? (
            <>
              {/* Featured Hero Image */}
              {featuredImage && (
                <div
                  className="group relative rounded-2xl cursor-pointer bg-earth-100 mb-6 overflow-hidden"
                  onClick={() => setSelectedImage(featuredImage)}
                >
                  <div className="overflow-hidden rounded-2xl">
                    <Image
                      src={featuredImage.src}
                      alt={featuredImage.alt}
                      width={featuredImage.width}
                      height={featuredImage.height}
                      className={cn(
                        "w-full h-auto max-h-[70vh] object-cover transition-all duration-500 group-hover:scale-105",
                        loadedImages.has(featuredImage.id) ? "opacity-100" : "opacity-0"
                      )}
                      sizes="100vw"
                      priority
                      unoptimized
                      onLoad={() => handleImageLoad(featuredImage.id)}
                    />
                  </div>

                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-earth-900/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" />

                  {/* Featured badge */}
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-sunrise-500 text-white text-xs font-medium rounded-full">
                      Featured
                    </span>
                  </div>

                  {/* Expand icon */}
                  <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                    </svg>
                  </div>

                  {/* Caption */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                    <p className="text-white text-lg font-medium">{featuredImage.alt}</p>
                    <p className="text-white/70 text-sm capitalize mt-1">{featuredImage.category}</p>
                  </div>
                </div>
              )}

              {/* Masonry Grid */}
              {gridImages.length > 0 && (
                <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
                  {gridImages.map((image) => (
                    <div
                      key={image.id}
                      className="group relative rounded-2xl cursor-pointer bg-earth-100 break-inside-avoid overflow-hidden"
                      onClick={() => setSelectedImage(image)}
                    >
                      <div className="overflow-hidden">
                        <Image
                          src={image.src}
                          alt={image.alt}
                          width={image.width}
                          height={image.height}
                          className={cn(
                            "w-full h-auto transition-all duration-500 group-hover:scale-105",
                            loadedImages.has(image.id) ? "opacity-100" : "opacity-0"
                          )}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          unoptimized
                          onLoad={() => handleImageLoad(image.id)}
                        />
                      </div>

                      {/* Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-earth-900/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                      {/* Caption */}
                      <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                        <p className="text-white text-sm font-medium">{image.alt}</p>
                        <p className="text-white/70 text-xs capitalize mt-1">{image.category}</p>
                      </div>

                      {/* Expand icon */}
                      <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                        </svg>
                      </div>

                      {/* Featured badge for other featured images */}
                      {image.featured && (
                        <div className="absolute top-4 left-4">
                          <span className="px-3 py-1 bg-sunrise-500 text-white text-xs font-medium rounded-full">
                            Featured
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-full bg-earth-100 text-earth-400 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-earth-600">No photos in this category yet.</p>
            </div>
          )}
        </div>
      </section>

      {/* Social Media CTA */}
      <section className="section-padding bg-earth-50 relative overflow-hidden">
        {/* Decorative warm gradient orbs */}
        <div className="absolute top-0 right-1/4 w-64 h-64 bg-gradient-to-br from-sunrise-200/40 via-sunrise-100/30 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-48 h-48 bg-gradient-to-tr from-sunrise-300/20 to-transparent rounded-full blur-2xl" />

        <div className="container-wide relative">
          <div className="max-w-2xl mx-auto text-center">
            {/* Warm sunrise icon */}
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-sunrise-400 via-sunrise-500 to-sunrise-600 text-white flex items-center justify-center mx-auto mb-6 shadow-lg shadow-sunrise-500/30">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
              </svg>
            </div>

            <h2 className="heading-2 text-earth-900 mb-4">
              Follow Our Adventures
            </h2>
            <p className="text-body-lg text-earth-600 mb-8">
              See more photos and videos from our daily flights across Utah&apos;s stunning landscapes. Tag us in your posts for a chance to be featured!
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
                <span>Instagram</span>
              </a>

              <a
                href={social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z"/>
                </svg>
                <span>TikTok</span>
              </a>

              <a
                href={social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
                <span>YouTube</span>
              </a>

              <a
                href={social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span>Facebook</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTABanner booking={booking} contact={contact} variant="secondary" />

      {/* Lightbox */}
      <Lightbox
        image={selectedImage}
        images={filteredImages}
        onClose={() => setSelectedImage(null)}
        onPrev={handlePrev}
        onNext={handleNext}
      />
    </>
  );
}
