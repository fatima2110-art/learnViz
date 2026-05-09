# PTB Visual Learning Platform

Visual, animation-first learning for Pakistani Class 9–12 students following the **Punjab Textbook Board** curriculum. Topics are explained through hand-crafted, JSON-driven animations rendered client-side — chemistry reactions, math proofs, physics simulations — so concepts stick.

> **Status:** Phase 5B complete. Full student-facing app shell is live: authentication, dashboard, and complete subject → chapter → topic deep navigation are wired to Supabase. Animation engine is planned for Phase 6.

---

## Tech Stack

| Layer | Library / Tool |
|---|---|
| Framework | React 18 + Vite 5 |
| Styling | Tailwind CSS 3 + @tailwindcss/typography |
| Animation | Framer Motion 11 |
| 3D (hero) | Three.js + @react-three/fiber + @react-three/drei (lazy-loaded) |
| Routing | React Router v6 |
| Global state | Zustand |
| Backend / DB | Supabase JS (Postgres, Auth, Storage) |
| Markdown | react-markdown |
| Icons | lucide-react |
| Class utils | class-variance-authority + clsx + tailwind-merge |
| Fonts | Space Grotesk (display) · Inter (body) · JetBrains Mono (code) · Noto Nastaliq Urdu |

---

## Getting Started

### Prerequisites

- Node.js **18.18+** (or 20+)
- npm **9+**
- A Supabase project with the schema from `db/01_schema.sql`

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env — paste your Supabase URL + anon key:
#   VITE_SUPABASE_URL=https://xxxx.supabase.co
#   VITE_SUPABASE_ANON_KEY=eyJ...

# 3. Apply the database schema
# Paste db/01_schema.sql into the Supabase SQL editor and run it.

# 4. Seed Class 9 subjects
# Run db/02_seed_class9_subjects.sql in the Supabase SQL editor.

# 5. (Optional) Add test content
# Run db/test_seed_phase5b.sql to insert a sample chapter + 3 topics
# under Class 9 Mathematics for development testing.

# 6. Start the dev server
npm run dev
```

The app runs at `http://localhost:5173`.

---

## Available Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Starts the Vite dev server with HMR |
| `npm run build` | Produces an optimized production bundle in `dist/` |
| `npm run preview` | Serves the production build locally for QA |
| `npm run lint` | Runs ESLint across the project |

---

## Routing

```
/                     → LandingPage          (public, PublicLayout)
/pricing              → Pricing              (public, PublicLayout)
/login                → Login                (auth-only layout)
/register             → Register             (auth-only layout)

/dashboard            → Dashboard            (protected, AppLayout)
/subject/:id          → SubjectView          (protected, AppLayout)
/chapter/:id          → ChapterView          (protected, AppLayout)
/topic/:id            → TopicView            (protected, AppLayout)
/progress             → Progress             (protected, AppLayout)
/settings             → Settings             (protected, AppLayout)
/admin/*              → AdminPlaceholder     (protected + requireAdmin)
```

**Layout hierarchy:**
- Public routes render inside `PublicLayout` (Navbar + Footer)
- Auth pages use a standalone `AuthLayout` (no Navbar/Footer)
- Protected routes render inside `ProtectedRoute → AppLayout` (collapsible Sidebar + scrollable main content area + mobile drawer)

---

## Project Structure

```
src/
├── App.jsx                  # Route tree
├── main.jsx
│
├── pages/
│   ├── LandingPage.jsx      # 8-section marketing page + Three.js hero
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Pricing.jsx
│   ├── Dashboard.jsx        # Stats strip, Continue Learning, subjects grid, Recent Activity
│   ├── SubjectView.jsx      # Chapter list for a subject (color-tinted header band)
│   ├── ChapterView.jsx      # Topic grid for a chapter (breadcrumb + premium badges)
│   ├── TopicView.jsx        # Animation player + Markdown tabs + related topics rail
│   ├── Progress.jsx         # Placeholder
│   ├── Settings.jsx         # Placeholder
│   ├── NotFound.jsx
│   └── admin/
│       └── AdminPlaceholder.jsx
│
├── components/
│   ├── ui/
│   │   ├── Button.jsx       # variant: primary | secondary | ghost
│   │   ├── Badge.jsx        # variant: subtle | premium | outline
│   │   ├── Card.jsx
│   │   ├── Input.jsx
│   │   ├── FieldError.jsx
│   │   ├── Spinner.jsx
│   │   ├── Toaster.jsx      # Toast notification overlay
│   │   └── Tabs.jsx         # Accessible tab strip (Explanation / اردو / Notes)
│   ├── layout/
│   │   ├── Navbar.jsx       # Public top bar (logo, nav links, CTA)
│   │   ├── Footer.jsx
│   │   ├── PublicLayout.jsx # Navbar + <Outlet /> + Footer
│   │   ├── Sidebar.jsx      # App sidebar with nav items + collapse toggle
│   │   └── AppLayout.jsx    # Sidebar + mobile drawer + main scroll area
│   ├── content/
│   │   ├── SubjectCard.jsx  # aspect-square card with color tint, progress bar, MotionLink
│   │   ├── ChapterCard.jsx  # Row card linking to ChapterView
│   │   └── TopicCard.jsx    # Grid card with premium lock, duration badge
│   ├── landing/
│   │   ├── HeroScene.jsx    # Three.js 3D animated scene (lazy-loaded)
│   │   └── HeroSceneFallback.jsx
│   ├── auth/
│   │   ├── AuthLayout.jsx
│   │   └── AuthIllustration.jsx
│   ├── AuthProvider.jsx     # Subscribes to Supabase onAuthStateChange, hydrates Zustand
│   ├── ProtectedRoute.jsx   # Redirects to /login if unauthenticated
│   └── Logo.jsx
│
├── hooks/
│   ├── useAuth.js           # Supabase sign-in / sign-up / sign-out helpers
│   ├── useSubjects.js       # Loads subjects for profile.class_level
│   ├── useChapters.js       # useChaptersBySubject(subjectId), useChapter(id)
│   ├── useTopics.js         # useTopicsByChapter, useTopic, useRelatedTopics, useTopicProgress
│   ├── useAccess.js         # canView(topic) — free vs premium access logic
│   └── useMediaQuery.js
│
├── store/
│   ├── authStore.js         # Zustand: { user, profile, isAdmin, session }
│   └── toastStore.js        # Zustand: toast queue + toast.success/error helpers
│
└── lib/
    ├── cn.js                # clsx + tailwind-merge helper
    ├── supabase.js          # Supabase client singleton
    └── queries/
        ├── subjects.js      # getSubjectsByClass(classLevel), getSubjectById(id)
        ├── chapters.js      # getChaptersBySubject(subjectId), getChapterById(id)
        ├── topics.js        # getTopicsByChapter, getTopicById, getRelatedTopics, getProgressForTopic
        ├── progress.js      # markTopicWatched(userId, topicId)
        └── users.js         # User profile helpers

db/
├── 01_schema.sql            # Full Postgres schema (subjects, chapters, topics, user_progress)
├── 02_seed_class9_subjects.sql  # Class 9 subjects (Math, Physics, Chemistry, Biology, CS, English)
└── test_seed_phase5b.sql    # Dev test data: "Real Numbers" chapter + 3 topics under Class 9 Maths
```

