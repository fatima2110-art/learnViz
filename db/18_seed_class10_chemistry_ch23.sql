-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Chemistry, Chapter 23 Seed
-- Monohydroxy Alkanes or Alcohols  (Book Chapter 23 — Class 10 book's 10th chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: PECTAA / Ahsan Publishers "Chemistry 10" (National Curriculum 2023).
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Chemistry; Urdu NULL;
-- animation_type = 'chemistry'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Monohydroxy Alkanes or Alcohols'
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
    'Monohydroxy Alkanes or Alcohols',
    'Manufacture of ethanol by fermentation of glucose and by hydration of ethene, combustion of alcohols, alcohols as fuels with their advantages and disadvantages, and the role of ethanol in pharmaceutical, cosmetic, and daily-life applications. (Book Chapter 23.)',
    10, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '23.1 Manufacture of Ethyl Alcohol', $md$
**Monohydroxy alkanes (alcohols)** are an important class of organic compounds. **Ethyl alcohol (ethanol, CH₃–CH₂–OH)** is the most important member and is manufactured on a large scale by two processes.

### Fermentation of Glucose by Yeast
**Fermentation** breaks a substance into simpler ones using enzymes present in yeast. Glucose is converted to ethanol at around **35 °C** in a neutral or slightly acidic solution, in the **absence of air** (anaerobic).
`C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂`  (yeast, 35 °C)

- Temperature must stay near 35 °C: lower slows the reaction, higher makes the enzyme inactive.
- Oxygen is excluded because it would convert ethanol into ethanoic acid.
- Yeast becomes inactive once the ethanol concentration exceeds about **15 %**.

### Hydration of Ethene (Ethylene)
An **addition reaction** in which water is added across the double bond of ethene by passing ethene and steam over hot **phosphoric acid (H₃PO₄)** as catalyst.
`CH₂=CH₂ + H₂O → CH₃–CH₂–OH`  (H₃PO₄, 300 °C, 60 atm)

### Comparison
| Hydration of Ethene | Fermentation |
|---|---|
| High temperature and pressure | ~35 °C, atmospheric pressure |
| From crude oil (non-renewable) | From cane-sugar (renewable) |
| High rate of reaction | Low rate (may take days) |
| Relatively pure alcohol | ~15 % alcohol, needs distillation |
| Expensive | Cheap |
$md$, 'chemistry', 1, 60),

    (v_chapter_id, '23.2 Combustion of Alcohols', $md$
Alcohols are flammable and burn in air to produce **CO₂ and H₂O**, releasing a large amount of heat. Methanol, ethanol, and propanol all burn completely in excess air because they contain a hydrocarbon chain.

| Alcohol | Combustion | ΔH (kJ/mol) |
|---|---|---|
| Methanol | 2CH₃OH + 3O₂ → 2CO₂ + 4H₂O | −726 |
| Ethanol | C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O | −1367 |
| Propanol | 2C₃H₇OH + 9O₂ → 6CO₂ + 8H₂O | −2017 |
| Butanol | 2C₄H₉OH + 12O₂ → 8CO₂ + 10H₂O | −2676 |

During combustion, the weaker C–H bonds in –CH₂– groups break and stronger C=O and O–H bonds form in CO₂ and H₂O. This is why the **heat released increases** as a –CH₂– group is added going up the homologous series.
$md$, 'chemistry', 2, 60),

    (v_chapter_id, '23.3 Applications of Alcohols as Fuels', $md$
Alcohols can be used as fuels instead of petrol and diesel in internal combustion engines. The first four aliphatic alcohols — methanol, ethanol, propanol, and butanol — have suitable properties.

### Advantages
1. Obtained from **renewable** sources.
2. Burning produces **no oxides of sulphur**, making them more environment-friendly than fossil fuels.
3. Higher fuel efficiency than petrol or diesel. (The overall process is considered **carbon-neutral**, because plants absorb the same CO₂ during photosynthesis that is released on burning.)

### Disadvantages
1. Less energy per unit volume than gasoline — more fuel is needed for the same distance.
2. Can increase wear and tear on engine components.
3. Land used to grow fuel crops competes with food crop cultivation.
$md$, 'chemistry', 3, 60),

    (v_chapter_id, '23.4 Role of Ethanol in Industries', $md$
### Pharmaceutical Industry
Ethanol has **bactericidal** activity and is widely used as a **disinfectant** in hand sanitizers and methylated spirit. It is also used as a **solvent and preservative** in many pharmaceutical preparations, including vaccines. Ethanol and isopropanol act as active ingredients in oral and topical drugs and help dissolve (solubilise) many drugs.

### Cosmetic Industry
Ethyl alcohol is used in cosmetics because it is:
1. **highly volatile** — evaporates quickly,
2. **deodorizing and anti-inflammatory**, and
3. **refreshing and antimicrobial**.

It is part of hair-styling products, foundation creams, perfumes, deodorants, and after-shave lotions.
$md$, 'chemistry', 4, 60),

    (v_chapter_id, '23.5 Impact of Alcohols on Daily Life', $md$
Ethyl alcohol is an essential part of the home first-aid kit in the form of **methylated spirit**, which is used as an **antiseptic**, for dressing wounds, and as an antidote for snake bites.

In many parts of the world, ethanol is used as a high-efficiency **fuel** for vehicles. It is also widely used as a **solvent** in perfumes because it is relatively safe and dissolves many organic compounds that are insoluble in water.

> **Caution:** As a drink, ethyl alcohol can cause hangovers, alcohol poisoning, accidents, and risky behaviour. Long-term use is known to cause more than 200 different diseases.
$md$, 'chemistry', 5, 60);

  RAISE NOTICE 'Inserted chapter % with 5 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Monohydroxy Alkanes or Alcohols' GROUP BY c.id, c.title;  -- expect 5
-- ============================================================================
