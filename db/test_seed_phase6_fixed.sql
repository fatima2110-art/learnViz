-- ============================================================================
-- PTB Visual Learning Platform — Phase 6 Animation Engine Test Seed
-- ----------------------------------------------------------------------------
-- Inserts 3 topics (Pythagoras, Burning Magnesium, Newton's 2nd Law) each
-- carrying a populated animation_json payload for testing the 4 template types.
--
-- Idempotent: deletes existing topics by title under the same chapter/subject
-- before re-inserting. Safe to re-run.
--
-- Prerequisites:
--   01_schema.sql   — schema already applied
--   02_seed_class9_subjects.sql — Class 9 subjects exist
--   test_seed_phase5b.sql — "Real Numbers" chapter exists under Class 9 Math
--
-- Three test scenarios:
--   1. Pythagoras Theorem   → MathTemplate (geometric_proof)
--   2. Burning Magnesium    → ChemistryTemplate (combustion_reaction)
--   3. Newton's Second Law  → PhysicsTemplate (force_simulation)
-- ============================================================================

DO $BODY$
DECLARE
  v_math_subject_id UUID;
  v_chem_subject_id UUID;
  v_phys_subject_id UUID;
  v_math_chapter_id UUID;
  v_chem_chapter_id UUID;
  v_phys_chapter_id UUID;
BEGIN

  -- ── Resolve subjects ──────────────────────────────────────────────────────
  SELECT id INTO v_math_subject_id FROM public.subjects
  WHERE name = 'Mathematics' AND class_level = 9 LIMIT 1;

  SELECT id INTO v_chem_subject_id FROM public.subjects
  WHERE name = 'Chemistry' AND class_level = 9 LIMIT 1;

  SELECT id INTO v_phys_subject_id FROM public.subjects
  WHERE name = 'Physics' AND class_level = 9 LIMIT 1;

  IF v_math_subject_id IS NULL THEN
    RAISE EXCEPTION 'Class 9 Mathematics not found — run 02_seed_class9_subjects.sql first.';
  END IF;
  IF v_chem_subject_id IS NULL THEN
    RAISE EXCEPTION 'Class 9 Chemistry not found — run 02_seed_class9_subjects.sql first.';
  END IF;
  IF v_phys_subject_id IS NULL THEN
    RAISE EXCEPTION 'Class 9 Physics not found — run 02_seed_class9_subjects.sql first.';
  END IF;

  -- ── Ensure chapters exist ─────────────────────────────────────────────────

  -- Math: reuse existing "Real Numbers" chapter (created in phase5b seed)
  SELECT id INTO v_math_chapter_id FROM public.chapters
  WHERE subject_id = v_math_subject_id AND title = 'Real Numbers' LIMIT 1;

  IF v_math_chapter_id IS NULL THEN
    INSERT INTO public.chapters (subject_id, title, description, order_index, is_active)
    VALUES (v_math_subject_id, 'Geometry Basics', 'Introductory geometry for Class 9.', 2, TRUE)
    RETURNING id INTO v_math_chapter_id;
  END IF;

  -- Chemistry: "Reactions" chapter
  SELECT id INTO v_chem_chapter_id FROM public.chapters
  WHERE subject_id = v_chem_subject_id AND title = 'Chemical Reactions' LIMIT 1;

  IF v_chem_chapter_id IS NULL THEN
    INSERT INTO public.chapters (subject_id, title, title_ur, description, order_index, is_active)
    VALUES (
      v_chem_subject_id,
      'Chemical Reactions',
      'کیمیائی تعاملات',
      'Types of chemical reactions and their observations.',
      1, TRUE
    )
    RETURNING id INTO v_chem_chapter_id;
  END IF;

  -- Physics: "Dynamics" chapter
  SELECT id INTO v_phys_chapter_id FROM public.chapters
  WHERE subject_id = v_phys_subject_id AND title = 'Dynamics' LIMIT 1;

  IF v_phys_chapter_id IS NULL THEN
    INSERT INTO public.chapters (subject_id, title, title_ur, description, order_index, is_active)
    VALUES (
      v_phys_subject_id,
      'Dynamics',
      'حرکیات',
      'Forces, motion and Newton''s Laws of Motion.',
      1, TRUE
    )
    RETURNING id INTO v_phys_chapter_id;
  END IF;

  -- ── Clean up prior test runs ──────────────────────────────────────────────
  DELETE FROM public.topics WHERE title IN (
    'Pythagoras Theorem',
    'Burning Magnesium',
    'Newton''s Second Law'
  );

  -- ── Topic 1: Pythagoras Theorem — MathTemplate (geometric_proof) ──────────
  INSERT INTO public.topics (
    chapter_id, title, title_ur,
    explanation, animation_json, animation_type,
    is_premium, order_index, duration_secs
  ) VALUES (
    v_math_chapter_id,
    'Pythagoras Theorem',
    'فیثاغورث کا نظریہ',
    $md$
## Pythagoras Theorem

In a right-angled triangle, the square of the hypotenuse equals the sum of the squares of the other two sides.

c² = a² + b²

This theorem is the foundation of trigonometry and Euclidean geometry.
    $md$,
    '{
      "type": "geometric_proof",
      "steps": [
        {
          "label": "Start with a right triangle",
          "text": "Draw a right triangle with sides a, b and hypotenuse c.",
          "duration": 3500
        },
        {
          "label": "Draw squares on each side",
          "text": "Construct a square on each of the three sides.",
          "duration": 3500
        },
        {
          "label": "Proof complete",
          "text": "The area of the square on c equals the combined area of squares on a and b.",
          "duration": 4000
        }
      ]
    }'::jsonb,
    'math',
    FALSE, 10, 90
  );

  -- ── Topic 2: Burning Magnesium — ChemistryTemplate (combustion_reaction) ──
  INSERT INTO public.topics (
    chapter_id, title, title_ur,
    explanation, animation_json, animation_type,
    is_premium, order_index, duration_secs
  ) VALUES (
    v_chem_chapter_id,
    'Burning Magnesium',
    'میگنیشیم کا جلنا',
    $md$
## Burning Magnesium

When magnesium burns in air, it reacts with oxygen to form magnesium oxide — a white powder — with a bright white flame.

2Mg + O₂ → 2MgO

This is an **oxidation reaction** (combustion). Magnesium is the reducing agent; oxygen is the oxidising agent.
    $md$,
    '{
      "type": "combustion_reaction",
      "equation": "2Mg + O₂ → 2MgO",
      "steps": [
        {
          "label": "Reactants",
          "text": "Two magnesium atoms and one oxygen molecule are present separately.",
          "duration": 3000
        },
        {
          "label": "Reaction begins",
          "text": "Atoms approach each other — energy is released as a bright white flame.",
          "duration": 3500
        },
        {
          "label": "Product formed",
          "text": "Two magnesium oxide (MgO) units are produced as a white powder.",
          "duration": 4000
        }
      ]
    }'::jsonb,
    'chemistry',
    FALSE, 10, 120
  );

  -- ── Topic 3: Newton's Second Law — PhysicsTemplate (force_simulation) ──────
  INSERT INTO public.topics (
    chapter_id, title, title_ur,
    explanation, animation_json, animation_type,
    is_premium, order_index, duration_secs
  ) VALUES (
    v_phys_chapter_id,
    'Newton''s Second Law',
    'نیوٹن کا دوسرا قانون',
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
    '{
      "type": "force_simulation",
      "formula": "F = ma",
      "steps": [
        {
          "label": "Object at rest",
          "text": "A 2 kg block sits on a frictionless surface. No force applied.",
          "animate_block": { "to_x": 0 },
          "duration": 3000
        },
        {
          "label": "Force applied",
          "text": "A net force of F = 10 N is applied horizontally to the block.",
          "animate_block": { "to_x": 150 },
          "duration": 3500
        },
        {
          "label": "Acceleration",
          "text": "The block accelerates at a = F / m = 10 / 2 = 5 m/s².",
          "animate_block": { "to_x": 300 },
          "duration": 4000
        }
      ]
    }'::jsonb,
    'physics',
    FALSE, 10, 120
  );

  RAISE NOTICE 'Phase 6 seed complete: 3 animation test topics inserted.';
END $BODY$;

-- Verify
-- SELECT t.title, t.animation_type, jsonb_array_length(t.animation_json->'steps') AS steps,
--        c.title AS chapter, s.name AS subject
-- FROM public.topics t
-- JOIN public.chapters c ON c.id = t.chapter_id
-- JOIN public.subjects s ON s.id = c.subject_id
-- WHERE t.title IN ('Pythagoras Theorem','Burning Magnesium','Newton''s Second Law')
-- ORDER BY s.name;
