-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Physics, Chapter 10 Seed
-- Thermal Physics  (Book Chapter 10 — Class 10 Physics book's 1st chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: Punjab Textbook Board "Physics 10" English Medium (National
-- Curriculum 2026), Chapter 10 "Thermal Physics".
-- Safety model identical to the Class-10 Chemistry chapter seeds: NO DROP;
-- DELETE only this chapter (matched by title) within Class-10 Physics; Urdu
-- NULL; animation_type = 'physics'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Thermal Physics'
  AND subject_id IN (
    SELECT id FROM public.subjects WHERE name = 'Physics' AND class_level = 10
  );

DO $$
DECLARE
  v_subject_id UUID;
  v_chapter_id UUID;
BEGIN
  SELECT id INTO v_subject_id
  FROM public.subjects WHERE name = 'Physics' AND class_level = 10 LIMIT 1;

  IF v_subject_id IS NULL THEN
    RAISE EXCEPTION 'Class 10 Physics subject not found. Run 08_seed_class10_subjects.sql first.';
  END IF;

  INSERT INTO public.chapters (subject_id, title, description, order_index, is_active)
  VALUES (
    v_subject_id,
    'Thermal Physics',
    'Thermal expansion of solids, liquids, and gases; specific heat capacity and the everyday importance of water''s large specific heat; changes of state; evaporation and the cooling it produces (including CFC-free refrigeration); latent heat of fusion and vaporization; and superconductivity. (Book Chapter 10.)',
    1, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '10.1 Thermal Expansion in Solids', $md$
**Thermal expansion** is the change in length, area, or volume of a substance when it is heated. As the temperature rises, the particles within the substance gain more kinetic energy, move faster, and spread out, so the material expands. When a substance is cooled, its particles lose energy and move closer together, so the material contracts (**thermal contraction**).

When solids are heated they expand, and this expansion stays almost consistent over a broad temperature range.

### Linear (length) expansion
If the **length** of a solid changes on heating, it is called **linear thermal expansion**. For a rod of initial length *Lₒ* at temperature *Tₒ* heated to temperature *T*:
- Increase in length: ΔL = L − Lₒ
- Rise in temperature: ΔT = T − Tₒ

The change in length ΔL is directly proportional to the original length *Lₒ* and the temperature change ΔT:

`ΔL ∝ Lₒ ΔT`   →   `ΔL = α Lₒ ΔT`   →   **L = Lₒ (1 + α ΔT)** … (10.1)

Here **α** is the **coefficient of linear expansion** of the material, α = ΔL / (Lₒ ΔT), with unit **K⁻¹**.

### Volume expansion
The volume of a solid also increases when heated — **volume thermal expansion**. For initial volume *Vₒ* at *Tₒ* heated to *T* (ΔV = V − Vₒ):

`ΔV ∝ Vₒ ΔT`   →   `ΔV = β Vₒ ΔT`   →   **V = Vₒ (1 + β ΔT)** … (10.2)

Here **β** is the **coefficient of volume expansion**, β = ΔV / (Vₒ ΔT). In solids the atoms sit in a tight, regular pattern; as temperature rises each atom pushes harder against its neighbours due to increased vibration, and since there is no room to move inward, the structure expands outward.

### Coefficient of linear expansion of some solids (α, K⁻¹)
| Substance | α (K⁻¹) | Substance | α (K⁻¹) |
|---|---|---|---|
| Aluminium | 2.4 × 10⁻⁵ | Gold | 1.3 × 10⁻⁵ |
| Brass | 1.9 × 10⁻⁵ | Platinum | 8.6 × 10⁻⁵ |
| Copper | 1.7 × 10⁻⁵ | Tungsten | 0.4 × 10⁻⁵ |
| Steel | 1.2 × 10⁻⁵ | Glass (pyrex) | 0.4 × 10⁻⁵ |
| Silver | 1.93 × 10⁻⁵ | Glass (ordinary) | 0.9 × 10⁻⁵ |
| | | Concrete | 1.2 × 10⁻⁵ |
$md$, 'physics', 1, 60),

    (v_chapter_id, 'Thermal Expansion in Liquids and Gases', $md$
### Liquids
When a liquid is heated its volume increases, because the heat makes the molecules move faster and spread apart. Unlike solids, liquids have no fixed shape, so they expand freely in all directions. The amount of expansion depends on the liquid's **coefficient of volume expansion (β)**:

**ΔV = β Vₒ ΔT** … (10.3)

#### Real and apparent expansion
When a liquid in a flask is heated, the **glass flask itself expands first**, so the liquid level drops slightly from A to B — this drop is the **expansion of the flask (AB)**. As the liquid then heats up, it expands and its level rises from B to C, which is the **real expansion (BC)**. The level rise from the starting mark A to C is the **apparent expansion (AC)**.

**BC = AC + AB**, i.e. **real expansion = apparent expansion + expansion of the flask**. Real expansion is always greater than apparent expansion.

> *Tidbit:* Liquids expand more freely than solids — that is why we should not fill a bottle of water to the very top before freezing it, as it might crack.

### Gases
When the temperature of a gas increases, its volume increases as long as the pressure stays the same — this is **thermal expansion of a gas**. The rising kinetic energy makes gas molecules move faster and collide more frequently and forcefully with the container walls, so the collisions exert **pressure** on the walls.

- In a **non-flexible** (rigid) container, the increased collisions raise the **pressure**.
- In a **flexible** container, the **volume** expands instead, keeping pressure constant. This agrees with **Charles' law**: at constant pressure, the volume of a gas is directly proportional to its temperature.

Applications include hot-air balloons (heated air expands, becomes lighter, and rises) and car engines (burning fuel produces hot gases that expand and push the pistons). Uncontrolled expansion can be dangerous — aerosol cans and gas cylinders can explode if overheated.
$md$, 'physics', 2, 60),

    (v_chapter_id, 'Consequences of Thermal Expansion in Real Life', $md$
When materials expand or contract with temperature changes, there can be structural, mechanical, and functional consequences. Common everyday uses and effects include:

1. **Thermometers:** Thermal expansion of liquid in a narrow tube helps measure temperature.
2. **Gaps in railway tracks:** Steel rails expand on hot days. Without room to expand, tracks may bend or twist — a phenomenon called **"sun kinks"** that can cause derailments. Small gaps are left between rails to allow summer expansion.
3. **Bridges:** Bridges have small gaps called **expansion joints** that let them expand in hot weather and contract in cold weather without breaking.
4. **Metal lids on jars:** Running warm water over a stuck metal lid makes it expand slightly, making it easier to open.
5. **Gas containers (aerosols, propane tanks):** Gases expand strongly when heated; exposure to heat can build pressure and cause explosions, so warning labels and pressure-relief valves are used.
6. **Pipes and plumbing:** Water pipes expand and contract, especially with hot water, which can cause bursts or joint leaks; flexible joints and loops absorb the movement.
7. **Hot-air balloon:** Heating the air inside makes it expand and become less dense, so the balloon rises.

> **Worked example (10.1):** A metal rod of length 1.5 m expands by 0.025 m when heated from 30 °C to 180 °C. Find its coefficient of linear expansion.
> Using α = ΔL / (Lₒ ΔT) with ΔT = 150 °C = 150 K:
> α = 0.025 / (1.5 × 150) = 0.025 / 225 = **1.11 × 10⁻⁴ K⁻¹**.
$md$, 'physics', 3, 60),

    (v_chapter_id, '10.2 Specific Heat Capacity', $md$
The energy required to heat a material depends on three factors: the **mass** of the substance, the **change in temperature**, and the **nature of the material**. Some substances absorb heat more easily than others — heating 1 kg of water by 1 °C needs more energy than heating 1 kg of alcohol by the same amount.

**Q = m c ΔT** … (10.4)

where **Q** = heat energy, **m** = mass, **ΔT** = change in temperature, and **c** = specific heat capacity.

**Specific heat capacity (c)** is the amount of heat energy needed to raise the temperature of **1 kg of a substance by 1 °C (or 1 K)**. Its SI unit is **J kg⁻¹ K⁻¹**.

### Solids
The specific heat capacity of a solid is the heat needed to raise the temperature of 1 kg of it by 1 °C. Materials with a **high** specific heat capacity, such as wood and rubber, need more heat to warm up — useful for cooking utensils and thermal insulation. Metals like steel and copper have **low** specific heat capacities, so they heat up and cool down quickly — useful for cooking items, kettles, radiators, and heat engines.

### Liquids
The specific heat capacity of a liquid is the heat needed to raise 1 kg of it by 1 °C (or 1 K). Different liquids store heat differently based on molecular structure. **Water** has a very high specific heat capacity of **4,200 J kg⁻¹ K⁻¹**, so it can absorb and store a large amount of heat with only a small temperature rise — which is why it is widely used in cooling systems, heating systems, and as a natural temperature stabilizer. Alcohol and mercury have lower specific heat capacities, so they heat and cool more quickly than water.

> *Do You Know?* Metal feels colder than wood at the same temperature because metal is a good conductor and carries heat away from your hand quickly, while wood (an insulator) does not.
$md$, 'physics', 4, 60),

    (v_chapter_id, 'Effects of the Large Specific Heat Capacity of Water', $md$
Large water bodies like oceans and lakes absorb heat during the day and release it slowly at night, preventing drastic temperature changes. This is why coastal areas have **milder climates** than inland regions.

Since water has a specific heat capacity of **4200 J kg⁻¹ K⁻¹** while dry soil has only **810 J kg⁻¹ K⁻¹**, soil heats up about **five times faster** than the same mass of water under the same heat. As a result, land temperatures rise and fall more quickly than sea temperatures, making seasonal temperature changes less extreme in coastal areas.

### Use in an automobile cooling system
Water's high specific heat capacity makes it ideal for storing and transferring heat. In a car engine, the cooling system uses water to absorb and carry away the heat produced during operation:
- A **pump** circulates water through jackets around the engine cylinders, where it absorbs heat.
- The heated water flows through the **thermostat**, which regulates its movement based on temperature. If the water is too hot, the thermostat opens and lets it enter the **radiator**.
- In the radiator, a **fan** draws in outside air that cools the water passing through.
- The cooled water returns to the engine to absorb more heat, and the cycle repeats.
- A **pressure-release cap** keeps the system safe by releasing excess pressure.

This property helps water carry away engine heat efficiently, preventing overheating and ensuring smooth performance.
$md$, 'physics', 5, 60),

    (v_chapter_id, '10.3 Change in State', $md$
By absorbing or losing energy, the **kinetic energy (K.E.)** of the atoms or molecules of a substance changes, which can lead to a change in the state of matter. A change of state occurs when matter loses or absorbs energy.

When a substance **absorbs energy**, its atoms and molecules move more rapidly and need more space and separation between them. This may turn a:
- **solid → liquid**, called **melting**, and a
- **liquid → gas**, known as **boiling**.

When a substance **loses energy**, the atoms and molecules slow down and need less space and separation. This may turn a:
- **gas → liquid**, called **condensation**, and a
- **liquid → solid**, known as **solidification**.

Intermolecular forces are **strongest in solids** (least separation) and **weakest in gases** (molecules far apart). This is why **gases exhibit the greatest relative thermal expansion** while solids have the least. The relative order of expansion is therefore: **gases > liquids > solids**.
$md$, 'physics', 6, 60),

    (v_chapter_id, '10.4 Evaporation', $md$
**Evaporation is a natural process by which a liquid changes into a gas at its surface without boiling.**

It occurs at all temperatures but is faster at higher temperatures. The change happens at the **surface** of the liquid, where some particles have enough energy to escape into the air as vapour. Evaporation does not need the whole liquid to be heated and can occur at room temperature — for example, spilled water gradually disappears as it turns into water vapour. It helps dry wet clothes and cools our bodies through sweating.

### Factors affecting the rate of evaporation
1. **Temperature:** Higher temperature → faster evaporation, because molecules move more energetically and more of them escape as vapour.
2. **Surface area:** A larger surface area exposes more liquid to the air, speeding up evaporation (water in a wide, shallow dish evaporates faster than in a tall, narrow container).
3. **Air movement (wind speed):** Wind carries away vapour molecules, preventing the air above from becoming saturated and allowing more molecules to evaporate.
4. **Humidity of surrounding air:** If the air is already full of moisture (high humidity), evaporation slows; in dry air it is faster because the air can absorb more vapour.
5. **Nature of the liquid:** Different liquids evaporate at different rates — alcohol evaporates faster than water because its molecules need less energy to escape.
6. **Pressure:** Lower atmospheric pressure enhances evaporation, since there is less force pushing down on the liquid surface.
$md$, 'physics', 7, 60),

    (v_chapter_id, 'Cooling by Evaporation and CFC-Free Refrigeration', $md$
### Cooling caused by evaporation
During evaporation, the escaping molecules **take away heat** from the remaining liquid. Because the **higher-energy molecules leave**, only cooler (lower-energy) molecules are left behind, so the liquid cools down.

For example, when we sweat, the sweat on our skin evaporates and takes heat away from our body, making us feel cooler. Similarly, wet clothes dry faster on a hot day, and the water cools the clothes as it evaporates. This cooling effect helps regulate temperatures and keep things cool in everyday life and in nature.

> *Brain teaser:* If evaporation produces cooling, why does boiling water not feel cold? (Because boiling water is being continuously supplied with heat that keeps its temperature high.)

### Refrigeration without chlorofluorocarbons (CFCs)
In modern refrigeration, the cooling effect of evaporation lowers temperature **without** using harmful **CFCs (chlorofluorocarbons)**. These systems use environmentally friendly refrigerants that evaporate at low temperatures inside the cooling coils:
1. As the refrigerant **evaporates**, it absorbs a large amount of heat from the surroundings (such as inside the refrigerator), causing the temperature to drop.
2. The absorbed heat is then carried away as the vapour is **compressed and condensed** back into a liquid outside the cooling compartment.

This cycle of evaporation and condensation enables **continuous cooling** while avoiding the ozone-depleting damage once caused by CFCs.
$md$, 'physics', 8, 60),

    (v_chapter_id, '10.5 Latent Heat of Fusion and Vaporization', $md$
**Latent heat is the heat energy required to change the state of a substance without changing its temperature.** This heat is used to break or form bonds between particles instead of increasing their movement.

### Latent heat of fusion
**Latent heat of fusion** is the heat energy required to convert **1 kg of a solid into a liquid at its melting point** while keeping the temperature constant. When a solid melts, it absorbs heat without a rise in temperature; this heat breaks the strong bonds between solid particles so they can move freely as a liquid. The temperature stays constant until the entire solid has melted.

**Q = m Lᶠ** … (10.5)

where **Lᶠ** = latent heat of fusion, **Q** = heat energy, **m** = mass. For ice, Lᶠ = **3.36 × 10⁵ J kg⁻¹**, meaning 3.36 × 10⁵ J of heat is needed to melt 1 kg of ice into water at 0 °C.

> **Worked example (10.2):** Heat to melt 600 g (0.600 kg) of ice at 0 °C:
> Q = m Lᶠ = 0.600 × 3.36 × 10⁵ = **201,600 J = 201.6 kJ**.

### Latent heat of vaporization
**Latent heat of vaporization is the heat energy needed to change 1 kg of a liquid into gas at its boiling point without changing the temperature.** The absorbed heat breaks the bonds between liquid molecules so they can escape as gas; the temperature stays constant until all the liquid has evaporated.

**Q = m Lᵥ** … (10.6)

For water, Lᵥ = **2.26 × 10⁶ J kg⁻¹** — that much heat is needed to convert 1 kg of water into steam at 100 °C.

### Melting point, boiling point, and latent heats of some substances
| Substance | Melting point (°C) | Boiling point (°C) | Heat of fusion (J g⁻¹) | Heat of vaporization (J g⁻¹) |
|---|---|---|---|---|
| Aluminium | 660 | 2250 | 39.7 | 10500 |
| Copper | 1083 | 2595 | 205.0 | 4810 |
| Gold | 1063 | 2660 | 64.0 | 1580 |
| Helium | −270 | −269 | 5.5 | 21 |
| Lead | 327 | 1750 | 23.0 | 858 |
| Mercury | −39 | 357 | 11.7 | 270 |
| Nitrogen | −210 | −196 | 25.5 | 200 |
| Oxygen | −219 | −183 | 13.8 | 210 |
| Water | 0 | 100 | 336.0 | 2260 |

> *Experiment:* Heating ice in a beaker and recording temperature against time gives a **temperature–time graph** (a flat step at 0 °C while ice melts, a rise from 0 °C to 100 °C, then a flat step at 100 °C while water boils). The flat steps occur where latent heat is absorbed without a temperature change.
$md$, 'physics', 9, 60),

    (v_chapter_id, '10.6 Superconductivity', $md$
**Superconductivity** is a special property of some materials in which they have **zero electrical resistance** when cooled below a certain temperature, called the **critical temperature (Tᶜ)**. In this state, electricity flows without any energy loss, making superconductors very efficient.

### How does it work?
Since there are essentially **no collisions**, electric current flows without facing any resistance. The resistivity of a superconductor **drops to zero** below the critical temperature *Tᶜ*, whereas a normal metal shows only a gradual decrease in resistivity as it cools. (When atoms are in this state their kinetic energy is low, so there is little or no resistance to the flow of electrons.)

### Materials that show superconductivity
Some metals and ceramics become superconductors at extremely low temperatures:
1. **Mercury** — becomes superconducting below **4.2 K**.
2. **Lead** — becomes superconducting below **7.2 K**.
3. **High-temperature superconductors (ceramics)** — work at higher temperatures, such as **135 K**.

### Uses of superconductors
1. **MRI machines** — to generate strong magnetic fields for medical imaging.
2. **Maglev trains** — superconductors float the train above the tracks, reducing friction.
3. **Particle accelerators** — help scientists study fundamental particles.

Superconductors are important for future technologies, making electrical systems more efficient and powerful.
$md$, 'physics', 10, 60);

  RAISE NOTICE 'Inserted chapter % with 10 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Thermal Physics' GROUP BY c.id, c.title;  -- expect 10
-- ============================================================================
