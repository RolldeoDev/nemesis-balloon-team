# Phase 6: Pilots Management Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build complete CRUD functionality for Pilots (team members) with image support and JSON array fields.

**Architecture:** Server-side data fetching with Prisma, API routes for mutations, admin page with image picker and dynamic array inputs.

**Tech Stack:** Next.js 16 App Router, Prisma 7, React 19, TypeScript, Tailwind CSS 4

---

## Task 1: Create Pilots Data Service

**Files:**
- Create: `src/lib/services/pilots.ts`

The Prisma Pilot model has:
- id, name, title, bio
- credentials: String (JSON array stored as string)
- highlights: String (JSON array of {label, value} objects stored as string)
- imageId: String? (FK to Image)
- sortOrder: Int

Create service with:
- `getPilots()` - Get all pilots with Image relation, ordered by sortOrder
- `getPilot(id)` - Get single pilot with Image
- `createPilot(data)` - Create pilot (serialize arrays to JSON)
- `updatePilot(id, data)` - Update pilot
- `deletePilot(id)` - Delete pilot
- `getPublicPilots()` - Return pilots formatted for public display matching TeamMember type from @/types (parse JSON arrays, build image src)

Commit: "feat(cms): add pilots data service"

---

## Task 2: Create Pilots API Routes

**Files:**
- Create: `src/app/api/admin/pilots/route.ts`
- Create: `src/app/api/admin/pilots/[id]/route.ts`

**List/Create Route:**
- GET: Return all pilots
- POST: Validate name, title, bio required. credentials/highlights come as arrays, serialize to JSON. Return 201.

**Single Item Route:**
- GET: Return single pilot, 404 if not found
- PUT: Update pilot, serialize arrays to JSON if provided
- DELETE: Delete pilot

Commit: "feat(cms): add pilots API routes"

---

## Task 3: Create Pilots Admin Page

**Files:**
- Create: `src/app/admin/pilots/page.tsx`
- Create: `src/app/admin/pilots/PilotsClient.tsx`

**Features:**
- DataTable with columns: photo (thumbnail), name, title, credentials count, sortOrder
- Modal form with:
  - ImagePicker for pilot photo
  - name, title inputs (required)
  - bio textarea (required)
  - Dynamic credentials list (add/remove string items)
  - Dynamic highlights list (add/remove {label, value} objects)
  - sortOrder input
- Delete confirmation
- Toast notifications

Commit: "feat(cms): add pilots admin page"

---

## Task 4: Seed Pilots Data

**Files:**
- Modify: `prisma/seed.ts`

Add pilots seeding from `src/data/team.ts`:
- Create Image records for pilot photos (placeholder)
- Create Pilot records with credentials/highlights as JSON strings

Commit: "feat(cms): seed pilots data"

---

## Task 5: Update Public Pages with Pilots

**Files:**
- Find and update pages using `teamMembers` from `@/data/team`
- Switch to `getPublicPilots()` from service

Commit: "feat(cms): switch pilots to database content"

---

## Task 6: Verify Build

Run TypeScript check and production build.
