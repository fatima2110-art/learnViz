-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Chemistry, Chapter 24 Seed
-- Carboxylic Acids  (Book Chapter 24 — Class 10 book's 11th chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: PECTAA / Ahsan Publishers "Chemistry 10" (National Curriculum 2023).
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Chemistry; Urdu NULL;
-- animation_type = 'chemistry'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Carboxylic Acids'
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
    'Carboxylic Acids',
    'Preparation of ethanoic acid by oxidation of ethanol and by oxidative fermentation, reactions of carboxylic acids with metals, bases, and carbonates, esterification, and the industrial and daily-life applications of carboxylic acids and esters. (Book Chapter 24.)',
    11, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '24.1 Preparation of Ethanoic Acid (Acetic Acid)', $md$
**Carboxylic (organic) acids** contain a **carboxyl group (–COOH)** attached to an alkyl group or hydrogen. They are generally **weaker** than mineral acids because they do not give up a proton easily. They occur naturally in living organisms and can also be synthesized.

### Oxidation of Ethanol
Ethanol is oxidised by **hot acidified potassium manganate(VII) (KMnO₄/H⁺)** — first to ethanal, then to ethanoic acid. The purple colour of the reagent changes to colourless.
`CH₃–CH₂–OH + [O] → CH₃–CHO + H₂O`  (ethanal)
`CH₃–CHO + [O] → CH₃–COOH`  (ethanoic acid)

### Oxidative Fermentation
Alcoholic foodstuffs (grain, malt, rice, potato mash) are converted to **vinegar** by bacteria in the presence of **sufficient oxygen**.
`CH₃CH₂OH + O₂ → CH₃COOH + H₂O`
Oxygen is bubbled continuously through the stirred tank; vinegar containing about **15 % ethanoic acid** can be prepared in only 24 hours.
$md$, 'chemistry', 1, 60),

    (v_chapter_id, '24.2 Reactions of Carboxylic Acids as Acids', $md$
Although carboxylic acids are weak, they still react like acids.

### With Metals
Reactive metals react slowly, giving a salt and hydrogen gas.
`2CH₃COOH + Mg → (CH₃COO)₂Mg + H₂`  (magnesium ethanoate)

### With Bases
A simple **neutralisation** reaction giving a salt and water.
`CH₃COOH + NaOH → CH₃COONa + H₂O`  (sodium ethanoate)

### With Carbonates
Effervescence occurs as CO₂ gas is released, leaving the salt in solution.
`2CH₃COOH + Na₂CO₃ → 2CH₃COONa + CO₂ + H₂O`
The reaction is slow with marble chips (CaCO₃):
`2CH₃COOH + CaCO₃ → (CH₃COO)₂Ca + CO₂ + H₂O`  (calcium ethanoate)
$md$, 'chemistry', 2, 60),

    (v_chapter_id, '24.3 Esterification', $md$
Carboxylic acids form **esters** when heated with an excess of alcohol in the presence of **concentrated H₂SO₄** as catalyst. This is the **esterification** reaction.

`CH₃COOH + CH₃CH₂OH ⇌ CH₃COOC₂H₅ + H₂O`  (ethyl ethanoate — an ester)
`CH₃COOH + CH₃OH ⇌ CH₃COOCH₃ + H₂O`  (methyl ethanoate)

Esters are sweet-smelling compounds widely used as flavourings and fragrances.
$md$, 'chemistry', 3, 60),

    (v_chapter_id, '24.4 Industrial Applications of Carboxylic Acids and Esters', $md$
### As Solvents
Acetic acid dissolves many compounds (oils, sulphur, iodine, water) and is used as a solvent for resins, paints, and lacquers. Esters such as **ethyl acetate** are used to extract caffeine from coffee and as nail-polish and paint remover. (Pure acetic acid is called **glacial acetic acid** — a corrosive, colourless solid completely miscible with water.)

### As Flavouring Agents
Organic acids like **tartaric, citric, and malic acid** are common flavour enhancers; the sour taste of foods is largely due to them. Esters with pleasant odours are added to food to improve smell and taste.

### As Synthetic Fibers and Plastics
**Polyester** is made by reacting diols with dicarboxylic acids. Acetic acid is used to make **cellulose acetate** plastic; palmitic and stearic acids are used in soaps, cosmetics, candles, and coatings; oleic acid in soaps and detergents. **Polymethyl methacrylate** is used as a glass substitute (**Plexiglass**).
$md$, 'chemistry', 4, 60),

    (v_chapter_id, '24.5 Carboxylic Acids and Esters in Daily Life', $md$
### Food Preservatives
**Food preservatives** prevent or retard the growth of microorganisms. Examples: benzoic acid, acetic acid, propionic acid, and methyl/ethyl esters of 4-hydroxybenzoic acid. They preserve jams, juices, milk, and drinks; **acetic acid** is widely used as a preservative in **pickles**.

### Medicines
Carboxylic acids and their derivatives are used as medicines such as **aspirin** and **ibuprofen**, and help improve drug delivery, absorption, and performance.

### Carboxylic Acids in Household Items
| Item | Carboxylic Acid |
|---|---|
| Vitamin C | Ascorbic acid |
| Lemons | Citric acid |
| Vinegar | Acetic acid |
| Apple, grapes, carrots | Malic acid |

### Esters and Their Flavours
| Ester | Flavour |
|---|---|
| Methyl butyrate | Apple |
| Ethyl butyrate | Pineapple |
| n-Amyl acetate | Pears, bananas |
| n-Octyl acetate | Orange |
| Methyl salicylate | Apricot |
$md$, 'chemistry', 5, 60);

  RAISE NOTICE 'Inserted chapter % with 5 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Carboxylic Acids' GROUP BY c.id, c.title;  -- expect 5
-- ============================================================================
