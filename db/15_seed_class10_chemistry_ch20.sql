-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Chemistry, Chapter 20 Seed
-- Water  (Book Chapter 20 — Class 10 book's 7th chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: PECTAA / Ahsan Publishers "Chemistry 10" (National Curriculum 2023).
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Chemistry; Urdu NULL;
-- animation_type = 'chemistry'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Water'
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
    'Water',
    'Testing for water, purity of water, distilled vs tap water, useful and harmful substances in natural water, treatment of domestic water supply, water-borne diseases, water scarcity in Pakistan, plant nutrients, and fertilizers. (Book Chapter 20.)',
    7, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '20.1 Test for Water and Its Purity', $md$
Water is essential for all life. Identifying its presence and checking its purity are important in the food and pharmaceutical industries.

### Test for Water
**Hydrated copper(II) sulphate** (CuSO₄·5H₂O) is **blue**; on heating it loses water to become **anhydrous copper(II) sulphate**, which is **white**. Adding a drop of water turns it back to blue — a very sensitive test.

`CuSO₄ + 5H₂O ⇌ CuSO₄·5H₂O`  (white ⇌ blue)

### Purity of Water
Pure water **boils at 100 °C** and **freezes at 0 °C** under standard conditions.
- Impurities **raise** the boiling point and **lower** the melting/freezing point.
- So measuring the boiling point and melting point of a sample checks its purity.
$md$, 'chemistry', 1, 60),

    (v_chapter_id, '20.3 Distilled Water vs Tap Water', $md$
### Tap Water
Supplied to homes from rivers, lakes, or underground sources. It contains dissolved minerals (calcium and magnesium salts), plus chlorine and fluoride added during treatment. Because of dissolved free ions it **conducts electricity**; its pH ranges from **6.5 to 8.5**.

### Distilled Water
Obtained by **distillation** — heating water to steam, then condensing it. This removes dissolved minerals, microorganisms, and contaminants, leaving only pure water molecules.
- pH is **7**; contains no ions, so it is a **poor conductor** of electricity.
- Ideal for laboratories, medical procedures, and the pharmaceutical industry, but lacks the minerals the body needs.
$md$, 'chemistry', 2, 60),

    (v_chapter_id, '20.4 Substances Present in Natural Water', $md$
Water from natural sources contains both useful and harmful substances.

### Useful — Dissolved Oxygen
Oxygen enters water from the atmosphere by **diffusion** and from photosynthesis by aquatic plants. Aquatic organisms need it to breathe; ecosystem health depends on the dissolved oxygen level.

### Harmful Substances
- **Microbes** — bacteria, viruses, and parasites from human/animal waste and sewage cause dysentery, typhoid, hepatitis, and cholera.
- **Heavy metals** — lead, mercury, cadmium, chromium (from industry, mining, pesticides) damage the liver and kidneys and can cause cancer.
- **Plastics (microplastics)** — found in tap and bottled water; can disturb the immune and reproductive systems.
- **Nitrates and phosphates** — from fertilisers and detergents; in excess they cause **eutrophication**, where algae overgrow and reduce dissolved oxygen.
$md$, 'chemistry', 3, 60),

    (v_chapter_id, '20.5 Treatment of Domestic Water Supply', $md$
Natural water carries three kinds of impurities: **dissolved**, **suspended**, and **microorganisms**. These are removed in stages.

1. **Sedimentation** — water stands in tanks so heavier suspended particles (soil, sand, organic matter) settle to the bottom as sediment.
2. **Filtration** — water trickles through sand and gravel to trap smaller suspended particles.
3. **Chlorination** — a small amount of chlorine is added to kill harmful bacteria and microbes.
4. **Removal of odours** — water is passed through **activated carbon (charcoal)** to absorb substances causing taste and odour; **aeration** also helps.
$md$, 'chemistry', 4, 60),

    (v_chapter_id, '20.6 Water Pollution and Water-borne Diseases', $md$
Water pollution harms human health, ecosystems, aquatic life, and industries.

### Controlling Pollution
- Treat sewage and industrial wastewater before discharge.
- Reuse/recycle plastics; never pour chemicals, fats, or oils down the drain.
- Minimise pesticides and fertilisers; raise public awareness; enforce laws.

### Water-borne Diseases
The WHO estimates about **80 %** of the world's sickness is linked to polluted water and poor sanitation. Diseases include **cholera, typhoid, malaria, hepatitis, and trachoma** (which can cause blindness). They can be avoided by drinking clean, boiled water, practising hygiene, and ensuring proper sanitation.
$md$, 'chemistry', 5, 60),

    (v_chapter_id, '20.7 Water Scarcity in Pakistan', $md$
Pakistan lies in a **semi-arid region** with low annual rainfall. Northern Pakistan (including Punjab) receives about **250–600 mm** per year, mostly in the monsoon; southern Pakistan gets below **200 mm**.

### Causes
Less rainfall, population growth, flood irrigation, climate change, depleting aquifers, and poor water management.

### Solutions
- Collect rainwater (especially in monsoon) by building reservoirs and storage facilities.
- Use better crop-irrigation techniques.
- Take measures against climate change.
- Manage water resources effectively.
$md$, 'chemistry', 6, 60),

    (v_chapter_id, '20.8 Elements Essential for Plant Growth', $md$
Plants need nutrients from the soil, classified by the amount required.

### Micro-nutrients (Trace Elements)
Needed in very small amounts — **boron, copper, iron, manganese, zinc, molybdenum, chlorine**. Too much can be poisonous. Typically 6–200 grams per acre.

### Macro-nutrients
Needed in large amounts — **nitrogen, phosphorus, potassium, calcium, magnesium, sulphur, carbon, hydrogen, oxygen**. Typically 5–200 kg per acre.
$md$, 'chemistry', 7, 60),

    (v_chapter_id, '20.9 Fertilizers and Their Classification', $md$
**Fertilizers** are substances added to soil to make up the deficiency of essential elements — mainly **nitrogen, phosphorus, and potassium (NPK)**.

### Qualities of a Good Fertilizer
Readily available to plants, fairly soluble in water, not injurious, inexpensive, stable, and should not alter the soil's pH.

### Classification
- **Nitrogenous** — supply nitrogen for stems and leaves (proteins, green colour). Examples: ammonium sulphate, ammonium nitrate, and **urea** (about 46 % nitrogen — the most concentrated solid nitrogen fertiliser, widely used in Pakistan). Ammonium nitrate is unsuitable for paddy rice.
- **Phosphatic** — supply phosphorus for early growth and seed/fruit formation. Examples: super phosphate, triple phosphate.
- **Potassium** — supply potassium for starch/sugar formation, disease resistance, and strong roots. Examples: potassium chloride, sulphate, nitrate.
$md$, 'chemistry', 8, 60);

  RAISE NOTICE 'Inserted chapter % with 8 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Water' GROUP BY c.id, c.title;  -- expect 8
-- ============================================================================
