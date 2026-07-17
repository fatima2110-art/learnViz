# VisioLab — AI Simulation Engine (current)

Documentation of the content engine currently used to generate, preview, save, and
show interactive simulations. Covers what exists today only.

---

## 1. What it is

An admin (super_admin) picks a Class → Subject → Chapter → Topic, describes what the
simulation should show, and an LLM (Gemini, via a Supabase Edge Function) generates a
**single self-contained HTML document** — one `<canvas>` + vanilla JavaScript, no
external libraries or CDNs. That HTML is called the **`code_payload`**.

The admin previews it live, can ask for an update in plain language, and saves it.
Saved simulations are linked to a topic and shown to students inside a sandboxed
`<iframe>` on that topic's page.

---

## 2. Database

**Migration file:** `db/35_simulations.sql` (run manually in the Supabase SQL editor —
not auto-applied by any tool).

### Table `public.simulations`
| Column | Type | Notes |
|---|---|---|
| `id` | uuid, PK | |
| `topic_id` | uuid → `topics(id)` | |
| `subject_id` | uuid → `subjects(id)` | |
| `class_level` | integer (9–12) | matches `subjects.class_level` convention |
| `code_payload` | text | the full self-contained HTML document |
| `description` | text | reserved column; not written by the current flow |
| `created_by` | uuid → `users(id)` | |
| `is_published` | boolean, default true | |
| `created_at` / `updated_at` | timestamptz | `updated_at` auto-bumped by trigger |

### View `public.all_simulations`
Joins `simulations ⨝ topics ⨝ chapters ⨝ subjects`, exposing:
`sim_id, topic, topic_id, subject, subject_id, class_level, code_payload, description,
is_published, created_at, updated_at`. Defined with `security_invoker = true`, so RLS
on `simulations` still applies through the view.

### RLS
Mirrors the existing role pattern used elsewhere in this project:
- **Public / student read:** `SELECT` where `is_published = true`.
- **super_admin:** full access (insert/update/delete/read drafts), checked inline via
  `EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'super_admin')`.

At most **one published simulation per topic** — saving a new one demotes any
previously published row for that topic.

---

## 3. Backend — Supabase Edge Functions

Deployed by pasting a single self-contained file into the Supabase Dashboard's
function editor (this account has no local Supabase CLI access), so each function has
no local `../_shared` imports — only remote imports (`jsr:`, `esm.sh:`).

### `generate-simulation`
- **Auth:** requires a super_admin bearer token (verified against `users.role`).
- **Provider:** Gemini by default (`GEMINI_API_KEY` secret, model
  `gemini-2.5-flash` unless `GEMINI_MODEL` is set). A Fireworks/Qwen path exists
  behind `LLM_PROVIDER=fireworks` but is inactive.
- **Request body:**
  `{ subject, className, topic, details, customPrompt, imageBase64?, existingCode?, updateInstruction? }`
- **Output contract enforced by the system prompt:**
  - ONE complete HTML document, starting with `<html>` and ending with `</html>`.
    No markdown fences, no prose.
  - Fully self-contained: plain HTML + CSS + vanilla JS + Canvas 2D only. No CDNs,
    no `<link>`, no imports, no libraries (no p5.js / Three.js / Matter.js).
  - The `<script>` must contain: state variables → `update(dt)` → `draw()` →
    `loop(){ update(); draw(); requestAnimationFrame(loop); }` → input handlers → a
    resize handler.
  - On-canvas labels / step text are allowed and preserved — the model does **not**
    output a separate hidden lesson/guide block.
  - When `existingCode` + `updateInstruction` are given, the model modifies the
    existing HTML per the instruction and returns the complete updated document
    (same endpoint handles both generate and update).
- **Response:** `{ code_payload: "<html>...</html>" }` or `{ error }`.

### `suggest-requirements`
Still deployed (auth-gated the same way) but not currently wired into the admin UI —
kept available, unused.

