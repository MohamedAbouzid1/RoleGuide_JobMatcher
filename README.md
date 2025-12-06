# RoleGuide - Immigration Pathway Platform

A SaaS platform connecting Arabic-speaking professionals (nurses, pharmacists, doctors) with German employers and providing personalized immigration roadmaps.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Database

**Option A: Supabase (Recommended)**
1. Create account at [supabase.com](https://supabase.com)
2. Create new project
3. Get connection string from Settings → Database
4. Update `.env.local`:
   ```env
   DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres"
   ```

**Option B: Local PostgreSQL**
```bash
# Create database
createdb roleguide

# Update .env.local
DATABASE_URL="postgresql://user:password@localhost:5432/roleguide"
```

### 3. Generate Auth Secret
```bash
openssl rand -base64 32
```
Update `.env.local` with the generated secret:
```env
NEXTAUTH_SECRET="<your-generated-secret>"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Initialize Database
```bash
# Generate Prisma client
npx prisma generate

# Create database tables
npx prisma db push

# (Optional) Open Prisma Studio to view database
npx prisma studio
```

### 5. Run Development Server
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) - you'll be redirected to `/ar` (Arabic default locale).

## 📋 Features Implemented

### ✅ Authentication
- User registration (Candidate/Employer roles)
- Login with NextAuth v5
- Session management
- Role-based access control

### ✅ Multi-language Support
- **Arabic** (primary, with RTL support)
- **German**
- **English**
- Language switcher with visual flags
- All UI strings fully translated

### ✅ Candidate Features
- **Smart Assessment Form**
  - Multi-step questionnaire
  - Collects profession, German level, experience, education, budget
- **Intelligent Pathway Recommendation**
  - Analyzes profile and recommends: Work Visa, Chancenkarte, or Ausbildung
  - Estimates timeline (6-36 months)
  - Estimates costs (€3,000-€15,000)
  - Calculates readiness score (0-100)
- **Personalized Roadmap**
  - Visual timeline with milestones
  - Profession-specific steps
  - Detailed resources and tips for each milestone
  - Progress tracking
- **Candidate Dashboard**
  - Progress overview
  - Next 3 upcoming milestones
  - Recent applications
  - Quick actions
- **Job Browsing**
  - Filter by profession, city, German level
  - View job details
  - Apply to jobs
  - Track application status

### ✅ Employer Features
- Register as employer
- Company profile setup
- Job posting API (POST /api/jobs)

### ✅ Job System
- Active job listings
- Job filtering and search
- Application submission
- Application management API

### ✅ Landing Page
- Hero section with CTAs
- How it works (Candidates & Employers)
- Features showcase
- Stats display
- Responsive design

## 🏗️ Tech Stack

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL (via Supabase or local)
- **ORM**: Prisma
- **Authentication**: NextAuth v5
- **Styling**: Tailwind CSS + shadcn/ui
- **Forms**: React Hook Form + Zod validation
- **i18n**: next-intl with RTL support
- **Deployment**: Vercel-ready

## 📁 Project Structure

```
src/
├── app/
│   ├── [locale]/              # Locale-based routes
│   │   ├── (auth)/            # Auth pages (login, register)
│   │   ├── (candidate)/       # Candidate portal
│   │   ├── (employer)/        # Employer portal
│   │   └── (public)/          # Landing page
│   └── api/                   # API routes
├── components/
│   ├── ui/                    # shadcn/ui components
│   ├── candidate/             # Candidate-specific components
│   ├── employer/              # Employer-specific components
│   └── shared/                # Shared components
├── lib/
│   ├── prisma.ts              # Database client
│   ├── auth.ts                # Auth configuration
│   ├── assessment-logic.ts    # Smart pathway algorithm
│   └── validations.ts         # Zod schemas
├── messages/                  # Translation files (ar, de, en)
└── types/                     # TypeScript types
```

## 🧪 Testing the Application

### Candidate Flow
1. Go to `/ar/auth/register`
2. Select "Job Seeker (Candidate)"
3. Fill in: email, first name, last name, profession, current country, password
4. Login at `/ar/auth/login`
5. Complete assessment at `/ar/candidate/assessment`
6. View personalized roadmap at `/ar/candidate/roadmap`
7. Browse jobs at `/ar/candidate/jobs`

### Employer Flow
1. Go to `/ar/auth/register`
2. Select "Employer"
3. Fill in company details
4. Login at `/ar/auth/login`
5. Post jobs via API or employer dashboard (TODO)

### Language Switching
- Click the language switcher (🇸🇦/🇩🇪/🇬🇧)
- URL changes: `/ar/...` → `/de/...` → `/en/...`
- Layout switches to RTL for Arabic

## 🎯 Key Algorithms

### Assessment Algorithm
Located in `src/lib/assessment-logic.ts`:

**Nurses:**
- B2+ German → Work Visa (6-12 months, €4,000)
- A2+ German → Ausbildung (24-36 months, €10,000)
- No German → Not Decided (36 months, €15,000)

**Pharmacists:**
- C1+ German → Work Visa (12-18 months, €6,500)
- B1+ German → Chancenkarte (18 months, €8,000)
- Below B1 → Not Decided

**Other Professions:**
- B1+ & 2+ years exp → Chancenkarte
- B2+ & 3+ years exp → Work Visa
- Otherwise → Not Decided

Each pathway generates specific milestones:
- Language exams
- Credential evaluation
- Job applications
- Visa applications
- Profession-specific steps

## 🔐 Environment Variables

Create `.env.local` with:

```env
# Database (Supabase or local PostgreSQL)
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
```

## 📦 Available Scripts

```bash
# Development
npm run dev          # Start dev server

# Build
npm run build        # Build for production
npm run start        # Start production server

# Database
npx prisma generate  # Generate Prisma client
npx prisma db push   # Push schema to database
npx prisma studio    # Open database GUI

# Linting
npm run lint         # Run ESLint
```

## 🚧 Remaining Work (for full MVP)

See `PROGRESS.md` for detailed breakdown. Key remaining items:

1. **Employer Job Posting UI** (create/edit jobs)
2. **Job Detail Page** with application form
3. **Employer Dashboard** with stats and applications
4. **Candidate Profile Page** (edit profile)
5. **Applications Management** (view/filter/update status)
6. **Seed Data** for testing
7. **Error Handling** improvements
8. **Loading States** for async operations

Estimated time to complete: **12-16 hours**

## 📖 API Routes

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/[...nextauth]` - NextAuth endpoints

### Candidates
- `POST /api/candidates/assessment` - Submit assessment
- `GET /api/candidates/profile` - Get candidate profile (TODO)
- `PUT /api/candidates/profile` - Update profile (TODO)

### Jobs
- `GET /api/jobs` - List active jobs (with filters)
- `POST /api/jobs` - Create job (employer only)
- `GET /api/jobs/[id]` - Get job details (TODO)
- `PUT /api/jobs/[id]` - Update job (TODO)

### Applications
- `GET /api/applications` - Get user's applications
- `POST /api/applications` - Submit application
- `PUT /api/applications/[id]` - Update application status (TODO)

## 🌍 Supported Locales

- **ar** (Arabic) - Default, RTL layout
- **de** (German)
- **en** (English)

Access via URL: `/ar/...`, `/de/...`, `/en/...`

## 🎨 Customization

### Colors
Edit `tailwind.config.ts` and `src/app/globals.css` to customize:
- Primary color
- Secondary color
- Background colors
- Border radius

### Translations
Edit files in `src/messages/`:
- `ar.json` - Arabic
- `de.json` - German
- `en.json` - English

### Assessment Logic
Modify `src/lib/assessment-logic.ts` to adjust:
- Pathway recommendations
- Timeline calculations
- Cost estimates
- Milestone generation

## 🐛 Troubleshooting

### "Prisma Client not generated"
```bash
npx prisma generate
```

### "Database connection error"
- Check `DATABASE_URL` in `.env.local`
- Ensure database is running
- For Supabase: verify connection string is correct

### "NextAuth session undefined"
- Generate new `NEXTAUTH_SECRET`
- Clear browser cookies
- Restart dev server

### RTL not working
- Ensure `dir="rtl"` is set in layout for `/ar` locale
- Check `tailwindcss-rtl` plugin is installed
- Use logical properties (`start`/`end` instead of `left`/`right`)

## 📊 Database Schema

See `prisma/schema.prisma` for full schema. Key models:
- **User** - Auth and base user info
- **CandidateProfile** - Candidate details
- **EmployerProfile** - Employer/company details
- **Job** - Job postings
- **Application** - Job applications
- **Assessment** - Completed assessments
- **Roadmap** - Personalized roadmaps
- **Progress** - Milestone tracking

## 🤝 Contributing

1. Follow existing code structure
2. Use TypeScript strictly
3. Validate all inputs with Zod
4. Add translations for new UI strings
5. Test in all 3 locales (ar, de, en)
6. Ensure RTL layout works for Arabic

## 📄 License

Private project - All rights reserved

## 👨‍💻 Development Team

Solo founder project

---

**Next Steps**: See `PROGRESS.md` for detailed implementation status and next steps.
