-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Chemistry, Chapter 14 Seed
-- States of Matter and Phase Changes
-- ----------------------------------------------------------------------------
-- SOURCE: PECTAA / Ahsan Publishers "Chemistry 10" (National Curriculum 2023),
--         Chapter 14 — the FIRST chapter of the Class 10 book (numbering
--         continues from the Class 9 book, which ended at Chapter 13).
--
-- WHY THIS FILE EXISTS — and NOT a DROP TABLE / recreate script:
--   Same reasoning as 03_seed_class9_chemistry_ch1.sql. DROP ... CASCADE would
--   destroy RLS policies, triggers, indexes, and every user_progress /
--   analytics_events row referencing a topic. We therefore only DELETE the
--   Class-10 Chemistry chapters and rely on the ON DELETE CASCADE FK to clear
--   their topics. Class 9 content (class_level = 9) is never touched.
--
-- NUMBERING NOTE:
--   The printed book labels two consecutive sections as "14.7" (Kinetic Theory
--   and the Gas Laws, then Diffusion). That is a typo in the textbook. The
--   topics below use a clean, sequential numbering (… 14.7, 14.8, 14.9) so the
--   lesson order on the platform stays unambiguous.
--
-- URDU:
--   The source book is English-only. Per project rule "Never machine-translate",
--   title_ur / explanation_ur are left NULL. A domain expert can fill them later.
-- ============================================================================