---

## 4. Frontend

### 4.1 Data access — `src/lib/simulations/simulationsApi.js`
The single place the app talks to the `simulations` table / `all_simulations` view
and to the Edge Functions:
- `getPublishedSimulation(topicId)` — student read path.
- `listSimulations()` — admin list (from `all_simulations`, newest `updated_at` first).
- `getSimulationById(id)` — full row + the topic's `chapter_id`/`title`, used to
  restore the admin's cascade selection when opening a saved simulation. No LLM call.
- `deleteSimulation(id)`.
- `generateSimulationPayload(payload)` — calls the `generate-simulation` Edge
  Function with the current super_admin session token attached.
- `saveSimulation({ id, topicId, subjectId, classLevel, codePayload })` — `id` present
  → `UPDATE` that row (republish); `id` absent → demote any published row for the
  topic, then `INSERT` a new published row.

### 4.2 Persistent generator state — `src/store/simGeneratorStore.js`
A small Zustand store (same pattern as the project's existing `authStore` /
`toastStore`), mounted independently of the router, so it is **not** tied to any one
page's lifecycle:
```
classLevel, subjectId, chapterId, topicId,
details, customPrompt, imageBase64, imageName,
generatedHtml,     // the current code_payload shown in the preview
baselineHtml,      // last saved/loaded HTML — used to detect unsaved edits
savedId,           // set once a row is saved/loaded → subsequent Save becomes Republish
loadedTopicLabel,  // topic title, shown in the "editing saved" badge
```
Cleared only by explicit action (`reset()` via "Start new") or after a fresh
Generate — never on mount, so navigating away and back preserves an unsaved
simulation exactly as left.

### 4.3 Live preview — `src/components/simulation/SimulationFrame.jsx`
Renders a `code_payload` in a sandboxed iframe:
```jsx
<iframe srcDoc={processed} sandbox="allow-scripts allow-same-origin" ... />
```
The generated HTML is rendered **exactly as produced** — nothing is stripped. Before
rendering, `processPayload()` injects (wrapper-only, adds no visible content):
- an **auto-scale-to-fit** script (`document.body.style.zoom`, never upscales past
  1×), so the simulation fits its container without scrollbars;
- a **runtime error catcher** (`window.onerror` / `unhandledrejection`) that paints a
  small red banner inside the iframe if the generated script throws.

`fill` prop switches between the admin's full-bleed preview panel and the student
page's fixed-height frame.

### 4.4 Admin — Generator page
**Route:** `/admin/simulations/new` · **Component:**
`src/components/admin/GenerateSimulation.jsx` · **Nav label:** "Generate Sim".

