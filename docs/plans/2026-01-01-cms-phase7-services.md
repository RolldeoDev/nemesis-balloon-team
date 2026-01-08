# Phase 7: Services Management Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build complete CRUD functionality for Services (flight packages) with pricing and dynamic array fields.

**Architecture:** Server-side data fetching with Prisma, API routes for mutations, admin page with rich editing.

**Tech Stack:** Next.js 16 App Router, Prisma 7, React 19, TypeScript, Tailwind CSS 4

---

## Task 1: Create Services Data Service

**Files:**
- Create: `src/lib/services/services.ts`

The Prisma Service model has:
- id, name, slug (unique), tagline, description
- price: Int (in cents or dollars)
- priceNote: String?
- duration: String
- includes: String (JSON array stored as string)
- highlights: String (JSON array stored as string)
- imageId: String? (FK to Image)
- featured: Boolean
- bookingUrl: String
- sortOrder: Int

Create service with:
- `getServices()` - Get all services with Image relation, ordered by sortOrder
- `getService(id)` - Get single service with Image
- `getServiceBySlug(slug)` - Get service by slug
- `getFeaturedService()` - Get the featured service
- `createService(data)` - Create service (serialize arrays to JSON)
- `updateService(id, data)` - Update service
- `deleteService(id)` - Delete service
- `getPublicServices()` - Return services formatted for public display matching Service type from @/types

Commit: "feat(cms): add services data service"

---

## Task 2: Create Services API Routes

**Files:**
- Create: `src/app/api/admin/services/route.ts`
- Create: `src/app/api/admin/services/[id]/route.ts`

**List/Create Route:**
- GET: Return all services
- POST: Validate name, slug, tagline, description, duration, bookingUrl required. includes/highlights come as arrays. Return 201.

**Single Item Route:**
- GET: Return single service, 404 if not found
- PUT: Update service
- DELETE: Delete service

Commit: "feat(cms): add services API routes"

---

## Task 3: Create Services Admin Page

**Files:**
- Create: `src/app/admin/services/page.tsx`
- Create: `src/app/admin/services/ServicesClient.tsx`

**Features:**
- DataTable with columns: name, slug, price (formatted), featured (badge), sortOrder
- Modal form with:
  - ImagePicker for service image
  - name, slug (auto-generated from name) inputs
  - tagline input
  - description textarea
  - price input (number)
  - priceNote input
  - duration input
  - bookingUrl input
  - featured checkbox
  - Dynamic includes list (add/remove strings)
  - Dynamic highlights list (add/remove strings)
  - sortOrder input
- Delete confirmation
- Toast notifications

Commit: "feat(cms): add services admin page"

---

## Task 4: Seed Services Data

**Files:**
- Modify: `prisma/seed.ts`

Add services seeding from `src/data/services.ts`:
- Create Image records for service images (placeholder)
- Create Service records with includes/highlights as JSON strings

Commit: "feat(cms): seed services data"

---

## Task 5: Update Public Pages with Services

**Files:**
- Find and update pages using `services` from `@/data/services`
- Switch to database fetching via service functions

Commit: "feat(cms): switch services to database content"

---

## Task 6: Verify Build

Run TypeScript check and production build.
