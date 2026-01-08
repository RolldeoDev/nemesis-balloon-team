# Phase 8: Fleet Management Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build complete CRUD functionality for Fleet (balloons) with specs and features.

**Architecture:** Server-side data fetching with Prisma, API routes for mutations, admin page with specs fields and dynamic features list.

**Tech Stack:** Next.js 16 App Router, Prisma 7, React 19, TypeScript, Tailwind CSS 4

---

## Task 1: Create Fleet Data Service

**Files:**
- Create: `src/lib/services/fleet.ts`

The Prisma Fleet model has:
- id, name, nickname?, description
- manufacturer, model, year (Int), volume, registration, capacity (Int)
- features: String (JSON array)
- imageId: String? (FK to Image)
- sortOrder: Int

Create service with:
- `getFleet()` - Get all fleet items with Image, ordered by sortOrder
- `getFleetItem(id)` - Get single item with Image
- `createFleetItem(data)` - Create fleet item (serialize features to JSON)
- `updateFleetItem(id, data)` - Update fleet item
- `deleteFleetItem(id)` - Delete fleet item
- `getPublicFleet()` - Return fleet formatted for public display matching Balloon type from @/types

Commit: "feat(cms): add fleet data service"

---

## Task 2: Create Fleet API Routes

**Files:**
- Create: `src/app/api/admin/fleet/route.ts`
- Create: `src/app/api/admin/fleet/[id]/route.ts`

Standard CRUD routes with auth check. Validate name, description, manufacturer, model, year, volume, registration, capacity required.

Commit: "feat(cms): add fleet API routes"

---

## Task 3: Create Fleet Admin Page

**Files:**
- Create: `src/app/admin/fleet/page.tsx`
- Create: `src/app/admin/fleet/FleetClient.tsx`

**Features:**
- DataTable with columns: photo, name, nickname, manufacturer/model, year, capacity, sortOrder
- Modal form with:
  - ImagePicker for balloon photo
  - name, nickname inputs
  - description textarea
  - Specs section: manufacturer, model, year, volume, registration, capacity
  - Dynamic features list (add/remove strings)
  - sortOrder input

Commit: "feat(cms): add fleet admin page"

---

## Task 4: Seed Fleet Data

Modify `prisma/seed.ts` to add fleet seeding from `src/data/fleet.ts`.

Commit: "feat(cms): seed fleet data"

---

## Task 5: Update Public Pages with Fleet

Find and update pages using `fleet` from `@/data/fleet` to use database.

Commit: "feat(cms): switch fleet to database content"

---

## Task 6: Verify Build

Run TypeScript check and production build.
