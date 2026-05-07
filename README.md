# PTB Visual Learning Platform

Visual, animation-first learning for Pakistani Class 9–12 students following the **Punjab Textbook Board** curriculum. Topics are explained through hand-crafted, JSON-driven animations rendered client-side — chemistry reactions, math proofs, physics simulations — so concepts stick.

> **Status:** Foundation phase. UI primitives and design system in place; no pages or database wiring yet.

---

## Tech Stack

- **React 18** + **Vite 5** — fast dev experience, zero-config bundling
- **Tailwind CSS 3** + **@tailwindcss/typography** — utility-first styling with a strict, premium design system
- **Framer Motion** — page transitions and primitive micro-interactions
- **React Router v6** — client-side routing
- **Zustand** — global state (auth/session)
- **Supabase JS** — auth, Postgres database, storage, realtime
- **class-variance-authority** + **clsx** + **tailwind-merge** — typed component variants and safe class composition
- **lucide-react** — iconography
- **Three.js** + **@react-three/fiber** + **@react-three/drei** — reserved for richer 3D physics/biology scenes

---

## Getting Started

### Prerequisites

- Node.js **18.18+** (or 20+)
- npm **9+**

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env and paste your Supabase URL + anon key

# 3. Start the dev server
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## Available Scripts

| Script            | What it does                                    |
| ----------------- | ----------------------------------------------- |
| `npm run dev`     | Starts the Vite dev server with HMR             |
| `npm run build`   | Produces an optimized production bundle in `dist/` |
| `npm run preview` | Serves the production build locally for QA      |
| `npm run lint`    | Runs ESLint across the project                  |

---

## Project Structure

```
src/
├── assets/              # Logos, icons, static images
├── components/
│   ├── ui/              # Button, Card, Badge, Input, Spinner — design-system primitives
│   ├── layout/          # Navbar, Sidebar, Footer
│   ├── content/         # SubjectCard, ChapterList, TopicCard
│   └── animation/
│       └── templates/   # ChemistryTemplate, MathTemplate, PhysicsTemplate
├── pages/
│   └── admin/           # Admin-only views
├── hooks/               # useAuth, useProgress, useTopics
├── store/               # Zustand stores
├── lib/
│   └── queries/         # Supabase query builders
├── App.jsx
└── main.jsx
```

---

## Design System

A refined, light-mode palette tuned for long reading sessions:

- **Canvas** `#FBFAF7` — page background (warm off-white)
- **Surface** `#FFFFFF` — cards, sheets
- **Ink** `#1A1A1F` (default) / `#6B6B72` (muted)
- **Accent** `#3B5BDB` (primary) / `#E8956E` (warm — used for errors and highlights)
- **Premium** `#0F766E`
- **Subjects** — math, biology, chemistry, physics, computer science, english each have a dedicated hue

Type: **Space Grotesk** for display, **Inter** for body, **JetBrains Mono** for code, **Noto Nastaliq Urdu** for Urdu content. Generous radii (`rounded-2xl` / `rounded-3xl`) and two soft shadow tiers (`shadow-soft`, `shadow-lift`).

---

## License & Confidentiality

© 2026 Code Nexus Ltd. — Internal use only. See `PTB_Visual_Learning_Blueprint_CodeNexus_2026.pdf` for the full architectural blueprint.
