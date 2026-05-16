-- ============================================================================
-- PTB Visual Learning Platform — Class 9 Chemistry, Chapter 1 Seed
-- ----------------------------------------------------------------------------
-- WHY THIS FILE EXISTS — and NOT a DROP TABLE / recreate script:
--
-- The schema in 01_schema.sql defines `chapters` and `topics` with UUID
-- primary keys, RLS policies, triggers, indexes, and FK relationships from
-- user_progress and analytics_events. DROP TABLE ... CASCADE would also
-- drop every policy/trigger/index AND every row in user_progress and
-- analytics_events that references a topic — and force a full schema
-- rebuild. The frontend (src/lib/queries/*.js, src/pages/admin/content/*.jsx)
-- is also locked to the existing column names (subject_id, title, title_ur,
-- explanation, order_index, is_active).
--
-- This file maps the extracted syllabus data into the existing schema:
--   • The "chapter"  → one row in public.chapters
--   • The 8 "topics" → rows in public.topics
--   • The "subtopics" → Markdown content inside topics.explanation
--     (the schema has no subtopics table; topics ARE the leaf nodes and
--      TopicEditor renders explanation through ReactMarkdown).
--
-- HOW DATA IS CLEARED:
--   We DELETE (not TRUNCATE/DROP) only the Class-9 Chemistry chapters.
--   The FK chapters→topics is ON DELETE CASCADE, so dependent topics go
--   with them. user_progress.topic_id is also ON DELETE CASCADE — any
--   user progress on the deleted topics is lost (acceptable in dev).
-- ============================================================================


-- ── 0. (Optional) drop the rogue `subtopics` table if a previous SQL run
--      created one. It is NOT part of 01_schema.sql.
DROP TABLE IF EXISTS public.subtopics CASCADE;


-- ── 1. Surgical reset: clear only Class-9 Chemistry chapters/topics.
DELETE FROM public.chapters
WHERE subject_id IN (
  SELECT id FROM public.subjects
  WHERE name = 'Chemistry' AND class_level = 9
);


-- ── 2. Insert chapter + 8 topics atomically.
DO $$
DECLARE
  v_subject_id UUID;
  v_chapter_id UUID;
BEGIN
  SELECT id INTO v_subject_id
  FROM public.subjects
  WHERE name = 'Chemistry' AND class_level = 9
  LIMIT 1;

  IF v_subject_id IS NULL THEN
    RAISE EXCEPTION
      'Class 9 Chemistry subject not found. Run 02_seed_class9_subjects.sql first.';
  END IF;

  INSERT INTO public.chapters (subject_id, title, description, order_index, is_active)
  VALUES (
    v_subject_id,
    'States of Matter and Phase Changes',
    'Introduction to chemistry, states of matter, classification of substances, and solutions.',
    1,
    TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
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

  RAISE NOTICE 'Inserted chapter % with 8 topics.', v_chapter_id;
END $$;


-- ============================================================================
-- VERIFICATION (run these manually after the seed):
--
--   SELECT c.title, COUNT(t.id) AS topic_count
--   FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.subject_id = (
--     SELECT id FROM public.subjects WHERE name = 'Chemistry' AND class_level = 9
--   )
--   GROUP BY c.id, c.title;
--
--   -- Expect: "States of Matter and Phase Changes" | 8
-- ============================================================================
