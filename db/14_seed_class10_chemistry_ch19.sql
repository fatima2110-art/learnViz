-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Chemistry, Chapter 19 Seed
-- Nitrogen and Sulphur  (Book Chapter 19 — Class 10 book's 6th chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: PECTAA / Ahsan Publishers "Chemistry 10" (National Curriculum 2023).
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Chemistry; Urdu NULL;
-- animation_type = 'chemistry'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Nitrogen and Sulphur'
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
    'Nitrogen and Sulphur',
    'Industrial production of ammonia (Haber process) and sulphuric acid (Contact process), classification of oxides, reactions of metals, the reactivity series, and the role of oxides of nitrogen in air pollution. (Book Chapter 19.)',
    6, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '19.1 Ammonia and the Haber Process', $md$
Ammonia is one of the most important industrial chemicals — about **80 %** of it is used to make fertilisers (urea and ammonium salts); it is also used in plastics, pharmaceuticals, and as a refrigerant.

### Haber Process
Ammonia is made by combining nitrogen and hydrogen in a **1 : 3** ratio at **400–500 °C** under about **200 atm** pressure with an **iron catalyst (Fe/Al₂O₃)**.

`N₂ + 3H₂ ⇌ 2NH₃`

The equilibrium mixture contains about **35 % ammonia**, which is cooled and condensed to liquid ammonia at **−33.4 °C**; the unreacted gases are recycled.

### Sources of Raw Materials
- **Nitrogen** — from the **fractional distillation of liquid air** (nitrogen boils off first at −196 °C).
- **Hydrogen** — from heating **methane** with limited oxygen, then reacting the carbon monoxide with steam: `CH₄ + H₂O → CO + 3H₂` and `CO + H₂O → CO₂ + H₂`.
$md$, 'chemistry', 1, 60),

    (v_chapter_id, '19.2 Sulphuric Acid and the Contact Process', $md$
Sulphuric acid is one of the most important chemicals (the "king of chemicals"). It is made industrially by the **Contact Process**.

### Steps
1. **Make sulphur dioxide** — by burning sulphur in air or roasting iron pyrite:
   `S + O₂ → SO₂`   and   `4FeS₂ + 11O₂ → 2Fe₂O₃ + 8SO₂`
2. **Purify** the SO₂ and O₂ (remove dust and arsenic, which would poison the catalyst), then dry them.
3. **Oxidise SO₂ to SO₃** over a **vanadium(V) oxide (V₂O₅)** catalyst at **450 °C** and **2–3 atm**; about **98 %** is converted:
   `2SO₂ + O₂ → 2SO₃`
4. **Absorb SO₃** into 98 % sulphuric acid to form **oleum**: `SO₃ + H₂SO₄ → H₂S₂O₇`
5. **Dilute the oleum** with water to give sulphuric acid: `H₂S₂O₇ + H₂O → 2H₂SO₄`
$md$, 'chemistry', 2, 60),

    (v_chapter_id, '19.3 Oxides (Basic, Acidic, Neutral, Amphoteric)', $md$
Binary compounds of elements with oxygen are **oxides** (oxygen shows −2). They are classified by how they react with water, acids, and bases.

### Basic Oxides
Metal oxides; dissolve in water to give hydroxides (turn red litmus blue) and react with acids to give salts.
`Na₂O + H₂O → 2NaOH`   `CaO + 2HCl → CaCl₂ + H₂O`

### Acidic Oxides
Non-metal oxides (S, C, N); react with water to give acids (turn blue litmus red) and react with bases to give salts.
`SO₂ + H₂O → H₂SO₃`   `CO₂ + Ca(OH)₂ → CaCO₃ + H₂O`

### Neutral Oxides
Produce neither acid nor base with water, and have no effect on litmus. Examples: **CO, NO, N₂O**.

### Amphoteric Oxides
React with **both** acids and bases (e.g. **ZnO, Al₂O₃**).
`ZnO + 2HCl → ZnCl₂ + H₂O`  (acts as a base)
`ZnO + 2NaOH + H₂O → Na₂Zn(OH)₄`  (acts as an acid)
$md$, 'chemistry', 3, 60),

    (v_chapter_id, '19.4 Reactions of Metals', $md$
Metals tend to **lose electrons** and form cations, usually making ionic bonds.

### With Cold Water
Group 1 and 2 metals react vigorously, giving a hydroxide and hydrogen.
`2Na + 2H₂O → 2NaOH + H₂`   `Mg + H₂O → Mg(OH)₂ + H₂` (slow)

### With Steam
More reactive metals react readily. Moderately reactive metals (Mg, Fe, Zn) give the **oxide** and hydrogen.
`Mg + H₂O(g) → MgO + H₂`

### With Oxygen
Metals form oxides; the ease of reaction depends on reactivity.
`4Na + O₂ → 2Na₂O`   `2Ca + O₂ → 2CaO`
(Flame colours: Mg — intense white, Ca — white with red tinge, Sr — crimson, Ba — pale green.)

### With Dilute Acids
More reactive metals react more vigorously, giving a salt and hydrogen.
`2Na + 2HCl → 2NaCl + H₂`   `Mg + 2HCl → MgCl₂ + H₂`
$md$, 'chemistry', 4, 60),

    (v_chapter_id, '19.5 Reactivity Series of Metals', $md$
Based on their reactions with water and acids, metals can be arranged in decreasing order of reactivity — the **reactivity series**:

`K > Na > Li > Ba > Sr > Ca > Mg > Al > C > Mn > Zn > Fe > [H] > Cu > Ag > Au`

- **Calcium and above** react with **cold water**; metals **below calcium** react only with **steam**.
- Only metals **above hydrogen** liberate H₂ from dilute acids; metals **below hydrogen** (Cu, Ag, Au) do not.
- Metals at the **top** are powerful **reducing agents** (easily oxidised); reducing power decreases down the series.

A more reactive metal displaces a less reactive one from its salt:
`Zn + CuSO₄ → ZnSO₄ + Cu`
$md$, 'chemistry', 5, 60),

    (v_chapter_id, '19.6 Oxides of Nitrogen and Air Pollution', $md$
The primary pollutants in the atmosphere include oxides of nitrogen, sulphur, carbon, and hydrocarbons. These are converted into harmful **secondary pollutants** like **ozone, PAN (peroxyacetyl nitrate), and sulphuric acid**.

### Formation of NOₓ
- **Natural** — lightning makes nitrogen and oxygen combine:
  `N₂ + O₂ → 2NO`   then   `2NO + O₂ → 2NO₂`
- **Man-made** — combustion of fossil fuels in vehicles, industry, and power plants.

UV radiation acts on NOₓ and volatile organic compounds (VOCs) to form ozone, aldehydes, and **PAN** (photochemical smog).

### Acid Rain
NO₂ reacts with water and other chemicals to form nitric and nitrous acids:
`2NO₂ + H₂O → HNO₃ + HNO₂`

NOₓ can also catalyse the conversion of SO₂ into H₂SO₄. Acid rain (pH below 5.6) corrodes materials and causes respiratory problems.
$md$, 'chemistry', 6, 60);

  RAISE NOTICE 'Inserted chapter % with 6 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Nitrogen and Sulphur' GROUP BY c.id, c.title;  -- expect 6
-- ============================================================================
