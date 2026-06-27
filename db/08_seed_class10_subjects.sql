-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Subject Seed
-- ----------------------------------------------------------------------------
-- Run this AFTER 01_schema.sql (and it is independent of the Class 9 seeds).
-- Inserts the 6 Class 10 subjects shown on the student dashboard.
--
-- SAFE TO RE-RUN: each subject is guarded by WHERE NOT EXISTS, so running this
-- file twice will NOT create duplicates. It only touches class_level = 10 rows
-- and never deletes or drops anything — Class 9 data is untouched.
--
-- Colors / order_index mirror the Class 9 subjects (02_seed_class9_subjects.sql)
-- so both class levels share one visual identity per subject.
-- Subject icons live in Supabase Storage; populate icon_url later.
-- ============================================================================

INSERT INTO public.subjects (name, name_ur, class_level, color_hex, order_index, description, is_active)
SELECT 'Mathematics', 'ریاضی', 10, '#3B82F6', 1,
       'Class 10 Punjab Board Mathematics — algebraic manipulation, quadratic equations, matrices, trigonometry, and coordinate geometry.',
       TRUE
WHERE NOT EXISTS (
  SELECT 1 FROM public.subjects WHERE name = 'Mathematics' AND class_level = 10
);

INSERT INTO public.subjects (name, name_ur, class_level, color_hex, order_index, description, is_active)
SELECT 'Biology', 'حیاتیات', 10, '#10B981', 2,
       'Class 10 Punjab Board Biology — gaseous exchange, homeostasis, coordination and control, reproduction, and inheritance.',
       TRUE
WHERE NOT EXISTS (
  SELECT 1 FROM public.subjects WHERE name = 'Biology' AND class_level = 10
);

INSERT INTO public.subjects (name, name_ur, class_level, color_hex, order_index, description, is_active)
SELECT 'Chemistry', 'کیمسٹری', 10, '#F59E0B', 3,
       'Class 10 Punjab Board Chemistry — states of matter, stoichiometry, electrochemistry, reaction kinetics, organic chemistry, and biochemistry.',
       TRUE
WHERE NOT EXISTS (
  SELECT 1 FROM public.subjects WHERE name = 'Chemistry' AND class_level = 10
);

INSERT INTO public.subjects (name, name_ur, class_level, color_hex, order_index, description, is_active)
SELECT 'Physics', 'طبیعیات', 10, '#8B5CF6', 4,
       'Class 10 Punjab Board Physics — simple harmonic motion, waves, sound, geometrical optics, electricity, and electronics.',
       TRUE
WHERE NOT EXISTS (
  SELECT 1 FROM public.subjects WHERE name = 'Physics' AND class_level = 10
);

INSERT INTO public.subjects (name, name_ur, class_level, color_hex, order_index, description, is_active)
SELECT 'Computer Science', 'کمپیوٹر سائنس', 10, '#EC4899', 5,
       'Class 10 Punjab Board Computer Science — programming fundamentals, control structures, functions, and database basics.',
       TRUE
WHERE NOT EXISTS (
  SELECT 1 FROM public.subjects WHERE name = 'Computer Science' AND class_level = 10
);

INSERT INTO public.subjects (name, name_ur, class_level, color_hex, order_index, description, is_active)
SELECT 'English', 'انگریزی', 10, '#64748B', 6,
       'Class 10 Punjab Board English — prose, poetry, grammar, reading comprehension, and composition skills.',
       TRUE
WHERE NOT EXISTS (
  SELECT 1 FROM public.subjects WHERE name = 'English' AND class_level = 10
);

-- Verify
-- SELECT name, name_ur, class_level, color_hex, order_index
-- FROM public.subjects WHERE class_level = 10 ORDER BY order_index;
