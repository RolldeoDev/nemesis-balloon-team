# Phase 9: Site Settings Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build site-wide settings management including hero images, company info, social links, and booking URLs.

**Architecture:** Key-value store with SiteSettings model, organized admin UI with sections, server-side fetching with caching.

**Tech Stack:** Next.js 16 App Router, Prisma 7, React 19, TypeScript, Tailwind CSS 4

---

## Task 1: Create Site Settings Data Service

**Files:**
- Create: `src/lib/services/settings.ts`

The Prisma SiteSettings model is a simple key-value store:
- id, key (unique), value

Create service with:

**Core Operations:**
- `getSetting(key: string)` - Get single setting value
- `getSettings(keys: string[])` - Get multiple settings as object
- `getAllSettings()` - Get all settings as key-value object
- `setSetting(key: string, value: string)` - Create or update a setting
- `setSettings(settings: Record<string, string>)` - Batch update settings
- `deleteSetting(key: string)` - Delete a setting

**Typed Getters (with defaults from constants.ts):**
- `getCompanySettings()` - Returns { name, tagline, phone, email, address }
- `getSocialSettings()` - Returns { facebook, instagram, youtube, tripadvisor }
- `getBookingSettings()` - Returns { url, ctaText }
- `getHeroImageUrl()` - Returns hero image URL (from Image record or default)
- `getAboutHeroImageUrl()` - Returns about page hero image URL

**Setting Keys to use:**
- `company_name`, `company_tagline`, `company_phone`, `company_email`
- `company_city`, `company_state`
- `social_facebook`, `social_instagram`, `social_youtube`, `social_tripadvisor`
- `booking_url`, `booking_cta_text`
- `hero_image_id` (references Image record)
- `about_hero_image_id` (references Image record)
- `trust_stat_1_value`, `trust_stat_1_label`, etc. (for the 4 trust stats)

Commit: "feat(cms): add site settings data service"

---

## Task 2: Create Site Settings API Routes

**Files:**
- Create: `src/app/api/admin/settings/route.ts`

**Endpoints:**
- GET: Return all settings as key-value object
- PUT: Accept object of settings to update, call `setSettings()`

Single route since settings are managed as a batch.

Commit: "feat(cms): add site settings API route"

---

## Task 3: Create Site Settings Admin Page

**Files:**
- Create: `src/app/admin/settings/page.tsx`
- Create: `src/app/admin/settings/SettingsClient.tsx`

**UI organized in sections:**

1. **Company Information**
   - Company name input
   - Tagline input
   - Phone input
   - Email input
   - City input
   - State input

2. **Social Media Links**
   - Facebook URL
   - Instagram URL
   - YouTube URL
   - TripAdvisor URL

3. **Booking**
   - Booking URL
   - CTA Button Text

4. **Hero Images**
   - Home page hero image (ImagePicker)
   - About page hero image (ImagePicker)

5. **Trust Statistics** (the badges shown on home page)
   - 4 rows of: value input, label input

**Form behavior:**
- Load all settings on page load
- Save button saves all sections at once
- Toast notification on success/error

Commit: "feat(cms): add site settings admin page"

---

## Task 4: Seed Default Settings

Modify `prisma/seed.ts` to seed default settings from constants.ts values.

Commit: "feat(cms): seed default site settings"

---

## Task 5: Update Hero Component to Use Database Settings

**Files:**
- Modify: `src/components/sections/Hero.tsx`

Currently uses `EXTERNAL_IMAGES.flightPhoto` for hero background. Update to:
1. Accept heroImageUrl as prop
2. Update home page to fetch hero image URL and pass to Hero

Also update company info used in Hero to come from settings if needed.

Commit: "feat(cms): hero component uses database settings"

---

## Task 6: Verify Build

Run TypeScript check and production build.
