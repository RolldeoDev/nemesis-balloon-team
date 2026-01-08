# Phase 5: Testimonials Management Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build complete CRUD functionality for Testimonials.

**Architecture:** Server-side data fetching with Prisma, API routes for mutations, admin page using DataTable.

**Tech Stack:** Next.js 16 App Router, Prisma 7, React 19, TypeScript, Tailwind CSS 4

---

## Task 1: Create Testimonials Data Service

**Files:**
- Create: `src/lib/services/testimonials.ts`

Create service with:
- `getTestimonials()` - Get all testimonials ordered by sortOrder
- `getTestimonial(id)` - Get single testimonial
- `createTestimonial(data)` - Create new testimonial
- `updateTestimonial(id, data)` - Update testimonial
- `deleteTestimonial(id)` - Delete testimonial
- `getPublicTestimonials()` - Get testimonials formatted for public display

The Testimonial model has: id, name, location, rating (1-5), text, date, flightType, sortOrder.

Commit: "feat(cms): add testimonials data service"

---

## Task 2: Create Testimonials API Routes

**Files:**
- Create: `src/app/api/admin/testimonials/route.ts`
- Create: `src/app/api/admin/testimonials/[id]/route.ts`

**List/Create Route:**
- GET: Return all testimonials
- POST: Validate name, location, rating, text, date required

**Single Item Route:**
- GET: Return single testimonial
- PUT: Update testimonial
- DELETE: Delete testimonial

Commit: "feat(cms): add testimonials API routes"

---

## Task 3: Create Testimonials Admin Page

**Files:**
- Create: `src/app/admin/testimonials/page.tsx`
- Create: `src/app/admin/testimonials/TestimonialsClient.tsx`

**Features:**
- DataTable with columns: name, location, rating (star display), flightType, date, sortOrder
- Modal form with: name, location, rating (1-5 select), text (textarea), date (date input), flightType, sortOrder
- Delete confirmation
- Toast notifications

Commit: "feat(cms): add testimonials admin page"

---

## Task 4: Seed Testimonials Data

**Files:**
- Modify: `prisma/seed.ts`

Add testimonials seeding from static data in `src/data/testimonials.ts`.

Commit: "feat(cms): seed testimonials data"

---

## Task 5: Update Public Pages with Testimonials

**Files:**
- Identify pages using static testimonials data and update to use database

Commit: "feat(cms): switch testimonials to database content"

---

## Task 6: Verify Build

Run TypeScript check and production build.
