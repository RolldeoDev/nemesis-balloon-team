# Salt Lake Soaring

A modern website for Salt Lake Soaring, a hot air balloon flight experience company offering scenic flights across Utah's most beautiful landscapes!

# Find us on SaltLakeSoaring.com!
We can't wait to talk to you!!

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Frontend**: React 19, Tailwind CSS 4
- **Database**: SQLite via Prisma ORM (better-sqlite3)
- **Authentication**: NextAuth.js v5
- **Rich Text Editor**: TipTap

## Features

### Public Pages
- **Home** - Hero section, services preview, testimonials, locations, and FAQ highlights
- **About** - Meet the pilots and team
- **Services** - Flight packages and pricing
- **Gallery** - Photo gallery of flights
- **FAQ** - Frequently asked questions by category
- **Contact** - Contact information and form

### Admin Dashboard
Authenticated users can manage:
- FAQs and FAQ categories
- Photo gallery
- Customer testimonials
- Pilot profiles
- Flight services and pricing
- Fleet (balloon) information
- Launch locations
- Site settings
- User accounts

## Getting Started

### Prerequisites
- Node.js 18+
- npm, yarn, pnpm, or bun

### Installation

1. Clone the repository

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Configure the required variables (see `.env` for reference).

4. Initialize the database:
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

5. Run the development server:
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Project Structure

```
src/
├── app/                  # Next.js App Router pages
│   ├── admin/           # Admin dashboard pages
│   ├── about/           # About page
│   ├── contact/         # Contact page
│   ├── faq/             # FAQ page
│   ├── gallery/         # Gallery page
│   └── services/        # Services page
├── components/          # React components
└── lib/                 # Utilities and services
prisma/
├── schema.prisma        # Database schema
└── seed.ts              # Database seed data
public/                  # Static assets
```

## Database

The project uses SQLite for simplicity and portability. The database file is stored at `dev.db` in the project root.

To reset the database:
```bash
npx prisma migrate reset
```

To view/edit data with Prisma Studio:
```bash
npx prisma studio
```
