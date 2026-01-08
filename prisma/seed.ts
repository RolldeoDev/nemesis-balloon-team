// ========================================
// Salt Lake Soaring - Database Seed Script
// ========================================

import 'dotenv/config';
import { prisma } from '../src/lib/db';
import bcrypt from 'bcrypt';
import { faqCategories } from '../src/data/faq';
import { testimonials } from '../src/data/testimonials';
import { teamMembers } from '../src/data/team';
import { services } from '../src/data/services';
import { fleet } from '../src/data/fleet';
import { COMPANY, SOCIAL, BOOKING, TRUST_STATS, LOCATIONS } from '../src/lib/constants';
import { SETTING_KEYS } from '../src/lib/services/settings';

async function main() {
  console.log('Seeding database...');

  // Get admin credentials from environment variables (required for security)
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    console.error('');
    console.error('='.repeat(60));
    console.error('ERROR: Admin credentials not configured');
    console.error('='.repeat(60));
    console.error('');
    console.error('Please set the following environment variables:');
    console.error('  SEED_ADMIN_EMAIL    - Admin email address');
    console.error('  SEED_ADMIN_PASSWORD - Admin password (min 8 chars, must include');
    console.error('                        uppercase, lowercase, number, and special char)');
    console.error('');
    console.error('Example:');
    console.error('  SEED_ADMIN_EMAIL="admin@example.com" \\');
    console.error('  SEED_ADMIN_PASSWORD="SecureP@ss123" \\');
    console.error('  npx prisma db seed');
    console.error('');
    process.exit(1);
  }

  // Validate password meets requirements
  const passwordRequirements = [
    { test: (p: string) => p.length >= 8, msg: 'at least 8 characters' },
    { test: (p: string) => /[A-Z]/.test(p), msg: 'an uppercase letter' },
    { test: (p: string) => /[a-z]/.test(p), msg: 'a lowercase letter' },
    { test: (p: string) => /[0-9]/.test(p), msg: 'a number' },
    { test: (p: string) => /[!@#$%^&*(),.?":{}|<>_+=\[\]\\\/`~;'-]/.test(p), msg: 'a special character' },
  ];

  const failedRequirements = passwordRequirements.filter(r => !r.test(adminPassword));
  if (failedRequirements.length > 0) {
    console.error('');
    console.error('ERROR: SEED_ADMIN_PASSWORD does not meet requirements:');
    failedRequirements.forEach(r => console.error(`  - Must contain ${r.msg}`));
    console.error('');
    process.exit(1);
  }

  // Create admin user
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail.toLowerCase() },
    update: {},
    create: {
      email: adminEmail.toLowerCase(),
      name: 'Admin User',
      password: passwordHash,
      role: 'admin',
    },
  });

  console.log('Created admin user:', admin.email);

  // Seed FAQ data
  console.log('');
  console.log('Seeding FAQ data...');

  // Delete existing FAQs and categories to allow clean re-seeding
  // Note: FAQs are deleted first due to foreign key constraint, or cascade delete handles it
  await prisma.fAQ.deleteMany({});
  await prisma.fAQCategory.deleteMany({});

  console.log('Cleared existing FAQ data');

  // Seed categories and their questions
  for (let categoryIndex = 0; categoryIndex < faqCategories.length; categoryIndex++) {
    const categoryData = faqCategories[categoryIndex];

    // Create the category
    const category = await prisma.fAQCategory.create({
      data: {
        name: categoryData.name,
        slug: categoryData.slug,
        icon: categoryData.icon,
        description: categoryData.description,
        sortOrder: categoryIndex,
      },
    });

    console.log(`Created category: ${category.name}`);

    // Create questions for this category
    for (let questionIndex = 0; questionIndex < categoryData.questions.length; questionIndex++) {
      const questionData = categoryData.questions[questionIndex];

      await prisma.fAQ.create({
        data: {
          categoryId: category.id,
          question: questionData.question,
          answer: questionData.answer,
          sortOrder: questionIndex,
        },
      });
    }

    console.log(`  - Added ${categoryData.questions.length} questions`);
  }

  const totalQuestions = faqCategories.reduce((sum, cat) => sum + cat.questions.length, 0);
  console.log('');
  console.log(`FAQ seeding complete: ${faqCategories.length} categories, ${totalQuestions} questions`);

  // Seed Gallery data
  console.log('');
  console.log('Seeding Gallery data...');

  // Delete existing gallery images (but not all images - they may be used by other models)
  await prisma.galleryImage.deleteMany({});
  console.log('Cleared existing gallery images');

  // Gallery image data based on static gallery.ts - using local seed images
  // Store full paths relative to /public/ so they work without copying files
  const galleryImageData = [
    { filename: 'images/seed/services/private-flight.jpg', alt: 'Hot air balloon floating over calm water with stunning reflection', category: 'flight', featured: true, width: 1200, height: 800 },
    { filename: 'images/seed/team/derek-white.jpg', alt: 'Derek White - Chief Pilot at a balloon festival', category: 'team', featured: true, width: 800, height: 800 },
    { filename: 'images/seed/team/stephen-harrison.jpg', alt: 'Stephen Harrison - Commercial Pilot with balloon backdrop', category: 'team', featured: true, width: 1024, height: 1024 },
    { filename: 'images/seed/gallery/gallery-arch-view.jpg', alt: 'Balloon viewed through natural rock arch in Utah desert', category: 'landscape', featured: true, width: 1600, height: 900 },
    { filename: 'images/seed/gallery/gallery-winter-flight.jpg', alt: 'Colorful balloon soaring over snowy mountain landscape', category: 'flight', featured: true, width: 1400, height: 900 },
    { filename: 'images/seed/services/warriors-aloft.jpg', alt: 'Aerial view of Utah valley at golden hour', category: 'landscape', featured: false, width: 1400, height: 900 },
    { filename: 'images/seed/balloons/alchemy.jpg', alt: 'Alchemy balloon against red rock formations', category: 'balloon', featured: true, width: 768, height: 960 },
    { filename: 'images/seed/balloons/nemesis.jpg', alt: 'Nemesis balloon flying over Utah countryside', category: 'balloon', featured: false, width: 1200, height: 800 },
    { filename: 'images/seed/team/michelle-white.jpg', alt: 'Michelle White - Marketing Manager and RC Balloon Pilot', category: 'team', featured: false, width: 800, height: 800 },
    { filename: 'images/seed/services/tethered-rides.jpg', alt: 'Multiple colorful balloons in flight over forested landscape', category: 'flight', featured: false, width: 1200, height: 800 },
  ];

  for (let i = 0; i < galleryImageData.length; i++) {
    const data = galleryImageData[i];

    // Create Image record (placeholder for uploaded file)
    const image = await prisma.image.create({
      data: {
        filename: data.filename,
        originalName: data.filename,
        mimeType: 'image/jpeg',
        width: data.width,
        height: data.height,
        size: 100000,
        uploadedBy: 'seed',
      },
    });

    // Create GalleryImage record
    await prisma.galleryImage.create({
      data: {
        imageId: image.id,
        alt: data.alt,
        category: data.category,
        featured: data.featured,
        sortOrder: i,
      },
    });

    console.log(`Created gallery image: ${data.filename} (${data.category})`);
  }

  console.log('');
  console.log(`Gallery seeding complete: ${galleryImageData.length} images`);

  // Seed Testimonials data
  console.log('');
  console.log('Seeding Testimonials data...');

  await prisma.testimonial.deleteMany({});
  console.log('Cleared existing testimonials');

  for (let i = 0; i < testimonials.length; i++) {
    const testimonial = testimonials[i];

    await prisma.testimonial.create({
      data: {
        name: testimonial.name,
        location: testimonial.location,
        rating: testimonial.rating,
        text: testimonial.text,
        date: new Date(testimonial.date),
        flightType: testimonial.flightType,
        sortOrder: i,
      },
    });

    console.log(`Created testimonial: ${testimonial.name} (${testimonial.flightType || 'General'})`);
  }

  console.log('');
  console.log(`Testimonials seeding complete: ${testimonials.length} testimonials`);

  // Seed Pilots data
  console.log('');
  console.log('Seeding Pilots data...');

  await prisma.pilot.deleteMany({});
  console.log('Cleared existing pilots');

  for (let i = 0; i < teamMembers.length; i++) {
    const member = teamMembers[i];

    // Use full path relative to /public/ (e.g., '/images/seed/team/derek-white.jpg' -> 'images/seed/team/derek-white.jpg')
    const filename = member.photo.startsWith('/') ? member.photo.slice(1) : member.photo;
    const originalName = member.photo.split('/').pop() || `pilot-${i + 1}.jpg`;

    // Create Image record (placeholder for the team photo)
    const image = await prisma.image.create({
      data: {
        filename: filename,
        originalName: originalName,
        mimeType: 'image/jpeg',
        width: 800,
        height: 800,
        size: 100000,
        uploadedBy: 'seed',
      },
    });

    // Create Pilot record
    await prisma.pilot.create({
      data: {
        name: member.name,
        title: member.title,
        bio: member.bio,
        credentials: JSON.stringify(member.credentials),
        highlights: JSON.stringify(member.highlights),
        imageId: image.id,
        sortOrder: i,
      },
    });

    console.log(`Created pilot: ${member.name} (${member.title})`);
  }

  console.log('');
  console.log(`Pilots seeding complete: ${teamMembers.length} pilots`);

  // Seed Services data
  console.log('');
  console.log('Seeding Services data...');

  await prisma.service.deleteMany({});
  console.log('Cleared existing services');

  for (let i = 0; i < services.length; i++) {
    const service = services[i];

    // Use full path relative to /public/ (e.g., '/images/seed/services/private-flight.jpg' -> 'images/seed/services/private-flight.jpg')
    const filename = service.image.startsWith('/') ? service.image.slice(1) : service.image;
    const originalName = service.image.split('/').pop() || `service-${i + 1}.jpg`;

    // Create Image record (placeholder for the service image)
    const image = await prisma.image.create({
      data: {
        filename: filename,
        originalName: originalName,
        mimeType: 'image/jpeg',
        width: 1200,
        height: 800,
        size: 150000,
        uploadedBy: 'seed',
      },
    });

    // Create Service record
    await prisma.service.create({
      data: {
        name: service.name,
        slug: service.slug,
        tagline: service.tagline,
        description: service.description,
        price: service.price,
        priceNote: service.priceNote,
        duration: service.duration,
        includes: JSON.stringify(service.includes),
        highlights: JSON.stringify(service.highlights),
        imageId: image.id,
        featured: service.featured,
        bookingUrl: service.bookingUrl,
        sortOrder: i,
      },
    });

    console.log(`Created service: ${service.name} (${service.slug})`);
  }

  console.log('');
  console.log(`Services seeding complete: ${services.length} services`);

  // Seed Fleet data
  console.log('');
  console.log('Seeding Fleet data...');

  await prisma.fleet.deleteMany({});
  console.log('Cleared existing fleet items');

  for (let i = 0; i < fleet.length; i++) {
    const balloon = fleet[i];

    // Use full path relative to /public/ (e.g., '/images/seed/balloons/nemesis.jpg' -> 'images/seed/balloons/nemesis.jpg')
    const filename = balloon.photo.startsWith('/') ? balloon.photo.slice(1) : balloon.photo;
    const originalName = balloon.photo.split('/').pop() || `balloon-${i + 1}.jpg`;

    // Create Image record (placeholder for the balloon photo)
    const image = await prisma.image.create({
      data: {
        filename: filename,
        originalName: originalName,
        mimeType: 'image/jpeg',
        width: 1200,
        height: 800,
        size: 150000,
        uploadedBy: 'seed',
      },
    });

    // Create Fleet record
    await prisma.fleet.create({
      data: {
        name: balloon.name,
        nickname: balloon.nickname,
        description: balloon.description,
        manufacturer: balloon.specs.manufacturer,
        model: balloon.specs.model,
        year: balloon.specs.year,
        volume: balloon.specs.volume,
        registration: balloon.specs.registration,
        capacity: balloon.specs.capacity,
        features: JSON.stringify(balloon.features),
        imageId: image.id,
        sortOrder: i,
      },
    });

    console.log(`Created fleet item: ${balloon.name} (${balloon.nickname || 'No nickname'})`);
  }

  console.log('');
  console.log(`Fleet seeding complete: ${fleet.length} balloons`);

  // Seed Locations data
  console.log('');
  console.log('Seeding Locations data...');

  await prisma.location.deleteMany({});
  console.log('Cleared existing locations');

  for (let i = 0; i < LOCATIONS.length; i++) {
    const location = LOCATIONS[i];

    await prisma.location.create({
      data: {
        name: location.name,
        description: location.description,
        sortOrder: i,
        isActive: true,
      },
    });

    console.log(`Created location: ${location.name}`);
  }

  console.log('');
  console.log(`Locations seeding complete: ${LOCATIONS.length} locations`);

  // Seed Site Settings
  console.log('');
  console.log('Seeding Site Settings...');

  // Define default settings from constants
  const defaultSettings: Record<string, string> = {
    // Company settings
    [SETTING_KEYS.COMPANY_NAME]: COMPANY.name,
    [SETTING_KEYS.COMPANY_TAGLINE_TOP]: COMPANY.tagline.split(' ').slice(0, 2).join(' '),
    [SETTING_KEYS.COMPANY_TAGLINE_BOTTOM]: COMPANY.tagline.split(' ').slice(2).join(' '),
    [SETTING_KEYS.COMPANY_PHONE]: COMPANY.phoneFormatted,
    [SETTING_KEYS.COMPANY_EMAIL]: COMPANY.email,
    [SETTING_KEYS.COMPANY_CITY]: COMPANY.address.city,
    [SETTING_KEYS.COMPANY_STATE]: COMPANY.address.state,

    // Social settings
    [SETTING_KEYS.SOCIAL_FACEBOOK]: SOCIAL.facebook,
    [SETTING_KEYS.SOCIAL_INSTAGRAM]: SOCIAL.instagram,
    [SETTING_KEYS.SOCIAL_YOUTUBE]: SOCIAL.youtube,
    [SETTING_KEYS.SOCIAL_TRIPADVISOR]: SOCIAL.tripadvisor,

    // Booking settings
    [SETTING_KEYS.BOOKING_URL]: BOOKING.url,
    [SETTING_KEYS.BOOKING_CTA_TEXT]: BOOKING.ctaText,

    // Trust stats
    [SETTING_KEYS.TRUST_STAT_1_VALUE]: TRUST_STATS[0].value,
    [SETTING_KEYS.TRUST_STAT_1_LABEL]: TRUST_STATS[0].label,
    [SETTING_KEYS.TRUST_STAT_2_VALUE]: TRUST_STATS[1].value,
    [SETTING_KEYS.TRUST_STAT_2_LABEL]: TRUST_STATS[1].label,
    [SETTING_KEYS.TRUST_STAT_3_VALUE]: TRUST_STATS[2].value,
    [SETTING_KEYS.TRUST_STAT_3_LABEL]: TRUST_STATS[2].label,
    [SETTING_KEYS.TRUST_STAT_4_VALUE]: TRUST_STATS[3].value,
    [SETTING_KEYS.TRUST_STAT_4_LABEL]: TRUST_STATS[3].label,
  };

  // Upsert each setting (only if it doesn't exist, to preserve manual edits)
  let settingsCreated = 0;
  let settingsSkipped = 0;

  for (const [key, value] of Object.entries(defaultSettings)) {
    const existing = await prisma.siteSettings.findUnique({
      where: { key },
    });

    if (!existing) {
      await prisma.siteSettings.create({
        data: { key, value },
      });
      settingsCreated++;
      console.log(`Created setting: ${key}`);
    } else {
      settingsSkipped++;
    }
  }

  console.log('');
  console.log(`Site Settings seeding complete: ${settingsCreated} created, ${settingsSkipped} already existed`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
