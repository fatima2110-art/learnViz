-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Chemistry, Chapter 15 Seed
-- Stoichiometry  (Book Chapter 15 — Class 10 book's 2nd chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: PECTAA / Ahsan Publishers "Chemistry 10" (National Curriculum 2023).
--
-- Same safety model as 03_seed_class9_chemistry_ch1.sql / 09_…ch14.sql:
--   • NO DROP TABLE. We only DELETE the matching Class-10 Chemistry chapter and
--     rely on ON DELETE CASCADE to clear its topics. Class 9 is never touched.
--   • Urdu (title_ur / explanation_ur) left NULL — source is English-only and
--     project rule forbids machine-translation.
--   • animation_type = 'chemistry' (a valid CHECK value).
--
-- Idempotent against THIS chapter: re-running clears only this chapter's rows
-- (matched by title) before re-inserting, so it will not duplicate ch14 etc.
-- ============================================================================


-- ── 1. Surgical reset: clear ONLY this Class-10 Chemistry chapter.
DELETE FROM public.chapters
WHERE title = 'Stoichiometry'
  AND subject_id IN (
    SELECT id FROM public.subjects
    WHERE name = 'Chemistry' AND class_level = 10
  );


-- ── 2. Insert chapter + topics atomically.
DO $$
DECLARE
  v_subject_id UUID;
  v_chapter_id UUID;
BEGIN
  SELECT id INTO v_subject_id
  FROM public.subjects
  WHERE name = 'Chemistry' AND class_level = 10
  LIMIT 1;

  IF v_subject_id IS NULL THEN
    RAISE EXCEPTION
      'Class 10 Chemistry subject not found. Run 08_seed_class10_subjects.sql first.';
  END IF;

  INSERT INTO public.chapters (subject_id, title, description, order_index, is_active)
  VALUES (
    v_subject_id,
    'Stoichiometry',
    'Molar volume, concentration of solutions, titration calculations, percentage composition, empirical and molecular formulae, calculations from chemical equations, limiting reactant, yield and purity. (Book Chapter 15.)',
    2,
    TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '15.1 Molar Volume', $md$
The volume of a gas changes with pressure and temperature, so we compare gas volumes at **standard conditions** called **Room Temperature and Pressure (RTP)**: **25 °C (298.15 K)** and **1 atmosphere (760 torr)**.

### Molar Volume
One mole of **any** gas occupies **24 dm³ at RTP**. This is the molar volume. Equal moles of every gas occupy the same volume (though they have different masses).

`No. of moles of a gas = Volume at RTP ÷ Molar volume (24 dm³)`

### Worked Examples
- **2.5 dm³ of N₂** → moles = 2.5 ÷ 24 = **0.10 mol**
- **0.5 mol of H₂** → volume = 0.5 × 24 = **12 dm³**
- **200 g of CO₂** → volume = (200 ÷ 44) × 24 = **109 dm³**
$md$, 'chemistry', 1, 60),

    (v_chapter_id, '15.2 Concentration of a Solution', $md$
**Concentration** measures how much solute is dissolved in a given amount of solution or solvent. The solute is expressed in grams or moles; the solution volume in dm³ or cm³.

### Two Units
- **Mass concentration** → `g/dm³`
- **Molar concentration (molarity)** → `mol/dm³`

`Concentration (g/dm³) = mass of solute (g) ÷ volume of solution (dm³)`

`Concentration (mol/dm³) = moles of solute ÷ volume of solution (dm³)`

> Remember: **1 dm³ = 1000 cm³**

### Worked Examples
- 20 g NaCl in 0.2 dm³ → 20 ÷ 0.2 = **100 g/dm³**
- 10 g NaOH (0.25 mol) in 1.2 dm³ → 0.25 ÷ 1.2 = **0.21 mol/dm³**
$md$, 'chemistry', 2, 60),

    (v_chapter_id, '15.3 Concentration from Titration', $md$
The concentration of an unknown solution can be found by **titrating** it against a solution of known concentration until the **end point** is reached. You need the balanced equation, the two volumes, and the known concentration.

### Steps
1. Write the **balanced chemical equation**.
2. Convert both volumes from cm³ to dm³ (÷ 1000).
3. Moles of known solution = concentration × volume.
4. Use the **mole ratio** from the equation to find moles of the unknown.
5. Concentration of unknown = moles ÷ volume (dm³).

### Worked Example
15 cm³ of 0.5 mol/dm³ NaOH neutralises 23 cm³ of HCl.

`NaOH + HCl → NaCl + H₂O`  (1 : 1 ratio)

- Moles NaOH = 0.5 × 0.015 = 0.0075 → moles HCl = 0.0075
- Concentration of HCl = 0.0075 ÷ 0.023 = **0.326 mol/dm³**
$md$, 'chemistry', 3, 60),

    (v_chapter_id, '15.4 Percentage Composition by Mass', $md$
**Percentage composition** tells the percentage by mass of each element in a compound — the grams of that element present in 100 g of the compound.

`Percentage of an element = (mass of element in the compound ÷ formula mass of compound) × 100`

### Worked Example — Ca(OH)₂
Formula mass = 40 + 32 + 2 = **74**
- Ca = (40 ÷ 74) × 100 = **54.05 %**
- O  = (32 ÷ 74) × 100 = **43.24 %**
- H  = (2 ÷ 74) × 100 = **2.70 %**

Percentage composition is used to find the **purity** of a compound and to work out its empirical and molecular formulae.
$md$, 'chemistry', 4, 60),

    (v_chapter_id, '15.5 Empirical and Molecular Formula', $md$
### Empirical Formula
The **simplest whole-number ratio** of atoms in a compound. Examples: H₂O₂ → HO, water → H₂O, benzene (C₆H₆) → CH.

**Steps to find it:**
1. Find the percentage composition.
2. Divide each element's percentage by its **atomic mass** → moles.
3. Divide all by the **smallest** number of moles → simplest ratio.
4. If needed, multiply to get whole numbers; use them as subscripts.

*Example:* 25.26 % Mg, 74.74 % Cl → ratio 1 : 2 → **MgCl₂**.

### Molecular Formula
The **actual** number of atoms in a molecule.

`Molecular Formula = n × (Empirical Formula)`,  where  `n = molecular mass ÷ empirical formula mass`

- Benzene: empirical CH (mass 13), molecular mass 78 → n = 6 → **C₆H₆**
- Glucose: empirical CH₂O (mass 30), molecular mass 180 → n = 6 → **C₆H₁₂O₆**
$md$, 'chemistry', 5, 60),

    (v_chapter_id, 'Calculations Based on Chemical Equations', $md$
A balanced chemical equation gives the **mole ratio** (and hence mass ratio) between reactants and products. From this we can calculate the mass of a product from a given mass of reactant, or vice versa.

### Worked Example
`CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂`

The equation tells us 1 mole (100 g) of CaCO₃ reacts with 2 moles (73 g) of HCl to give 1 mole (111 g) of CaCl₂, 1 mole (18 g) of water, and 1 mole (44 g) of CO₂.

**How much CaCl₂ from 25 g of limestone (CaCO₃)?**
- 100 g CaCO₃ → 111 g CaCl₂
- 25 g CaCO₃ → (111 ÷ 100) × 25 = **27.75 g CaCl₂**
$md$, 'chemistry', 6, 60),

    (v_chapter_id, '15.6 Limiting Reactant', $md$
In a real reaction the reactants are often **not** mixed in the exact stoichiometric ratio — one is usually taken in excess so the costlier reactant is fully used.

The reactant that is **consumed first** is the **limiting reactant**. It controls the amount of product formed.

### How to Identify It
1. Calculate the **moles** of each reactant from the given amounts.
2. Calculate how many moles of **product** each reactant would give.
3. The reactant giving the **least** product is the limiting reactant.

### Worked Example
`C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O`  (25 g glucose with 40 g O₂)

- Moles glucose = 25 ÷ 180 = 0.148 → gives 0.848 mol CO₂
- Moles O₂ = 40 ÷ 32 = 1.25 → gives 1.25 mol CO₂

Glucose gives less CO₂, so **glucose is limiting**. CO₂ produced = 0.848 × 44 ≈ **36.96 g**.
$md$, 'chemistry', 7, 60),

    (v_chapter_id, '15.7 Yield and Percentage Purity', $md$
### Yield
- **Actual yield** — the quantity of product actually obtained.
- **Theoretical yield** — the amount calculated assuming all reactants react perfectly. Actual yield is always **less** than theoretical yield.

`Percentage Yield = (Actual yield ÷ Theoretical yield) × 100`

*Example:* 50 g Zn with excess nitric acid gives 80.2 g Zn(NO₃)₂ (theoretical 143.92 g) → % yield = (80.2 ÷ 143.92) × 100 = **55.7 %**.

### Percentage Purity
Indicates how much pure compound is present in an impure sample.

`Percentage Purity = (mass of pure sample ÷ total mass of impure sample) × 100`

*Example:* 12.0 g of a drug sample contains 11.57 g active drug → purity = (11.57 ÷ 12.0) × 100 = **96.4 %**.
$md$, 'chemistry', 8, 60);

  RAISE NOTICE 'Inserted chapter % with 8 topics.', v_chapter_id;
END $$;


-- VERIFY:
--   SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Stoichiometry' GROUP BY c.id, c.title;  -- expect 8
-- ============================================================================
