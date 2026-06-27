-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Chemistry, Chapter 22 Seed
-- Hydrocarbons  (Book Chapter 22 — Class 10 book's 9th chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: PECTAA / Ahsan Publishers "Chemistry 10" (National Curriculum 2023).
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Chemistry; Urdu NULL;
-- animation_type = 'chemistry'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Hydrocarbons'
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
    'Hydrocarbons',
    'Alkenes and alkynes as unsaturated hydrocarbons, their preparation and addition reactions, the test for unsaturation, ethyne for welding and fruit ripening, sources of organic compounds, and the fractional distillation (refining) of petroleum. (Book Chapter 22.)',
    9, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '22.1 Alkenes — Preparation', $md$
**Alkenes** are unsaturated hydrocarbons containing one or more carbon–carbon **double bonds** (C=C). They are also called **olefins** and have the general formula **CₙH₂ₙ**. They are widely used to make plastics and fuels.

### 1. By Dehydration of Alcohols
An alcohol loses a water molecule with a dehydrating agent such as concentrated sulphuric acid.
`CH₃–CH₂–OH → CH₂=CH₂ + H₂O`  (180 °C, H₂SO₄)

### 2. By Dehydrohalogenation of Alkyl Halides
A molecule of hydrogen halide (HX) is removed using potassium hydroxide dissolved in ethanol.
`CH₃–CH₂Cl + KOH → CH₂=CH₂ + KCl + H₂O`  (180 °C, alcoholic KOH)

This is an **elimination reaction** — a small molecule is removed from a saturated compound to give an unsaturated one.

### 3. By Cracking of Alkanes
Large alkanes are heated to about 500 °C with a **zeolite** catalyst (in the absence of air) to give smaller alkanes and alkenes.
`C₁₅H₃₂ → 2C₂H₄ + C₃H₆ + C₈H₁₈`
Cracking is important because it produces fuel-sized alkanes and reactive alkenes (ethene, propene) for industry.
$md$, 'chemistry', 1, 60),

    (v_chapter_id, '22.2 Important Reactions of Alkenes', $md$
Alkenes are very reactive because of the C=C double bond. They mainly undergo **addition reactions**, where reactants combine to form a single new product.

### 1. Addition of Hydrogen (Hydrogenation)
`CH₂=CH₂ + H₂ → CH₃–CH₃`  (Ni catalyst, 150 °C, 2 atm) — also called catalytic reduction.

### 2. Addition of Halogens
`CH₂=CH₂ + Br₂ → CH₂Br–CH₂Br`  (in CCl₄) — gives 1,2-dibromoethane.

### 3. Oxidation with KMnO₄
With cold dilute alkaline KMnO₄, ethene gives ethane-1,2-diol (ethylene glycol).
`CH₂=CH₂ + H₂O + [O] → CH₂(OH)–CH₂(OH)`

### 4. Addition of Hydrogen Halides
`CH₂=CH₂ + HBr → CH₃–CH₂Br`  (bromoethane).

### 5. Addition of Water (Steam)
`CH₂=CH₂ + H₂O → CH₃–CH₂–OH`  (H₂SO₄, ~300 °C); but-1-ene similarly gives butan-2-ol.

### Test for Unsaturation
Alkenes rapidly **decolourise** the reddish-brown colour of bromine water and the purple colour of KMnO₄. Saturated alkanes do not — so these reactions distinguish saturated from unsaturated compounds.
$md$, 'chemistry', 2, 60),

    (v_chapter_id, '22.3 Alkynes', $md$
**Alkynes** are unsaturated hydrocarbons containing at least one carbon–carbon **triple bond** (–C≡C–). Their general formula is **CₙH₂ₙ₋₂**. They are named by counting the carbons in the longest chain containing the triple bond.

- `HC≡CH` — ethyne
- `CH₃–C≡CH` — propyne
- `HC≡C–CH₂–CH₃` — but-1-yne
- `CH₃–C≡C–CH₃` — but-2-yne

### Ethyne (Acetylene)
The simplest alkyne. It is used for **welding and cutting** because it releases a large amount of heat when burnt in oxygen (the oxy-acetylene flame).
`2HC≡CH + 5O₂ → 4CO₂ + 2H₂O + Heat`

Acetylene is also used to **ripen green fruits**: calcium carbide reacts with moisture in the air to release acetylene, which speeds ripening and induces colour change. (Use of calcium carbide for this is **banned** in Pakistan because it causes serious health problems such as dizziness, vomiting, and skin ulcers.)
$md$, 'chemistry', 3, 60),

    (v_chapter_id, '22.4 Sources of Organic Compounds', $md$
Organic compounds come from many sources, but the three major ones are **coal, petroleum, and natural gas**.

- **Natural gas and petroleum** — chief sources of **aliphatic** hydrocarbons.
- **Coal** — a major source of **aromatic** hydrocarbons.

**Natural gas** is a mixture of hydrocarbon gases, with **methane (CH₄)** as the largest component.

**Petroleum** and natural gas are usually found together, trapped between non-porous rocks underground. When a well is drilled, gas escapes first, then liquid petroleum is pumped out. Liquid petroleum is a complex mixture of mainly aliphatic hydrocarbons; boiling it up to 400 °C can yield at least 500 compounds. Besides fuels, petroleum gives alkenes (for plastics) and benzene (for perfumes, drugs, dyes, etc.).
$md$, 'chemistry', 4, 60),

    (v_chapter_id, '22.5 Refining of Petroleum', $md$
Crude petroleum is a mixture of many hydrocarbons that do not burn easily, so it must be separated into useful **fractions** by **fractional distillation** at about 400 °C.

The crude oil is first neutralised, then heated above 400 °C in a furnace; the vapours rise up a tall **fractionating column** with bubble-capped shelves. Fractions with **high boiling points** condense low down; those with **low boiling points** rise higher before condensing.

### Fractions of Petroleum
| Fraction | Boiling range (°C) | Carbon atoms | Use |
|---|---|---|---|
| Refinery gases | Below 0 | 1–4 | Fuel for stoves (LPG) |
| Gasoline (petrol) | 0–65 | 5–6 | Fuel for cars |
| Naphtha | 65–170 | 6–10 | Source of useful chemicals |
| Kerosene oil | 170–250 | 10–14 | Jet fuel |
| Diesel oil | 250–340 | 14–19 | Cars, buses, trucks |
| Lubricating oil | 340–500 | 19–35 | Lubricants, waxes, polishes |
| Fuel oil | 340–500 | Above 20 | Ships, power plants |
| Bitumen | Above 500 | Above 35 | Roads, waterproofing |
$md$, 'chemistry', 5, 60),

    (v_chapter_id, 'Physical Properties of Petroleum Fractions', $md$
Each petroleum fraction is a mixture of hydrocarbons with similar physical properties, which depend on:
1. the **number of carbon and hydrogen atoms** in the molecules,
2. **volatility**,
3. **boiling point range**, and
4. **viscosity**.

As the number of carbon and hydrogen atoms increases, the **molecular mass** increases and so do the **intermolecular forces**. This affects the physical properties:

- **Lower hydrocarbons** (top of the column) — high volatility, low boiling points, low viscosity, and highly inflammable.
- **Higher hydrocarbons** (bottom of the column) — low volatility, high boiling points, high viscosity.

So moving **up** the fractionating column, the fractions show **decreasing chain length, higher volatility, lower boiling points, and lower viscosity**.
$md$, 'chemistry', 6, 60);

  RAISE NOTICE 'Inserted chapter % with 6 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Hydrocarbons' GROUP BY c.id, c.title;  -- expect 6
-- ============================================================================
