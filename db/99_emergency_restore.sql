-- ============================================================================
-- EMERGENCY RESTORE — chapters + topics tables, FKs, RLS, triggers, indexes,
--                      and re-seed of Class-9 subjects/chapters/topics.
-- ----------------------------------------------------------------------------
-- Situation: public.chapters and public.topics were DROPPED with CASCADE.
-- That dropped the FK constraints from user_progress.topic_id and
-- analytics_events.topic_id (but left the rows + columns + indexes alone).
--
-- This script:
--   1. Clears orphaned FK data (TRUNCATE user_progress, NULL analytics topic_id)
--   2. Drops & re-seeds Class-9 subjects (table survived, but re-running 02 dupes)
--   3. Recreates chapters and topics tables EXACTLY per 01_schema.sql
--      (UUID PKs, FK to subjects, defaults, CHECK constraints)
--   4. Re-adds FKs from user_progress.topic_id and analytics_events.topic_id
--   5. Re-enables RLS and recreates the 4 policies on chapters/topics
--   6. Recreates trg_topics_set_updated_at trigger
--   7. Recreates idx_topics_chapter, idx_chapters_subject, idx_topics_premium
--   8. Inlines the 4 seed files in order:
--        02_seed_class9_subjects.sql
--        test_seed_phase5b.sql
--        test_seed_phase6_fixed.sql
--        03_seed_class9_chemistry_ch1.sql
--   9. Prints verification (subjects/chapters/topics) into the messages tab
--
-- HOW TO RUN: paste this entire file into the Supabase SQL Editor and click
-- Run. Supabase wraps it as a single implicit transaction — if any step
-- fails the whole script rolls back.
-- ============================================================================


-- ── 1. Clean orphaned FK data ───────────────────────────────────────────────
TRUNCATE public.user_progress;
UPDATE public.analytics_events
   SET topic_id = NULL
 WHERE topic_id IS NOT NULL;


-- ── 2. Reset Class-9 subjects so the 02 seed re-insert doesn't duplicate ────
--      No CASCADE impact: chapters table doesn't exist right now, so there
--      are no children to cascade-delete.
DELETE FROM public.subjects WHERE class_level = 9;


-- ── 3. Drop tables if they still exist (makes script safe to re-run) ────────
DROP TABLE IF EXISTS public.topics   CASCADE;
DROP TABLE IF EXISTS public.chapters CASCADE;


-- ── 3b. Recreate chapters table (exact replica from 01_schema.sql) ──────────
CREATE TABLE public.chapters (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id  UUID        NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  title       TEXT        NOT NULL,
  title_ur    TEXT,
  description TEXT,
  order_index INTEGER     DEFAULT 0,
  is_active   BOOLEAN     DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);


-- ── 4. Recreate topics table (exact replica from 01_schema.sql) ─────────────
CREATE TABLE public.topics (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id      UUID        NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  title           TEXT        NOT NULL,
  title_ur        TEXT,
  explanation     TEXT        NOT NULL,
  explanation_ur  TEXT,
  animation_json  JSONB,
  animation_type  TEXT        CHECK (animation_type IN ('chemistry','math','physics','biology','generic')),
  is_premium      BOOLEAN     DEFAULT FALSE,
  order_index     INTEGER     DEFAULT 0,
  thumbnail_url   TEXT,
  duration_secs   INTEGER     DEFAULT 60,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);


-- ── 5. Re-add FKs from existing tables back to topics ───────────────────────
ALTER TABLE public.user_progress
  ADD CONSTRAINT user_progress_topic_id_fkey
    FOREIGN KEY (topic_id) REFERENCES public.topics(id) ON DELETE CASCADE;

ALTER TABLE public.analytics_events
  ADD CONSTRAINT analytics_events_topic_id_fkey
    FOREIGN KEY (topic_id) REFERENCES public.topics(id) ON DELETE SET NULL;


-- ── 6. RLS + policies for chapters and topics ───────────────────────────────
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics   ENABLE ROW LEVEL SECURITY;

CREATE POLICY chapters_public
  ON public.chapters
  FOR SELECT
  USING (is_active = TRUE);

CREATE POLICY admin_full_access_chapters
  ON public.chapters
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY topics_public
  ON public.topics
  FOR SELECT
  USING (TRUE);

CREATE POLICY admin_full_access_topics
  ON public.topics
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());


-- ── 7. Trigger (set_updated_at function survived the DROP) ──────────────────
CREATE TRIGGER trg_topics_set_updated_at
  BEFORE UPDATE ON public.topics
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();


