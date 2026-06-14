# CLAUDE.md — PTB Visual Learning Platform

> Project-binding instructions for Claude Code in this repo. Loaded automatically on every conversation. **Read this first.** The `design-taste-frontend` skill (at [.claude/skills/taste-skill/SKILL.md](.claude/skills/taste-skill/SKILL.md)) is the secondary reference, layered on top — when its rules conflict with this file, **this file wins**.

---

## 1. Design system — ground truth

Defined in [tailwind.config.js](tailwind.config.js) and locked by Blueprint §5 (`PTB_Visual_Learning_Blueprint_CodeNexus_2026.pdf`). Non-negotiable.

### Colors

| Token | Hex | Use |
|---|---|---|
| `canvas` | `#FBFAF7` | Page background — warm off-white |
| `surface` | `#FFFFFF` | Cards, sheets |
| `border` | `#EBE8E2` | All hairlines |
| `ink` / `ink.muted` | `#1A1A1F` / `#6B6B72` | Primary / secondary text |
| `accent` / `accent.warm` | `#3B5BDB` / `#E8956E` | Primary CTAs · focus rings / errors · highlights |
| `premium` | `#0F766E` | Premium badges, success markers |
| `subject.{math,bio,chem,phys,cs,eng}` | see config | Subject identity colors |

### Typography

- `font-display` → **Space Grotesk** (400–700) — headlines, buttons, titles
- `font-sans` → **Inter** (400–600) — body
- `font-mono` → **JetBrains Mono** (400) — code, equations, numbers
- `font-urdu` → **Noto Nastaliq Urdu** (400–600) — Urdu content blocks

### Other

- Radii: `rounded-2xl` (16px) primary; `rounded-3xl` (24px) for hero surfaces
- Shadows: `shadow-soft` resting; `shadow-lift` interactive
- **Light theme only** — no dark mode in MVP
- Icons: **lucide-react** exclusively

---

## 2. `design-taste-frontend` skill — project overrides