Two-panel layout:
- **Left panel:** Class → Subject → Chapter → Topic cascade (picking a topic
  pre-fills Details from that topic's existing `explanation` text); Details and
  Custom prompt textareas; optional reference image (converted to a base64 data URL
  and sent as `imageBase64`); **Generate Simulation** button.
- **Main panel:** live preview (empty state before generation), with **View code**
  and **Open in new tab** utilities. Once a simulation exists: an **Update
  instruction** box + button (re-invokes the same Edge Function with
  `existingCode` + `updateInstruction`, replacing the preview in place — never saves
  automatically), and the save action:
  - No `savedId` yet → button reads **"Save simulation"** (inserts a new row, then
    sets `savedId`).
  - `savedId` set (opened from a saved row, or already saved once) → button reads
    **"Republish"** (updates that same row; no new row created) and a badge reads
    "Editing saved simulation: *topic*"; a secondary **"Save as new"** button inserts
    a fresh row and switches editing to that new copy.
- **Start new** clears the store (form + preview + `savedId`) to begin from scratch.

### 4.5 Admin — Saved Simulations page
**Route:** `/admin/simulations` · **Component:**
`src/pages/admin/SavedSimulationsPage.jsx` · **Nav label:** "Simulations".

- Lists every simulation via `listSimulations()`, newest-edited first, as cards
  (topic, subject + class, last-edited date, Published/Draft badge).
- **Search** (topic text) and **filter** (class, subject) — client-side over the
  loaded list.
- **Delete** — `confirm()` → `deleteSimulation()` → row removed from the list.
- **Click a card** → loads that simulation into the generator's persistent store
  (class/subject/chapter/topic + `code_payload` + `savedId`) and navigates to
  `/admin/simulations/new`. No LLM call on open. If the generator currently holds
  unsaved changes (`generatedHtml` differs from `baselineHtml`), a confirm dialog
  ("Discard unsaved changes?") gates the switch.
- Empty state links to `/admin/simulations/new` for a fresh (unloaded) generator.

### 4.6 Student — Topic page
**File:** `src/pages/TopicView.jsx` (route `/topic/:id`, unchanged otherwise).

On load, fetches the topic's published simulation via `getPublishedSimulation`. If
one exists, it renders inside the "interactive" section of the page via
`<SimulationFrame code={sim.code_payload} title={topic.title} />`, alongside the
topic's own `explanation` text (the book/lesson content, stored on `topics` and
unrelated to the generator). If no published simulation exists for the topic, that
section is simply omitted.

---

## 5. End-to-end flow

```
Admin picks Class/Subject/Chapter/Topic
        │
        ▼
Generate Simulation ──POST──▶ generate-simulation Edge Function ──▶ Gemini
        │                                                              │
        ◀──────────────────────── code_payload (HTML) ────────────────┘
        ▼
Live preview (sandboxed iframe, rendered as-is)
        │
        ├── Update instruction ──▶ same Edge Function (existingCode + updateInstruction) ──▶ new code_payload
        │
        ▼
Save simulation ──▶ INSERT into `simulations` (savedId set)
        or
Republish ──▶ UPDATE the same `simulations` row (savedId already set)
        or
Save as new ──▶ INSERT a new row, switch savedId to it
        │
        ▼
Student opens /topic/:id ──▶ getPublishedSimulation(topic_id) ──▶ SimulationFrame (iframe)
```

---

## 6. Key files reference

| Concern | File |
|---|---|
| DB schema | `db/35_simulations.sql` |
| Edge Function (generate/update) | `supabase/functions/generate-simulation/index.ts` |
| Edge Function (unused helper) | `supabase/functions/suggest-requirements/index.ts` |
| Data access | `src/lib/simulations/simulationsApi.js` |
| Persistent generator state | `src/store/simGeneratorStore.js` |
| Sandboxed preview | `src/components/simulation/SimulationFrame.jsx` |
| Admin — generate/update/save | `src/components/admin/GenerateSimulation.jsx` |
| Admin — generator route wrapper | `src/pages/admin/GenerateSimulationPage.jsx` |
| Admin — saved list/search/filter/delete/load | `src/pages/admin/SavedSimulationsPage.jsx` |
| Student — topic content + simulation | `src/pages/TopicView.jsx` |
| Admin nav | `src/pages/admin/AdminLayout.jsx` ("Simulations", "Generate Sim") |
| Routes | `src/App.jsx` (`/admin/simulations`, `/admin/simulations/new`, student `/topic/:id`) |

---

## 7. Deliberate constraints (by design)

- Generated simulations are **vanilla Canvas 2D only** — no CDNs or libraries — so
  they run reliably inside the sandboxed iframe without extra network requests.
- The generator never auto-saves; **Update** only changes the in-memory preview.
- At most one published simulation per topic at a time.
- The generator's form + unsaved preview persist across navigation (Zustand store
  outside the router), so switching pages never loses unsaved work.
- This engine only ever reads/writes the `simulations` table and the topic's existing
  `explanation` field (read-only, for pre-filling Details) — it does not touch auth,
  roles, payments, or any other content table.