-- ── 8. Indexes that lived on chapters/topics ────────────────────────────────
CREATE INDEX idx_topics_chapter   ON public.topics(chapter_id);
CREATE INDEX idx_chapters_subject ON public.chapters(subject_id);
CREATE INDEX idx_topics_premium   ON public.topics(is_premium);


-- ============================================================================
-- SEED PHASE — files inlined in the order you specified
-- ============================================================================


-- ── 9. From 02_seed_class9_subjects.sql ─────────────────────────────────────
INSERT INTO public.subjects (name, name_ur, class_level, color_hex, order_index, description, is_active)
VALUES
  ('Mathematics',     'ریاضی',         9, '#3B82F6', 1, 'Class 9 Punjab Board Mathematics — sets, real numbers, algebraic expressions, factorization, and introductory coordinate geometry.', TRUE),
  ('Biology',         'حیاتیات',       9, '#10B981', 2, 'Class 9 Punjab Board Biology — introduction to biology, cell structure, biodiversity, and core life processes.', TRUE),
  ('Chemistry',       'کیمسٹری',       9, '#F59E0B', 3, 'Class 9 Punjab Board Chemistry — fundamentals of chemistry, atomic structure, periodic table, and chemical bonding.', TRUE),
  ('Physics',         'طبیعیات',       9, '#8B5CF6', 4, 'Class 9 Punjab Board Physics — physical quantities, kinematics, dynamics, turning effect of forces, and gravitation.', TRUE),
  ('Computer Science','کمپیوٹر سائنس', 9, '#EC4899', 5, 'Class 9 Punjab Board Computer Science — problem solving, the binary system, networks, data communication, and HTML basics.', TRUE),
  ('English',         'انگریزی',       9, '#64748B', 6, 'Class 9 Punjab Board English — prose, poetry, grammar, reading comprehension, and composition skills.', TRUE);


-- ── 10. From test_seed_phase5b.sql — Math: Real Numbers + 3 topics ──────────
DO $phase5b$
DECLARE
  v_subject_id UUID;
  v_chapter_id UUID;
BEGIN
  SELECT id INTO v_subject_id
  FROM public.subjects
  WHERE name = 'Mathematics' AND class_level = 9
  LIMIT 1;

  IF v_subject_id IS NULL THEN
    RAISE EXCEPTION 'Class 9 Mathematics subject not found.';
  END IF;

  DELETE FROM public.chapters
  WHERE subject_id = v_subject_id AND title = 'Real Numbers';

  INSERT INTO public.chapters (subject_id, title, title_ur, description, order_index, is_active)
  VALUES (
    v_subject_id, 'Real Numbers', 'حقیقی اعداد',
    'A foundation chapter on the real number system: rationals, irrationals, decimal expansions, and the number line.',
    1, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, title_ur, explanation, explanation_ur, animation_type, is_premium, order_index, duration_secs)
  VALUES
    (v_chapter_id, 'Introduction to Real Numbers', 'حقیقی اعداد کا تعارف', $md$
## What are real numbers?

Real numbers are the union of **rational** numbers and **irrational** numbers. Together they fill the entire number line — no gaps, no missing points.

- Every counting number (1, 2, 3, …) is real
- Every fraction (½, −7/3, …) is real
- Numbers like √2 and π are real but **not** rational

### Why this matters

The PTB Class 9 syllabus opens with real numbers because every later chapter — algebra, geometry, trigonometry — assumes you can place any number on the number line.
$md$, $md$
## حقیقی اعداد کیا ہیں؟

حقیقی اعداد ناطق اور غیر ناطق اعداد کا مجموعہ ہیں۔ یہ مل کر مکمل نمبر لائن بناتے ہیں۔
$md$, 'math', FALSE, 1, 90),

    (v_chapter_id, 'Rational vs Irrational', 'ناطق بمقابلہ غیر ناطق', $md$
## Rational numbers

A **rational number** can be written as `p/q`, where `p` and `q` are integers and `q ≠ 0`.

Examples: `1/2`, `−4`, `0.75`, `7`.

## Irrational numbers

An **irrational number** *cannot* be written as a fraction of integers. Its decimal expansion is non-terminating and non-repeating.

Examples: `√2`, `π`, `e`.

> Tip: if you see a non-repeating, non-ending decimal, it's irrational.
$md$, NULL, 'math', FALSE, 2, 120),

    (v_chapter_id, 'Decimal Expansions', 'اعشاری تمدد', $md$
## Three flavours of decimal expansion

1. **Terminating** — ends after a finite number of digits. `1/4 = 0.25`
2. **Recurring** — repeats forever in a pattern. `1/3 = 0.333…`
3. **Non-terminating, non-recurring** — neither ends nor repeats. `√2 = 1.41421356…`

The first two flavours are always *rational*. The third is always *irrational*.

### Quick test

Can you classify `0.142857142857…`? It repeats `142857`, so it's **rational** — and equal to `1/7`.
$md$, NULL, 'math', TRUE, 3, 150);

  RAISE NOTICE 'Phase 5B: chapter % with 3 topics inserted under Mathematics %', v_chapter_id, v_subject_id;