The upstream skill is installed verbatim from [leonxlnx/taste-skill](https://github.com/leonxlnx/taste-skill). Do **not** edit `.claude/skills/taste-skill/SKILL.md` — overrides go here.

### Project rules take precedence

| Skill rule | Project rule | Why |
|---|---|---|
| §3 Rule 1 — Ban Inter; use Geist/Outfit/Cabinet Grotesk/Satoshi | **Keep Inter for body, Space Grotesk for display** | Locked by Blueprint §5 design system |
| §2 + §7 — Use Phosphor or Radix icons exclusively | **Use lucide-react** | Already a uniform dependency across all components |
| §3 Rule 2 — "Lila ban": no AI purple/blue | **Keep `accent` `#3B5BDB` and `subject.phys` `#8B5CF6`** | Deliberate brand choices tied to PTB subject identities, not AI cliché |
| §3 Rule 4 / §7 — Ban 3-column card layouts | **Allowed for Pricing (3 plans) and SubjectCards (6-card 2×3 grid)** | Forced asymmetry would feel arbitrary when the count is semantically fixed |
| §2 — Anti-emoji policy [CRITICAL] | **Emojis permitted in student-facing micro-affordances** (dashboard greetings, subject markers, status). **Banned** in admin UIs, error messages, code, and technical content | Audience is Class 9–12 students; clinical sterility hurts engagement here |
| §3 Rule 1 — `tracking-tighter` for display | **Use `tracking-tight` (-0.025em)** | `tracking-tighter` collides with Urdu glyph spacing in mixed-language headings |

### Adjust the baseline dials

- `DESIGN_VARIANCE`: **6** (skill default 8) — premium but not artsy; this is edtech, not a portfolio site
- `MOTION_INTENSITY`: **5** (skill default 6) — perpetual micro-interactions on interior pages; reserve scrolltelling/parallax for the marketing landing page only
- `VISUAL_DENSITY`: **4** (skill default 4) — keep; matches the airy reading aesthetic

### Apply verbatim

§4 Creative Proactivity, §5 Performance Guardrails, §7 AI Tells (no pure black, no fake names, no filler words, no Unsplash, no `99.99%`-style fake stats), §9 Bento Paradigm, §10 Pre-flight checklist — all good.

---

## 3. Project-specific contracts the skill doesn't cover

### Bilingual content (English + Urdu)

- Urdu strings live in `*_ur` columns (`name_ur`, `title_ur`, `explanation_ur`) — see [db/01_schema.sql](db/01_schema.sql).
- Urdu blocks must use the `font-urdu` class. Do **not** force `dir="rtl"` at the app level — Urdu is a content concern, not a layout concern.
- Never machine-translate. Urdu strings are authored by domain experts.

#### `t()` fallback gotcha — critical

`t('some.key') ?? 'fallback'` **never reaches the fallback.** The `useLanguage` hook returns the key string itself (e.g., `"login.whoAreYou"`) when a translation is missing — that string is truthy, so `??` skips the fallback silently and raw keys appear on screen.

**Rule:** For any page where translations haven't been authored yet, **remove `useLanguage` entirely and hardcode English strings directly.** Only use `t()` where the key is confirmed to exist in `translations.js`.

### Pakistani market conventions

- Currency: **PKR** shown as `PKR 499` (not `Rs.499`, not `₨499`). Comma-separated thousands: `PKR 3,999`.
- Phone format: `+92 309 3885154`.
- Placeholder names: realistic Pakistani names (Ayesha Khan, Bilal Ahmad, Fatima Sheikh, Hassan Raza). No "John Doe", and avoid the lazy "Ali" / "Muhammad" alone.

### JSON-driven animation engine

- Topics carry an `animation_json` payload (JSONB on `topics`). The client-side template renderer in [src/components/animation/templates/](src/components/animation/templates/) interprets it. See Blueprint §4 for chemistry/math/physics JSON shapes.
- **Never inline animation logic in pages.** Always go through `<TemplateSelector>` so admins can author via JSON without code changes.

### Database & RLS

- Schema lives in [db/](db/), run by hand in Supabase SQL Editor in numerical order.
- Public tables (`subjects`, `chapters`, `topics`) — readable by anonymous visitors.
- User-scoped tables (`users`, `user_progress`, `subscriptions`, `analytics_events`) — owner-restricted via RLS; admins (`role='admin'`) get full access via the `is_admin()` SECURITY DEFINER helper.
- **Never DROP tables once content exists.** All schema evolution goes in a new numbered file (`NN_alter_*.sql`).

### Routing & layouts

- Public routes wrap in `PublicLayout` (Navbar + Footer).
- Authenticated student routes wrap in `AppLayout` (Sidebar + Outlet).
- Admin routes wrap in `AdminLayout` and require `requireAdmin` on `<ProtectedRoute>`.
- Auth pages (`/login`, `/register`) use their own `AuthLayout` — split-screen, no global chrome.

#### Auth entry points — three-role system

| Route | Visibility | Who |
|---|---|---|
| `/login` | Public | Academy Student (secret key) + Academy Owner (email/password) |
| `/admin-login` | **Private — not linked anywhere** | Super admin only |

- `/login` uses a **role-selector modal overlay** pattern: two role cards always rendered; clicking a card opens a `fixed z-50` modal while the cards dim to `opacity-0.4` with `pointer-events-none` behind it. Mode state: `'role-select' | 'secret-key' | 'email'`.
- `/admin-login` signs in, hydrates, checks `profile.role === 'super_admin'`, and immediately signs out non-admins. **Never link to `/admin-login` from any public page.**
- Landing page hero has **no admin button** — removed intentionally. Super admin accesses the platform by typing the URL directly.

### Stack lock

- **React 18 + Vite 5** — not Next.js. The skill's RSC rules in §2 do not apply.
- State: **Zustand** for global (auth, toast); local `useState` otherwise.
- Tailwind: **v3** with the existing config file. Do **not** use v4 syntax (`@theme`, `@source`).
- Backend: **Supabase only** for MVP — no separate Node server.

---

## 4. Completed feature map

### Auth & login (2026-06-06)
- [src/pages/auth/LoginPage.jsx](src/pages/auth/LoginPage.jsx) — Role selector + modal overlay
- [src/pages/auth/AdminLoginPage.jsx](src/pages/auth/AdminLoginPage.jsx) — Private super admin login

### Admin panel (Phase 7 — 2026-05-09)
Full panel at `/admin/*`: sidebar nav, content CRUD (subjects/chapters/topics), user management, subscription management, analytics, JSON animation builder.

### Academy — student enrollment workflow (Step 10 — 2026-06-06)

| File | Purpose |
|---|---|
| [src/components/academy/CredentialsModal.jsx](src/components/academy/CredentialsModal.jsx) | Displays `XXXX-XXXX-XXXX-XXXX` key; Copy / WhatsApp actions |
| [src/components/academy/EnrollStudentModal.jsx](src/components/academy/EnrollStudentModal.jsx) | Zod form → calls `enroll-student` edge function |
| [src/components/academy/RejectStudentModal.jsx](src/components/academy/RejectStudentModal.jsx) | Reason textarea → sets student to `suspended` |
| [src/components/academy/RevokeAccessModal.jsx](src/components/academy/RevokeAccessModal.jsx) | Hard-stop: suspends user + revokes secret key |
| [src/components/academy/BulkApproveModal.jsx](src/components/academy/BulkApproveModal.jsx) | Post-bulk-approval credential roster |
| [src/pages/academy/StudentsPage.jsx](src/pages/academy/StudentsPage.jsx) | Active/Suspended tabs, class filter, enroll + revoke |
| [src/pages/academy/AcademyPendingStudentsPage.jsx](src/pages/academy/AcademyPendingStudentsPage.jsx) | Approval queue with bulk select |

Approval calls hit the `approve-student` Supabase edge function. Single: `{ student_id }`. Bulk: `{ student_ids: [] }`. Credentials are issued **only** at approval time.