-- ── 1. Surgical reset: clear ONLY Class-10 Chemistry chapters/topics.
--      (ON DELETE CASCADE removes the dependent topics automatically.)
DELETE FROM public.chapters
WHERE subject_id IN (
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
    'States of Matter and Phase Changes',
    'Kinetic particle theory, internal energy, interconversion of states, heating and cooling curves, evaporation, boiling, sublimation, the gas laws (Boyle, Charles, Avogadro), and diffusion. (Book Chapter 14.)',
    1,
    TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, 'Kinetic Particle Theory', $md$
Matter exists in four physical states — **gas, liquid, solid, and plasma**. The physical properties of gases (their ability to compress, expand, and diffuse) were explained first by assuming that gases are made of tiny particles in continuous, random motion. This idea is the **kinetic particle theory**.

The same chemical substance keeps its identity in all states — for example, water is chemically the same compound as ice, liquid water, and steam. Only its physical state changes.

## Particles in Each State

- **Gas** — Particles move randomly in all directions and are widely separated. Pressure is caused by particles colliding with the container walls. Attractive forces between them are negligible.
- **Liquid** — Particles are quite close but still move in all directions, so a liquid has a fixed volume but no fixed shape.
- **Solid** — Strong inter-particle forces hold particles in fixed positions; they have **vibrational motion only**, giving solids a fixed shape and fixed volume.

> **Things to know:** Molecules in a gas and a liquid show all three types of movement simultaneously — *translational, rotational, and vibrational*.

The average kinetic energy of particles is **directly proportional to the temperature on the Kelvin scale**, and is the same for all gases at the same temperature.
$md$, 'chemistry', 1, 60),

    (v_chapter_id, '14.1 Internal Energy', $md$
The **internal energy** of a substance is the total energy it contains. It includes:

- the **kinetic energy** of its particles (due to their motion), and
- the **potential energy** due to the bonding/attraction between them.

Supplying **heat increases the internal energy** of a system.
$md$, 'chemistry', 2, 60),

    (v_chapter_id, '14.2 Interconversion of Physical States', $md$
Physical states can be converted into one another by changing the temperature.

### Melting (Solid → Liquid)
Heating a solid raises the kinetic energy of its particles and they vibrate faster. At a particular temperature their vibration overcomes the cohesive forces and the solid collapses into a liquid. This temperature is the **melting point**. While the solid is melting, the supplied heat is used to break the arrangement, so the temperature stays constant.

### Boiling (Liquid → Gas)
Molecules escape from a liquid's surface at all temperatures (**evaporation**). On heating, when the **vapour pressure of the liquid becomes equal to the external pressure**, the liquid starts to boil. This temperature is the **boiling point**. During boiling the temperature stays constant, as the heat is used only to break the forces of attraction.

### Condensation (Gas → Liquid)
When a gas is cooled, the kinetic energy of its molecules decreases and attractive forces pull them close together until they form a liquid. The temperature remains constant during condensation.
$md$, 'chemistry', 3, 60),

    (v_chapter_id, '14.3 Heating and Cooling Curves', $md$
A graph drawn between the **internal energy** and the **temperature** of a substance is called a heating or cooling curve.

### Heating Curve (A → F)
- **A → B** — Solid is heated; temperature rises.
- **B → C** — Solid melts at constant temperature (the **melting point**).
- **C → D** — Liquid is heated; temperature rises.
- **D → E** — Liquid boils at constant temperature (the **boiling point**).
- **E → F** — Vapour is heated; temperature rises.

The flat (constant-temperature) steps are the phase changes — all the supplied energy goes into changing the state, not raising the temperature.

### Cooling Curve (F → A)
The same curve read in reverse. The gas cools and condenses at **E** (condensation / liquefaction point, same temperature as the boiling point), then the liquid freezes at **C** (freezing point, same temperature as the melting point).

### Example — Water
On heating, ice warms to **0 °C** (melts), then liquid water warms to **100 °C** (boils into steam). Each phase change happens at constant temperature.
$md$, 'chemistry', 4, 60),

    (v_chapter_id, '14.4 Evaporation and Boiling', $md$
### Difference between Evaporation and Boiling

| Evaporation | Boiling |
|---|---|
| A surface phenomenon; occurs slowly, only at the surface. | A phase change throughout the entire liquid, forming bubbles. |
| Occurs at all temperatures below the boiling point; increases with temperature. | Occurs at one specific temperature — the boiling point. |
| Produces cooling. | Does not produce cooling. |
| Needs a small amount of energy, drawn from within the liquid. | Requires an external energy source. |

### Effect of External Pressure
- **Evaporation** increases when external pressure decreases (and vice versa). Higher pressure forces escaping molecules back, making evaporation harder.
- **Boiling point** decreases at lower atmospheric pressure. For example, water boils at **100 °C in Karachi** but at about **98 °C in Murree**, because Murree's atmospheric pressure is lower.
$md$, 'chemistry', 5, 60),

    (v_chapter_id, '14.5 Sublimation and Deposition', $md$
### Sublimation
The **direct conversion of a solid into vapour without melting** is called sublimation. The energy needed comes from within the substance, which absorbs energy from its surroundings to overcome the attractive forces between particles.

Examples:
- Solid carbon dioxide (**dry ice**) turns directly into gas at room temperature.
- **Naphthalene balls** (used to repel insects) slowly disappear.

### Deposition
The reverse of sublimation — a **gas changes directly into a solid** without becoming a liquid. The formation of **frost** in winter is an example.
$md$, 'chemistry', 6, 60),

    (v_chapter_id, '14.6 Applications of Sublimation', $md$
### (a) Solid Air Fresheners
Solid air fresheners contain a scented substance that **sublimes** without needing heat. The solid particles gain enough energy to overcome their attractive forces and spread through the room as sweet-smelling vapours, masking unpleasant odours.

### (b) Sublimation Printing
Using sublimation to print a design onto a material or fabric is called **sublimation printing**:

1. A design is printed onto special paper using **sublimation inks**.
2. The paper is placed on the fabric and **heat and pressure** are applied.
3. The heat opens the pores of the fabric; the ink turns to vapour, enters the pores, then cools and returns to a solid.

The print is **permanent** because the ink is embedded in the fabric rather than sitting on top. It is popular for print-on-demand t-shirts and also works on specially coated ceramic, wood, and metal.
$md$, 'chemistry', 7, 60),

    (v_chapter_id, '14.7 Kinetic Theory and the Gas Laws', $md$
Kinetic theory explains how the pressure, volume, temperature, and amount of a gas are related.

### Boyle's Law — Pressure–Volume Relationship
The volume of a given mass of gas is **inversely proportional** to its pressure at constant temperature.

`V ∝ 1/P`  *(temperature and mass constant)*

Doubling the pressure halves the volume (Robert Boyle's J-tube experiment).

### Charles's Law — Temperature–Volume Relationship
The volume of a given mass of gas varies **directly** with its temperature at constant pressure. Temperature must be measured on the **Kelvin (absolute) scale**.

`V ∝ T`  *(pressure and mass constant)*

### Avogadro's Law
Equal volumes of different gases contain an **equal number of molecules** at the same temperature and pressure.

`V ∝ n`  *(temperature and pressure constant)*
$md$, 'chemistry', 8, 60),

    (v_chapter_id, '14.8 Diffusion', $md$
**Diffusion** is the spontaneous spreading and intermixing of gas particles from a region of **higher concentration to lower concentration**, due to their constant random motion. When a perfume bottle is opened in one corner of a room, its smell slowly spreads everywhere.

### Rate of Diffusion
- At constant temperature, all gas molecules have the **same average kinetic energy**. Lighter molecules therefore move faster, so **lighter gases diffuse faster** (hydrogen diffuses faster than oxygen).
- The rate of diffusion **increases with temperature**, because particles gain more kinetic energy.

### Activity — Ammonia vs Hydrogen Chloride
Cotton plugs soaked in ammonia (NH₃) and hydrogen chloride (HCl) are placed at opposite ends of a glass tube. They form a white ring of ammonium chloride where they meet. Ammonia travels farther (about 59.5 cm vs 40.5 cm) because it is **lighter** and diffuses faster.
$md$, 'chemistry', 9, 60),

    (v_chapter_id, '14.9 Importance of Rates of Diffusion of Medicines in the Human Body', $md$
The diffusion rates of medicines control how rapidly and effectively they are **absorbed, distributed, and eliminated** by the body.

- **Absorption** — When medicines are taken orally, the rate of diffusion between the stomach and intestine controls how quickly they enter the blood. A faster rate means a faster onset of action.
- **Distribution** — Once in the blood, drugs diffuse into tissues and organs. **Lipid-soluble drugs** diffuse through cell membranes more easily, becoming effective in a shorter time.
- **Effectiveness** — A faster rate of diffusion generally leads to a higher drug concentration at the target organ, and so a more effective response.

In short, diffusion ensures that essential drug molecules reach their target locations quickly, which helps in the treatment of diseases.
$md$, 'chemistry', 10, 60);

  RAISE NOTICE 'Inserted chapter % with 10 topics.', v_chapter_id;
END $$;


-- ============================================================================
-- VERIFICATION (run these manually after the seed):
--
--   SELECT c.title, COUNT(t.id) AS topic_count
--   FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.subject_id = (
--     SELECT id FROM public.subjects WHERE name = 'Chemistry' AND class_level = 10
--   )
--   GROUP BY c.id, c.title;
--
--   -- Expect: "States of Matter and Phase Changes" | 10
-- ============================================================================