END
$phase5b$;


-- ── 11. From test_seed_phase6_fixed.sql — Pythagoras + Burning Mg + Newton's 2nd Law
DO $phase6$
DECLARE
  v_math_subject_id UUID;
  v_chem_subject_id UUID;
  v_phys_subject_id UUID;
  v_math_chapter_id UUID;
  v_chem_chapter_id UUID;
  v_phys_chapter_id UUID;
BEGIN
  SELECT id INTO v_math_subject_id FROM public.subjects WHERE name='Mathematics' AND class_level=9 LIMIT 1;
  SELECT id INTO v_chem_subject_id FROM public.subjects WHERE name='Chemistry'   AND class_level=9 LIMIT 1;
  SELECT id INTO v_phys_subject_id FROM public.subjects WHERE name='Physics'     AND class_level=9 LIMIT 1;

  IF v_math_subject_id IS NULL THEN RAISE EXCEPTION 'Class 9 Mathematics not found.'; END IF;
  IF v_chem_subject_id IS NULL THEN RAISE EXCEPTION 'Class 9 Chemistry not found.';   END IF;
  IF v_phys_subject_id IS NULL THEN RAISE EXCEPTION 'Class 9 Physics not found.';     END IF;

  -- Math: reuse "Real Numbers" chapter created above
  SELECT id INTO v_math_chapter_id FROM public.chapters
   WHERE subject_id = v_math_subject_id AND title = 'Real Numbers' LIMIT 1;

  IF v_math_chapter_id IS NULL THEN
    INSERT INTO public.chapters (subject_id, title, description, order_index, is_active)
    VALUES (v_math_subject_id, 'Geometry Basics', 'Introductory geometry for Class 9.', 2, TRUE)
    RETURNING id INTO v_math_chapter_id;
  END IF;

  -- Chemistry: "Chemical Reactions" chapter
  SELECT id INTO v_chem_chapter_id FROM public.chapters
   WHERE subject_id = v_chem_subject_id AND title = 'Chemical Reactions' LIMIT 1;

  IF v_chem_chapter_id IS NULL THEN
    INSERT INTO public.chapters (subject_id, title, title_ur, description, order_index, is_active)
    VALUES (v_chem_subject_id, 'Chemical Reactions', 'کیمیائی تعاملات', 'Types of chemical reactions and their observations.', 1, TRUE)
    RETURNING id INTO v_chem_chapter_id;
  END IF;

  -- Physics: "Dynamics" chapter
  SELECT id INTO v_phys_chapter_id FROM public.chapters
   WHERE subject_id = v_phys_subject_id AND title = 'Dynamics' LIMIT 1;

  IF v_phys_chapter_id IS NULL THEN
    INSERT INTO public.chapters (subject_id, title, title_ur, description, order_index, is_active)
    VALUES (v_phys_subject_id, 'Dynamics', 'حرکیات', 'Forces, motion and Newton''s Laws of Motion.', 1, TRUE)
    RETURNING id INTO v_phys_chapter_id;
  END IF;

  DELETE FROM public.topics WHERE title IN ('Pythagoras Theorem', 'Burning Magnesium', 'Newton''s Second Law');

  INSERT INTO public.topics (chapter_id, title, title_ur, explanation, animation_json, animation_type, is_premium, order_index, duration_secs)
  VALUES (
    v_math_chapter_id, 'Pythagoras Theorem', 'فیثاغورث کا نظریہ',
    $md$
## Pythagoras Theorem

In a right-angled triangle, the square of the hypotenuse equals the sum of the squares of the other two sides.

c² = a² + b²

This theorem is the foundation of trigonometry and Euclidean geometry.
    $md$,
    '{"type":"geometric_proof","steps":[{"label":"Start with a right triangle","text":"Draw a right triangle with sides a, b and hypotenuse c.","duration":3500},{"label":"Draw squares on each side","text":"Construct a square on each of the three sides.","duration":3500},{"label":"Proof complete","text":"The area of the square on c equals the combined area of squares on a and b.","duration":4000}]}'::jsonb,
    'math', FALSE, 10, 90
  );

  INSERT INTO public.topics (chapter_id, title, title_ur, explanation, animation_json, animation_type, is_premium, order_index, duration_secs)
  VALUES (
    v_chem_chapter_id, 'Burning Magnesium', 'میگنیشیم کا جلنا',
    $md$
## Burning Magnesium

When magnesium burns in air, it reacts with oxygen to form magnesium oxide — a white powder — with a bright white flame.

2Mg + O₂ → 2MgO

This is an **oxidation reaction** (combustion). Magnesium is the reducing agent; oxygen is the oxidising agent.
    $md$,
    '{"type":"combustion_reaction","equation":"2Mg + O₂ → 2MgO","steps":[{"label":"Reactants","text":"Two magnesium atoms and one oxygen molecule are present separately.","duration":3000},{"label":"Reaction begins","text":"Atoms approach each other — energy is released as a bright white flame.","duration":3500},{"label":"Product formed","text":"Two magnesium oxide (MgO) units are produced as a white powder.","duration":4000}]}'::jsonb,
    'chemistry', FALSE, 10, 120
  );

  INSERT INTO public.topics (chapter_id, title, title_ur, explanation, animation_json, animation_type, is_premium, order_index, duration_secs)
  VALUES (
    v_phys_chapter_id, 'Newton''s Second Law', 'نیوٹن کا دوسرا قانون',
    $md$
## Newton's Second Law of Motion

The acceleration of an object is directly proportional to the net force applied and inversely proportional to its mass.

F = ma

| Quantity | Symbol | SI Unit |
|----------|--------|---------|
| Force | F | Newton (N) |
| Mass | m | kilogram (kg) |
| Acceleration | a | m/s² |
    $md$,
    '{"type":"force_simulation","formula":"F = ma","steps":[{"label":"Object at rest","text":"A 2 kg block sits on a frictionless surface. No force applied.","animate_block":{"to_x":0},"duration":3000},{"label":"Force applied","text":"A net force of F = 10 N is applied horizontally to the block.","animate_block":{"to_x":150},"duration":3500},{"label":"Acceleration","text":"The block accelerates at a = F / m = 10 / 2 = 5 m/s².","animate_block":{"to_x":300},"duration":4000}]}'::jsonb,
    'physics', FALSE, 10, 120
  );

  RAISE NOTICE 'Phase 6: 3 animation-test topics inserted.';
