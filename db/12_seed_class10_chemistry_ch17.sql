-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Chemistry, Chapter 17 Seed
-- Reaction Kinetics  (Book Chapter 17 — Class 10 book's 4th chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: PECTAA / Ahsan Publishers "Chemistry 10" (National Curriculum 2023).
-- Same safety model as the other Class-10 chapter seeds: NO DROP; DELETE only
-- this chapter (matched by title) within Class-10 Chemistry; Urdu left NULL;
-- animation_type = 'chemistry'.
-- ============================================================================


-- ── 1. Surgical reset: clear ONLY this Class-10 Chemistry chapter.
DELETE FROM public.chapters
WHERE title = 'Reaction Kinetics'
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
    'Reaction Kinetics',
    'Rate of reaction, collision theory, activation energy, change in mass and temperature during reactions, factors affecting reaction rate, catalysts and enzymes, and the importance of kinetics in the food industry. (Book Chapter 17.)',
    4,
    TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '17.1 Collision Theory and Activation Energy', $md$
The **rate of reaction** is the speed at which a reaction takes place. A reaction occurs only when the participating particles (atoms, molecules, or ions) **collide**. Only a small fraction of collisions actually form products — these are **effective collisions**. The rate depends on the number of effective collisions, which depends on four factors.

### Factors Behind Effective Collisions
1. **Number of particles per unit volume** — higher concentration → more collisions.
2. **Frequency of collisions** — more collisions per second (e.g. at higher temperature) → more effective collisions.
3. **Kinetic energy of particles** — higher temperature → faster particles → more chances to collide.
4. **Activation energy** — the **minimum energy** required to break the bonds in reactant molecules and start the reaction.

### Activation Energy
Only particles with energy **equal to or greater than** the activation energy react. When such particles collide, they form a **high-energy state** (peak of the energy curve); the reactants then convert into stable products and the potential energy falls.
$md$, 'chemistry', 1, 60),

    (v_chapter_id, '17.2 Change in Mass during a Chemical Reaction', $md$
By the **law of conservation of mass**, the total mass during a chemical reaction always stays the same. However, some reactions **appear** to change in mass because a reactant or product is a **gas** that escapes or is absorbed in an open container.

- If a gas is **evolved**, the mass appears to **decrease**.
- If a gas is **absorbed**, the mass appears to **increase**.

### Examples
- Burning magnesium ribbon in an open crucible: product (MgO) is heavier than Mg because it reacts with **oxygen from the air**. In a closed container the total mass stays constant.
- Marble chips + dilute HCl: mass appears to **decrease** because CO₂ escapes.

`CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑`

As a reaction proceeds, reactant concentrations **fall** while product concentrations **rise** to a maximum.
$md$, 'chemistry', 2, 60),

    (v_chapter_id, '17.3 Change in Temperature during a Chemical Reaction', $md$
Reactions are often accompanied by temperature changes, showing whether they are **exothermic** or **endothermic**.

- **Exothermic** — heat energy is **released**, so the surroundings warm up. Example: quicklime + water → slaked lime (a lot of heat released).

`CaO + H₂O → Ca(OH)₂`

- **Endothermic** — heat energy is **absorbed**, so the surroundings cool down. Example: dissolving ammonium chloride or ammonium nitrate in water makes the container feel cold.

Increasing the temperature **increases the rate** of a reaction — for many reactions the rate roughly **doubles for every 10 °C** rise. Cooking food uses high temperature to speed up the reactions that break down food components.
$md$, 'chemistry', 3, 60),

    (v_chapter_id, '17.4 Factors Affecting the Rate of Reaction', $md$
According to collision theory, any factor that changes the number of **successful collisions per second** affects the reaction rate.

### 1. Concentration of Reactants
More particles per unit volume → more effective collisions → faster rate. Combustion of coal is slow in air (21 % O₂) but fast in pure oxygen.

### 2. Pressure (for gases)
Increasing the pressure of a gas increases its concentration. Doubling the pressure of chlorine doubles the rate of its reaction with excess hydrogen.

### 3. Surface Area of Solids
Reactions of solids happen on their surface. **Finely divided** solids have a larger surface area and react faster than large lumps (e.g. powdered aluminium reacts rapidly with cold NaOH solution; small pieces of wood burn faster than a log).

### 4. Temperature
Higher temperature → higher kinetic energy and velocity of particles → more frequent and more effective collisions → faster rate (rate often nearly doubles per 10 °C rise).
$md$, 'chemistry', 4, 60),

    (v_chapter_id, 'Catalysts and Enzymes', $md$
### Catalysts
A **catalyst** is a substance that alters the rate of a reaction but is **not consumed** in it. It works by providing an **alternative pathway with a lower activation energy**, so more particles can reach the high-energy state and react.

For example, **platinum** catalyses the addition of hydrogen to ethene: both gases adsorb onto the platinum surface, weakening their bonds so they react more easily. A catalyst remains chemically unchanged at the end of the reaction.

### Enzymes — Biological Catalysts
**Enzymes** are proteins that speed up specific reactions in living things. They bind reactant molecules at their **active sites**, weakening particular bonds so the reaction proceeds. The product then leaves and the enzyme is free to bind another molecule. Active sites are highly **specific** — a given enzyme catalyses only a particular reaction.
$md$, 'chemistry', 5, 60),

    (v_chapter_id, '17.5 Importance of Chemical Kinetics in the Food Industry', $md$
The study of reaction rates plays an important role in the **food industry**.

- **Ripening and spoilage** — the rates of reactions in food ripening and spoilage are studied for different fruits and vegetables to **minimise losses**.
- **Harvesting** — fruits and vegetables ripen through enzyme reactions that turn starches into sugars and develop flavour and colour. By tracking these rates (e.g. the rate of ethene production), farmers can predict the **best time to harvest**.
- **Storage and transport** — understanding the rate of spoilage helps decide conditions like **refrigeration** to slow degradation during transport and storage.

In short, kinetics helps determine the ideal harvesting, storage, and transportation times for produce, controlling quality and reducing waste.
$md$, 'chemistry', 6, 60);

  RAISE NOTICE 'Inserted chapter % with 6 topics.', v_chapter_id;
END $$;


-- VERIFY:
--   SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Reaction Kinetics' GROUP BY c.id, c.title;  -- expect 6
-- ============================================================================
