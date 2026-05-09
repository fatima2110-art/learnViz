-- ============================================================================
-- PTB Visual Learning Platform — Phase 5B Test Seed
-- ----------------------------------------------------------------------------
-- Adds one chapter ("Real Numbers") under Class 9 Mathematics with three
-- topics. Uses subject lookup by name+class so it works regardless of the
-- generated subject UUID.
--
-- Idempotent: safe to re-run. The script:
--   1. Removes the chapter named "Real Numbers" under Class 9 Mathematics
--      and its child topics (FK CASCADE).
--   2. Re-inserts the chapter and three topics fresh.
--
-- Run AFTER 02_seed_class9_subjects.sql.
-- Delete this file (and its rows) once Phase 5B testing is done if desired.
-- ============================================================================

DO $$
DECLARE
  v_subject_id UUID;
  v_chapter_id UUID;
BEGIN
  -- Resolve Class 9 Mathematics
  SELECT id INTO v_subject_id
  FROM public.subjects
  WHERE name = 'Mathematics' AND class_level = 9
  LIMIT 1;

  IF v_subject_id IS NULL THEN
    RAISE EXCEPTION
      'Class 9 Mathematics subject not found. Run 02_seed_class9_subjects.sql first.';
  END IF;

  -- Clean up prior run (chapter + cascading topics)
  DELETE FROM public.chapters
  WHERE subject_id = v_subject_id AND title = 'Real Numbers';

  -- Insert chapter
  INSERT INTO public.chapters (subject_id, title, title_ur, description, order_index, is_active)
  VALUES (
    v_subject_id,
    'Real Numbers',
    'حقیقی اعداد',
    'A foundation chapter on the real number system: rationals, irrationals, decimal expansions, and the number line.',
    1,
    TRUE
  )
  RETURNING id INTO v_chapter_id;

  -- Topics
  INSERT INTO public.topics
    (chapter_id, title, title_ur, explanation, explanation_ur, animation_type, is_premium, order_index, duration_secs)
  VALUES
    (
      v_chapter_id,
      'Introduction to Real Numbers',
      'حقیقی اعداد کا تعارف',
      $md$
## What are real numbers?

Real numbers are the union of **rational** numbers and **irrational** numbers. Together they fill the entire number line — no gaps, no missing points.

- Every counting number (1, 2, 3, …) is real
- Every fraction (½, −7/3, …) is real
- Numbers like √2 and π are real but **not** rational

### Why this matters

The PTB Class 9 syllabus opens with real numbers because every later chapter — algebra, geometry, trigonometry — assumes you can place any number on the number line.
$md$,
      $md$
## حقیقی اعداد کیا ہیں؟

حقیقی اعداد ناطق اور غیر ناطق اعداد کا مجموعہ ہیں۔ یہ مل کر مکمل نمبر لائن بناتے ہیں۔
$md$,
      'math',
      FALSE,
      1,
      90
    ),
    (
      v_chapter_id,
      'Rational vs Irrational',
      'ناطق بمقابلہ غیر ناطق',
      $md$
## Rational numbers

A **rational number** can be written as `p/q`, where `p` and `q` are integers and `q ≠ 0`.

Examples: `1/2`, `−4`, `0.75`, `7`.

## Irrational numbers

An **irrational number** *cannot* be written as a fraction of integers. Its decimal expansion is non-terminating and non-repeating.

Examples: `√2`, `π`, `e`.

> Tip: if you see a non-repeating, non-ending decimal, it's irrational.
$md$,
      NULL,
      'math',
      FALSE,
      2,
      120
    ),
    (
      v_chapter_id,
      'Decimal Expansions',
      'اعشاری تمدد',
      $md$
## Three flavours of decimal expansion

1. **Terminating** — ends after a finite number of digits. `1/4 = 0.25`
2. **Recurring** — repeats forever in a pattern. `1/3 = 0.333…`
3. **Non-terminating, non-recurring** — neither ends nor repeats. `√2 = 1.41421356…`

The first two flavours are always *rational*. The third is always *irrational*.

### Quick test

Can you classify `0.142857142857…`? It repeats `142857`, so it's **rational** — and equal to `1/7`.
$md$,
      NULL,
      'math',
      TRUE,
      3,
      150
    );

  RAISE NOTICE 'Phase 5B seed: chapter % with 3 topics inserted under Mathematics %', v_chapter_id, v_subject_id;
END $$;

-- Verify
-- SELECT c.title AS chapter, t.title, t.is_premium, t.order_index
-- FROM public.chapters c
-- JOIN public.topics t ON t.chapter_id = c.id
-- WHERE c.title = 'Real Numbers'
-- ORDER BY t.order_index;