END
$phase6$;


-- ── 12. From 03_seed_class9_chemistry_ch1.sql — Chemistry Chapter 1 + 8 topics
DO $ch1$
DECLARE
  v_subject_id UUID;
  v_chapter_id UUID;
BEGIN
  SELECT id INTO v_subject_id
  FROM public.subjects
  WHERE name = 'Chemistry' AND class_level = 9
  LIMIT 1;

  IF v_subject_id IS NULL THEN
    RAISE EXCEPTION 'Class 9 Chemistry subject not found.';
  END IF;

  -- Wipes the "Chemical Reactions" chapter (and its Burning Magnesium topic)
  -- so this seed owns Chemistry's chapter list. Acceptable because Phase 6's
  -- Burning Magnesium is animation-template test data, not Chapter 1 content.
  DELETE FROM public.chapters WHERE subject_id = v_subject_id;

  INSERT INTO public.chapters (subject_id, title, description, order_index, is_active)
  VALUES (
    v_subject_id,
    'States of Matter and Phase Changes',
    'Introduction to chemistry, states of matter, classification of substances, and solutions.',
    1, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES
    (v_chapter_id, '1.1 What is Chemistry?', $md$
Chemistry is the branch of science that studies matter — its composition, properties, and transformations. It has many specialised branches.

## Branches of Chemistry

- **Physical Chemistry** — Relationship between physical properties and chemical composition of substances.
- **Inorganic Chemistry** — Study of all elements and compounds except organic ones.
- **Organic Chemistry** — Study of hydrocarbons and their derivatives.
- **Environmental Chemistry** — Study of biochemical processes in the environment and human impact.
- **Analytical Chemistry** — Separation and analysis of samples to identify components.
- **Biochemistry** — Chemical reactions of substances in living organisms.
- **Nuclear Chemistry** — Radioactivity, nuclear processes and properties.
- **Polymer Chemistry** — Study of synthesis and properties of polymers and macromolecules.
- **Geochemistry** — Chemical composition of earth, rocks and minerals.
- **Medicinal Chemistry** — Designing and developing pharmaceutical drugs.
- **Astrochemistry** — Study of molecules and reactions in the universe.
$md$, 'chemistry', 1, 60),

    (v_chapter_id, '1.2 States of Matter', $md$
Matter exists in different physical states. Particles in each state behave differently and can transform between states under changing conditions.

### 1.2.1 Phase Change
Melting, Freezing, Boiling, Condensation, Sublimation, Deposition, and Evaporation.

### Other Key Concepts

- **Diffusion** — Spontaneous mixing of particles from higher to lower concentration.
- **Effusion** — Escape of gas molecules through a small hole into a vacuum.
- **Plasma** — Highly ionised gas containing positive ions and electrons.
- **Bose-Einstein Condensates (BEC)** — State of matter formed near absolute zero temperature.
$md$, 'chemistry', 2, 60),

    (v_chapter_id, '1.3 Element, Compound and Mixture', $md$
Pure substances and mixtures form the basic classification of matter.

### 1.3.1 Element
Substance with the same type of atoms and the same atomic number.

### 1.3.2 Compound
Two or more elements chemically combined in a fixed ratio.

### 1.3.3 Mixture
Physical mixing of elements or compounds without a fixed ratio.
$md$, 'chemistry', 3, 60),

    (v_chapter_id, '1.4 Allotropic Forms of Substances', $md$
### 1.4.1 Allotropes
Existence of an element in more than one form in the same physical state — for example **Diamond** and **Graphite** (carbon), **Ozone** (oxygen), and the various forms of **Sulphur**.
$md$, 'chemistry', 4, 60),

    (v_chapter_id, '1.5 Differences between Elements, Compounds and Mixtures', $md$
### Comparison
Differences in composition, separation methods, and chemical properties between elements, compounds, and mixtures — including how each is formed, whether it can be broken down by physical means, and whether properties of constituents are retained.
$md$, 'chemistry', 5, 60),

    (v_chapter_id, '1.6 Solution, Colloidal Solution and Suspension', $md$
Mixtures can be classified by particle size and uniformity.

### 1.6.1 Solution
Homogeneous mixture of two or more substances.

- **Aqueous Solution** — Solution where water is the solvent.
- **Solute & Solvent** — Solute is present in smaller quantity; solvent in larger quantity.

### 1.6.2 Colloidal Solution
Particles larger than in a true solution but smaller than in a suspension — for example milk and fog.

- **Tyndall Effect** — Scattering of light by colloid particles.

### 1.6.3 Suspension
Heterogeneous mixture where large particles eventually settle down.
$md$, 'chemistry', 6, 60),

    (v_chapter_id, '1.7 Formation of Unsaturated and Saturated Solutions', $md$
### 1.7.1 Unsaturated Solution
Can dissolve more solute at a given temperature.

### 1.7.2 Saturated Solution
Cannot dissolve more solute; exists in dynamic equilibrium with undissolved solute.

### Supersaturated Solution
Contains more solute than is required for saturation at that temperature — typically unstable.
$md$, 'chemistry', 7, 60),

    (v_chapter_id, '1.8 Effect of Temperature on the Solubility of Solutes', $md$
### Solubility
Grams of solute that can dissolve in 100 g of solvent at a particular temperature.

### Temperature — Solids and Liquids
Solubility usually **increases** with temperature (an endothermic dissolution).

### Temperature — Gases
Solubility of gases in liquids **decreases** as temperature increases.
$md$, 'chemistry', 8, 60);

  RAISE NOTICE 'Chapter 1 (States of Matter) inserted with 8 topics under chapter %', v_chapter_id;
END
$ch1$;


-- ── 13. Verification — printed to messages tab ──────────────────────────────
DO $verify$
DECLARE
  r RECORD;
BEGIN
  RAISE NOTICE '════════ SUBJECTS ════════';
  FOR r IN SELECT name FROM public.subjects ORDER BY class_level, order_index LOOP
    RAISE NOTICE '  %', r.name;
  END LOOP;

  RAISE NOTICE '════════ CHAPTERS ════════';
  FOR r IN SELECT title FROM public.chapters ORDER BY title LOOP
    RAISE NOTICE '  %', r.title;
  END LOOP;

  RAISE NOTICE '════════ TOPICS ════════';
  FOR r IN SELECT title FROM public.topics ORDER BY title LOOP
    RAISE NOTICE '  %', r.title;
  END LOOP;
END
$verify$;


-- ============================================================================
-- After running this script, run each of these queries individually in the
-- SQL editor (the Results tab only shows the last SELECT in a multi-statement
-- run, so run them one at a time to see all three result sets):
--
--   SELECT name FROM public.subjects;
--   SELECT title FROM public.chapters;
--   SELECT title FROM public.topics;
-- ============================================================================
