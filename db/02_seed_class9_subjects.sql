-- ============================================================================
-- PTB Visual Learning Platform — Class 9 Subject Seed
-- ----------------------------------------------------------------------------
-- Run this AFTER 01_schema.sql.
-- Inserts the 6 Class 9 subjects shown on the student dashboard.
-- Subject icons live in Supabase Storage; populate icon_url later.
-- ============================================================================

INSERT INTO public.subjects (name, name_ur, class_level, color_hex, order_index, description, is_active)
VALUES
  (
    'Mathematics',
    'ریاضی',
    9,
    '#3B82F6',
    1,
    'Class 9 Punjab Board Mathematics — sets, real numbers, algebraic expressions, factorization, and introductory coordinate geometry.',
    TRUE
  ),
  (
    'Biology',
    'حیاتیات',
    9,
    '#10B981',
    2,
    'Class 9 Punjab Board Biology — introduction to biology, cell structure, biodiversity, and core life processes.',
    TRUE
  ),
  (
    'Chemistry',
    'کیمسٹری',
    9,
    '#F59E0B',
    3,
    'Class 9 Punjab Board Chemistry — fundamentals of chemistry, atomic structure, periodic table, and chemical bonding.',
    TRUE
  ),
  (
    'Physics',
    'طبیعیات',
    9,
    '#8B5CF6',
    4,
    'Class 9 Punjab Board Physics — physical quantities, kinematics, dynamics, turning effect of forces, and gravitation.',
    TRUE
  ),
  (
    'Computer Science',
    'کمپیوٹر سائنس',
    9,
    '#EC4899',
    5,
    'Class 9 Punjab Board Computer Science — problem solving, the binary system, networks, data communication, and HTML basics.',
    TRUE
  ),
  (
    'English',
    'انگریزی',
    9,
    '#64748B',
    6,
    'Class 9 Punjab Board English — prose, poetry, grammar, reading comprehension, and composition skills.',
    TRUE
  );

-- Verify
-- SELECT name, name_ur, class_level, color_hex, order_index FROM public.subjects ORDER BY order_index;
