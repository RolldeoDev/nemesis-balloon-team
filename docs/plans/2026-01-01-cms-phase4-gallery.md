# Phase 4: Gallery Management Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build complete CRUD functionality for Gallery Images with image upload integration.

**Architecture:** Server-side data fetching with Prisma, API routes for mutations, admin page using ImagePicker for uploads.

**Tech Stack:** Next.js 16 App Router, Prisma 7, React 19, TypeScript, Tailwind CSS 4

---

## Task 1: Create Gallery Data Service

**Files:**
- Create: `src/lib/services/gallery.ts`

Create service with:
- `getGalleryImages(category?)` - Get all images, optionally filtered by category
- `getGalleryImage(id)` - Get single image with related Image data
- `getFeaturedGalleryImages()` - Get featured images only
- `createGalleryImage(data)` - Create new gallery image (links to Image record)
- `updateGalleryImage(id, data)` - Update gallery image
- `deleteGalleryImage(id)` - Delete gallery image (not the underlying Image)
- `getPublicGalleryImages()` - Get images formatted for public display

The GalleryImage model has: id, imageId (FK to Image), title, alt, category, featured, sortOrder.
The Image model has: id, filename, originalName, mimeType, width, height, size, uploadedBy.

Commit: "feat(cms): add gallery data service"

---

## Task 2: Create Gallery API Routes

**Files:**
- Create: `src/app/api/admin/gallery/route.ts`
- Create: `src/app/api/admin/gallery/[id]/route.ts`

**List/Create Route:**
- GET: Return all gallery images, support `?category=` filter
- POST: Validate imageId and alt required, create gallery image

**Single Item Route:**
- GET: Return single gallery image with image data
- PUT: Update gallery image
- DELETE: Delete gallery image

Use same auth pattern as FAQ routes.

Commit: "feat(cms): add gallery API routes"

---

## Task 3: Create Gallery Admin Page

**Files:**
- Create: `src/app/admin/gallery/page.tsx`
- Create: `src/app/admin/gallery/GalleryClient.tsx`

**Features:**
- Grid display of gallery images (not DataTable - visual grid is better for images)
- Filter by category tabs
- Each image card shows: thumbnail, title, category badge, featured star, edit/delete buttons
- Modal form with: ImagePicker, title, alt (required), category select, featured checkbox, sortOrder
- Category options: flight, balloon, landscape, team, celebration
- Delete confirmation

Commit: "feat(cms): add gallery admin page"

---

## Task 4: Seed Gallery Data

**Files:**
- Modify: `prisma/seed.ts`

Add gallery seeding:
- First create Image records for each gallery image (use placeholder data since we don't have real files)
- Then create GalleryImage records linking to the Image records
- Preserve featured flag and categories from static data

Commit: "feat(cms): seed gallery data"

---

## Task 5: Update Public Gallery Page

**Files:**
- Modify: `src/app/gallery/page.tsx`

Change from static import to database fetch using `getPublicGalleryImages()`.

Commit: "feat(cms): switch gallery page to database content"

---

## Task 6: Verify Build

Run TypeScript check and production build.
