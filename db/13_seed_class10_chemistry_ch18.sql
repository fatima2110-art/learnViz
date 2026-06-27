-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Chemistry, Chapter 18 Seed
-- Salts  (Book Chapter 18 — Class 10 book's 5th chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: PECTAA / Ahsan Publishers "Chemistry 10" (National Curriculum 2023).
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Chemistry; Urdu NULL;
-- animation_type = 'chemistry'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Salts'
  AND subject_id IN (
    SELECT id FROM public.subjects WHERE name = 'Chemistry' AND class_level = 10
  );

DO $$
DECLARE
  v_subject_id UUID;
  v_chapter_id UUID;
BEGIN
  SELECT id INTO v_subject_id
  FROM public.subjects WHERE name = 'Chemistry' AND class_level = 10 LIMIT 1;

  IF v_subject_id IS NULL THEN
    RAISE EXCEPTION 'Class 10 Chemistry subject not found. Run 08_seed_class10_subjects.sql first.';
  END IF;

  INSERT INTO public.chapters (subject_id, title, description, order_index, is_active)
  VALUES (
    v_subject_id,
    'Salts',
    'Salts as ionic compounds, crystal lattices, melting points, electrical conduction, solubility rules, and preparation of soluble salts by titration and reaction with excess insoluble base, metal, or carbonate. (Book Chapter 18.)',
    5, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '18.1 Arrangement of Ions in Salts', $md$
When an acid **neutralises** a base or alkali, a **salt** and **water** are formed. For example, sodium hydroxide neutralises hydrochloric acid:

`NaOH + HCl → NaCl + H₂O`  (neutralisation reaction)

A salt is a chemical combination of **positive and negative ions** held together by the **electrostatic force of attraction**. Its strength depends on the **magnitude of the charges** and the **distance** between the ions.

These oppositely charged ions arrange themselves in a regular, repeating three-dimensional pattern called a **crystal lattice**, so ionic compounds exist as **crystalline solids**.

In **NaCl**, each sodium ion is surrounded by six chloride ions and each chloride ion by six sodium ions, forming a **face-centred cube**.
$md$, 'chemistry', 1, 60),

    (v_chapter_id, '18.2 Melting Points of Ionic Compounds', $md$
Very strong electrostatic forces hold the ions together in the crystal lattice, so a large amount of energy is needed to break them. This is why ionic compounds (salts) have **very high melting points**.

The melting point depends on:
- the **charges** on the ions — higher charges → stronger attraction → higher melting point;
- the **size** of the ions — smaller ions → stronger attraction → higher melting point.
$md$, 'chemistry', 2, 60),

    (v_chapter_id, '18.3 Conduction of Electricity by Ionic Compounds', $md$
Ionic compounds **do not conduct electricity in the solid state**, because the ions are held in fixed positions and cannot move.

They **do conduct** when **molten** or **dissolved in water**, because the forces of attraction break down and the ions become free to move and carry charge.

Ionic compounds are **strong electrolytes** — they dissociate completely into ions in water.
$md$, 'chemistry', 3, 60),

    (v_chapter_id, '18.4 Soluble and Insoluble Salts', $md$
Solubility depends on the nature of the salt and the temperature. The general **solubility rules** are:

| Salts | Soluble | Insoluble |
|---|---|---|
| Sodium, potassium, ammonium salts; all nitrates | All | None |
| Chlorides, bromides, iodides | Most | Silver, Lead(II) |
| Sulphates | Most | Barium, Lead(II), Calcium |
| Carbonates | Sodium, potassium, ammonium | Most others |
| Hydroxides | Sodium, potassium, ammonium; calcium (partially) | Most others |
$md$, 'chemistry', 4, 60),

    (v_chapter_id, '18.5 Preparation of Soluble Salts', $md$
Soluble salts can be prepared by two main methods.

### (a) Soluble Acid + Soluble Base (Titration)
A water-soluble acid and base react in measured amounts (using an indicator like phenolphthalein). The solution is then evaporated to crystallise the salt.

`KOH + HNO₃ → KNO₃ + H₂O`
`2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O`

### (b) Acid + Excess Insoluble Base, Metal, or Carbonate
The insoluble base, metal, or carbonate is added **in excess** to the acid (with stirring) so all the acid reacts. The excess solid is **filtered off**, and the filtrate is **evaporated** to get crystals.

`Cu(OH)₂ + 2HCl → CuCl₂ + 2H₂O`
`Mg + H₂SO₄ → MgSO₄ + H₂`
`CaCO₃ + 2HCl → CaCl₂ + CO₂ + H₂O`
$md$, 'chemistry', 5, 60);

  RAISE NOTICE 'Inserted chapter % with 5 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Salts' GROUP BY c.id, c.title;  -- expect 5
-- ============================================================================