---

## Database Schema Overview

Four core tables (all in the `public` schema):

| Table | Key columns |
|---|---|
| `subjects` | `id`, `name`, `name_ur`, `class_level`, `color_hex`, `description`, `is_active` |
| `chapters` | `id`, `subject_id`, `title`, `title_ur`, `description`, `order_index`, `is_active` |
| `topics` | `id`, `chapter_id`, `title`, `title_ur`, `explanation` (Markdown), `explanation_ur`, `animation_type`, `is_premium`, `order_index`, `duration_secs` |
| `user_progress` | `id`, `user_id`, `topic_id`, `watched`, `watched_at` |

Run `db/01_schema.sql` in the Supabase SQL editor to create all tables, indexes, and RLS policies. Seed files run after the schema.

---

## Design System

A refined light-mode palette tuned for long reading sessions:

| Token | Value | Usage |
|---|---|---|
| `canvas` | `#FBFAF7` | Page background (warm off-white) |
| `surface` | `#FFFFFF` | Cards, sheets |
| `ink` | `#1A1A1F` | Primary text |
| `ink-muted` | `#6B6B72` | Secondary text, captions |
| `accent` | `#3B5BDB` | CTA buttons, links, focus rings |
| `accent-warm` | `#E8956E` | Errors, highlights, premium badge |
| `premium` | `#0F766E` | Premium/pro indicators |

**Subject palette** — each subject has a dedicated hue used for card tints, progress bars, and icon colors:

| Subject | CSS token |
|---|---|
| Mathematics | `subject-math` |
| Biology | `subject-bio` |
| Chemistry | `subject-chem` |
| Physics | `subject-phys` |
| Computer Science | `subject-cs` |
| English | `subject-eng` |

**Typography:** Space Grotesk (`font-display`) · Inter (`font-body`) · JetBrains Mono (`font-mono`) · Noto Nastaliq Urdu (`font-urdu`, `dir="rtl"`)

**Radii & shadows:** `rounded-2xl` / `rounded-3xl` throughout; two elevation tiers — `shadow-soft` (resting) and `shadow-lift` (hover).

---

## Feature Phases

| Phase | Deliverables |
|---|---|
| 1–3 | Supabase schema, RLS policies, auth wiring, Zustand stores, core query layer |
| 4A | Navbar, Footer, PublicLayout, AppLayout shell |
| 4B | Full 8-section landing page; Three.js 3D hero (lazy-loaded with Suspense fallback) |
| 5A | Collapsible Sidebar, mobile drawer, AppLayout rewrite; Dashboard (stats strip, subjects grid, Continue Learning, Recent Activity) |
| 5B | SubjectView → ChapterView → TopicView deep navigation; SubjectCard, ChapterCard, TopicCard; Tabs component; react-markdown explanation panels; premium paywall card; related topics rail; progress marking |
| 6 (planned) | JSON-driven animation engine (math, chemistry, physics templates) |

---

## Development Notes

**React 18 StrictMode double-invocation:** In development, React intentionally mounts → unmounts → remounts every component to surface side-effects. `useRef` values **persist** across this cycle while state resets. Any `useEffect` that uses a ref as a "fetch-once" guard must not `return` before the actual fetch — doing so causes the first mount's cleanup to cancel the fetch and the remount to skip it, leaving loading state permanently `true`. The `cancelled` boolean pattern (inside the effect closure, reset each invocation) is the correct guard for concurrent fetches.

**Urdu content:** Urdu text is rendered with `dir="rtl"` and the `font-urdu` (Noto Nastaliq Urdu) class. Topic explanations support both English Markdown (`explanation`) and Urdu Markdown (`explanation_ur`), toggled via the Tabs component on TopicView.

**Premium access:** `useAccess` reads the user's subscription tier from the Zustand profile and exposes `canView(topic)` — free users can view non-premium topics; premium topics show a paywall card with an upgrade CTA.

---

## License & Confidentiality

© 2026 Code Nexus Ltd. — Internal use only. See `PTB_Visual_Learning_Blueprint_CodeNexus_2026.pdf` for the full architectural blueprint.
