-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Physics, Chapter 15 Seed
-- Electrostatics  (Book Chapter 15 — Class 10 Physics, Part 2)
-- ----------------------------------------------------------------------------
-- SOURCE: Punjab Curriculum & Textbook Board "Physics 10" (National Curriculum
-- 2022/2026), Chapter 15 "Electrostatics", pp. 88-103.
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Physics; Urdu NULL;
-- animation_type = 'physics'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Electrostatics'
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
    'Electrostatics',
    'Electric charge and its properties, charging by friction and electrostatic induction, earthing, the gold-leaf electroscope, applications of electrostatics (photocopier, electrostatic precipitator), Coulomb''s law, electric field and field intensity, electric field patterns and field lines, electrical conductors and insulators with the free-electron model, accumulation of charges, electrical breakdown, corona discharge, Lichtenberg figures, and lightning conductors. (Book Chapter 15.)',
    6, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '15.1 Electric Charge', $md$
**Electrostatics** is the branch of physics that deals with the study of **charges at rest** and the electric fields they create.

When a plastic comb (or rod) is rubbed through dry hair and brought near small pieces of paper, it attracts them. Similarly, an amber rod rubbed with silk attracts small pieces of paper. We often feel a shock when touching a metal doorknob after sliding across a car seat. In each case, the **electrostatic force**, resulting from electric charges, is in action.

This phenomenon of attraction or repulsion is due to a property called **electric charge**. Just as mass is an inherent property of an object, electrical charge is an intrinsic property. There are two types of electric charges — **positive** and **negative**. The SI unit of charge is the **coulomb (C)**.

### Like and unlike charges
- Two glass rods rubbed with silk both acquire a **positive charge**, so they **repel** each other — **like charges repel**.
- Two plastic rods rubbed with wool or fur both gain a **negative charge**, so they also repel.
- A positively charged glass rod brought near a negatively charged plastic rod shows **attraction** — **opposite charges attract**.
$md$, 'physics', 1, 60),

    (v_chapter_id, 'Properties of Charges', $md$
Matter is composed of **atoms**, which consist of subatomic particles:
- **Protons** — positively charged particles located in the nucleus.
- **Electrons** — negatively charged particles that orbit around the nucleus.
- **Neutrons** — neutral particles in the nucleus.

Since everything is composed of atoms, every material carries either a positive charge, a negative charge, or is neutral. Charge is an essential property of materials that causes them to attract or repel.

### Key properties
- Charge can be **transferred** between objects through rubbing, direct contact, or induction.
- Charging of solids by friction involves only a **transfer of negative charge (electrons)** — a material that loses electrons becomes positive, and one that gains electrons becomes negative.
- The total amount of charge in an **isolated system remains constant** (conservation of charge).
$md$, 'physics', 2, 60),

    (v_chapter_id, '15.2 Electrostatic Induction and Earthing', $md$
> In the presence of a charged object, an insulated conductor develops a **positive charge at one end** and a **negative charge at the other end**. This process is known as **electrostatic induction**.

When a charged plastic rod is brought near a suspended neutral aluminium rod, both rods are drawn toward each other. The charged rod causes a **redistribution** of positive and negative charges within the neutral rod, leading to attraction. Despite this, the **total charge** on the aluminium rod remains **zero**. This shows that attraction alone is not a reliable test for whether an object is charged.

### Charging by Induction and Earthing
**Charging by induction** is a method of charging a conductor **without directly touching** it. When a negatively charged rod is brought near a neutral metal sphere, free electrons in the conductor move away due to repulsion, leaving the near side positive and the far side negative.

**Earthing** is the process of connecting a conductor to the Earth using a conducting wire:
1. While the charged rod is still in place, the conductor is connected to the Earth.
2. Since the far side is negatively charged, electrons flow from the sphere **to the Earth**, neutralizing the negative charge.
3. The earthing connection is removed first, then the charged rod is taken away.
4. The conductor is left with a net **positive** charge, even though it was never touched by the rod.
$md$, 'physics', 3, 60),

    (v_chapter_id, 'The Gold-Leaf Electroscope', $md$
The **gold-leaf electroscope** is a sensitive device used to **detect electric charges**. It consists of a brass rod with a brass disk at the top and two thin gold leaves suspended at the bottom. The rod passes through an insulating material that holds it in place. Charges can move freely from the disk to the leaves via the rod.

### Detecting charge
To detect charge on an object, bring it near the disk of an **uncharged** electroscope:
- If the object is **neutral**, there is no deflection of the leaves.
- If the object is **charged** (positively or negatively), the leaves **diverge**. For example, if the object is negatively charged, electrostatic induction causes a positive charge on the disk and a negative charge on the leaves. Since both leaves carry the same charge, they **repel** each other and move apart.

The extent of divergence depends on the **amount of charge** present.

### Distinguishing conductors and insulators
An electroscope can also distinguish between conductors and insulators. Bring a charged object near the disk without contact. If the leaves **collapse** from their previously diverged position, the material is a good **conductor** (charge can flow).
$md$, 'physics', 4, 60),

    (v_chapter_id, '15.3 Applications of Electrostatics', $md$
Charging and discharging are fundamental processes in the operation of various devices, such as photocopiers and electrostatic precipitators, which rely on electrostatic principles. Other applications include capacitors, electrophotography, Faraday cages, electrostatic speakers, and Van de Graaff generators.

### Photocopier
A photocopier works on a process called **xerography** (from the Greek *xeros* "dry" and *graphos* "writing", meaning "dry writing"). The central part is a rotating **drum** made of aluminium coated with a layer of **selenium** — a **photoconductor** that behaves like an insulator in the dark but conducts electricity when exposed to light.

1. A **positive charge** is applied to the drum. In the dark, this charge stays on the surface because selenium does not allow current to pass.
2. When the image of the document is projected on the drum, the **bright (light) areas lose** their charge (electrons move through the selenium), and the **dark areas remain positively charged**, creating an invisible electrostatic image.
3. A fine, dry black powder called **toner** is given a **negative charge** and spread over the drum. It sticks only to the positively charged image areas.
4. A neutral sheet of paper passes under the drum with a slightly positive roller behind it, which pulls the toner onto the paper.
5. Finally, the paper passes through **heated rollers** that melt and press the toner into the paper, making the image permanent.
$md$, 'physics', 5, 60),

    (v_chapter_id, 'Electrostatic Precipitator', $md$
An **electrostatic precipitator (ESP)** is a device used to remove **particulate matter** from industrial exhaust gases. Charging and discharging are critical to its operation.

**Corona discharge** is an electrical phenomenon where a high-voltage conductor (e.g., a thin wire) ionizes the air around it, creating a plasma region that releases electrons. These electrons attach to nearby gas molecules, forming **negative ions**.

### Working
1. The device charges the particles in the gas stream by passing them through a **corona discharge**, which imparts a **negative charge** to the particles.
2. These charged particles are then **attracted to positively charged collection plates**, where they adhere and are removed from the gas stream.
3. Periodically, the collection plates are discharged to remove the accumulated particles, which fall into a **hopper** for disposal.

This process ensures efficient removal of pollutants from the air, making electrostatic precipitators essential in reducing industrial emissions. Both the photocopier and the ESP demonstrate how controlled charging and discharging can be harnessed for practical and environmentally beneficial purposes.
$md$, 'physics', 6, 60),

    (v_chapter_id, '15.4 Coulomb''s Law', $md$
Charges can repel and attract each other with a force called the **electrostatic force**. Charles Coulomb in **1785** provided an experimental law to explain the nature and magnitude of this force between charges.

> **Coulomb's law:** The magnitude of the electrostatic force between two point charges is **directly proportional to the product** of the magnitudes of the charges and **inversely proportional to the square of the distance** between them.

Consider two charges *q₁* and *q₂* separated by distance *r*. Mathematically:

`F ∝ q₁ q₂`  ………… (15.1)
`F ∝ 1 / r²`  ………… (15.2)
Combining:  `F = k (q₁ q₂) / r²`  ………… (15.3)

where **k** is the constant of proportionality which quantifies the strength of the electrostatic force. Its value depends on the medium between the charges. In vacuum or air:
`k ≈ 9 × 10⁹ N m² C⁻²`

Coulomb's law applies primarily to **point charges** whose sizes are negligible compared to the distance separating them.

> **Tidbit:** If the signs of both charges are reversed (both positive or both negative), they repel; if one is positive and one negative, they attract. The **magnitude** of the force stays the same, only the **direction** changes.
$md$, 'physics', 7, 60),

    (v_chapter_id, '15.5 Electric Field and Field Intensity', $md$
One charge exerts a force on another charge. This force is present everywhere around the charge, theoretically extending to infinity, but its strength **decreases with distance**.

> An **electric field** is the region around a charge where it exerts a force on other charges.

The electric field strength decreases with distance from the charge, following an **inverse square law** for point charges:
`E = k q / r²`  ………… (15.4)

### Electric Field Intensity
When a test charge *qₒ* is brought into the electric field of a source charge *Q*, the source charge exerts an electrostatic force **F** on the test charge.

> The electrostatic force per **test charge** (unit positive charge) when it is brought to the electric field of a source charge is called **electric field intensity**.

`E = F / qₒ`  ………… (15.5)

The SI unit of electric field intensity is the **newton per coulomb (N C⁻¹)**. It is a **vector quantity** having both magnitude and direction. The direction of electric field intensity at a point is the direction of force on a positive test charge at that point.

### Example
A point charge `q = 10 µC` is placed in air. Calculate the electric field at a distance of 0.5 m from the charge.
**Solution:** `E = k q / r² = (9.0 × 10⁹ × 10 × 10⁻⁶) / (0.5)² = 3.6 × 10⁵ N C⁻¹`.
$md$, 'physics', 8, 60),

    (v_chapter_id, 'Electric Field Lines and Patterns', $md$
The direction of the electric field at any point is the direction in which a **positive test charge** would move if placed there. Electric field lines (also called electric flux) represent the path a small positive test charge would follow, and they **do not cross** each other.

### (a) Around a Point Charge
The electric field is **radial**, extending outward in all directions.
- For a **positive** point charge, the field lines **radiate outward** (a positive test charge would be repelled).
- For a **negative** point charge, the field lines **point inward** (a positive test charge would be attracted).

### (b) Around a Charged Conducting Sphere
A charged conducting sphere distributes its charge evenly on its surface. Outside the sphere, the field behaves like that of a point charge — lines radiate **outward** for a positive sphere and **inward** for a negative one. **Inside** the sphere, the electric field is **zero**, because the surface charges rearrange to cancel any internal field. (This is why people inside metal cars or airplanes are safe during lightning strikes.)

### (c) Between Two Oppositely Charged Parallel Plates
When two large parallel conducting plates are given equal and opposite charges, a **uniform** electric field is created between them, commonly used in capacitors. The field lines point from the **positive** plate to the **negative** plate, and they are **parallel and equally spaced**, showing a uniform field — the same magnitude and direction at all points between the plates.
$md$, 'physics', 9, 60),

    (v_chapter_id, '15.6 Conduction of Electric Charges', $md$
### Electrical Conductors
**Electrical conductors** are materials that allow electric charge to flow freely through them. They have **loosely bound electrons** in their atomic structure, which can flow easily when a voltage is applied, creating an electric current. Examples include metals such as **copper, aluminium, and silver**, as well as graphite and electrolytes.

### Electrical Insulators
**Electrical insulators** are materials that resist or prevent the flow of electric charge. In insulators, electrons are **tightly bound** to their atoms and cannot move freely, so they do not allow electric current to pass. Examples include **rubber, plastic, glass, wood, and ceramics**. These materials block the flow of electricity and provide safety in electrical systems.

**Experiment:** Build a circuit with a battery, a bulb, and a gap to test materials. Insert objects like a metal key, a plastic spoon, or a wooden stick into the gap. If the bulb lights up, the material is a **conductor**; if it stays OFF, it is an **insulator**.

### Free Electron Model
In conductors, such as metals, the outermost electrons of atoms are loosely bound and move freely throughout the material. These **"free electrons"** act like a sea of mobile charges, allowing current to flow easily when a voltage is applied. In contrast, insulators have electrons tightly bound to their atoms; when a voltage is applied, the electrons remain fixed, preventing current flow. This difference in electron behaviour explains why conductors allow electricity to flow while insulators block it.
$md$, 'physics', 10, 60),

    (v_chapter_id, '15.7 Accumulation of Charges and Electrical Breakdown', $md$
The **accumulation of charges**, often referred to as **static electricity**, occurs when electrons are transferred from one object to another, leading to an imbalance of positive and negative charges. In everyday life, it can cause minor shocks or make clothes cling together. In industrial settings, accumulated charges can damage electronic components, ignite flammable substances, or disrupt manufacturing. Proper **grounding, anti-static measures, and humidity control** are used to mitigate these risks.

### Electrical Breakdown
**Electrical breakdown** occurs when a strong electric field passes through a gas (or insulating material), causing its atoms to **ionize**. This ionization creates free electrons and ions that can conduct electricity. When the field is strong enough, it leads to a sudden, dramatic increase in conductivity, often resulting in a **spark or arc**. This is responsible for natural events like **lightning**.

### Corona Discharge
**Corona discharge** is a **visible** form of electrical breakdown that occurs when a high-voltage field ionizes the air around a conductor, typically near sharp points or edges where the field is strongest. This produces a faint glow or "corona" and is often seen around high-voltage power lines or antennas — a bluish light near sharp edges in the dark.

### Lichtenberg Figures
**Lichtenberg figures** are branching, tree-like patterns that form on insulating materials (like wood or acrylic) when a high-voltage discharge passes through them. They are named after the German physicist **Georg Christoph Lichtenberg**. Both corona discharge and Lichtenberg figures are visible examples of electrical breakdown.
$md$, 'physics', 11, 60),

    (v_chapter_id, 'Lightning Conductors', $md$
**Lightning conductors** (lightning rods) are protective devices installed on tall structures to safeguard them from lightning strikes. A lightning rod provides a **low-resistance path** for the electrical discharge to follow, directing the massive current safely into the ground. This prevents the lightning from passing through the building, which could cause fires, structural damage, or harm to humans.

### How lightning forms
Lightning is generated through a process involving charge separation, electric field buildup, and discharge:
1. It begins with **friction between water molecules** suspended in clouds during thunderstorms (or between smoke particles in volcanic plumes), leading to the accumulation of electric charge.
2. As charges separate within the cloud, an intense electric field develops.
3. When the field reaches a critical level, the surrounding air undergoes **electrical breakdown**, forming **lightning streamers** — ionized channels that create a conductive path for current.
4. In cloud-to-ground lightning, the strong field from the charged clouds induces an opposite charge on the Earth's surface. When the electric potential difference becomes large enough, it overcomes air resistance, allowing a rapid discharge between the cloud and the ground.

This discharge results in the brilliant flash and thunder that characterize lightning. By channeling the lightning's energy safely away, the rod protects both the structure and its occupants.
$md$, 'physics', 12, 60);

  RAISE NOTICE 'Inserted chapter % with 12 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Electrostatics' GROUP BY c.id, c.title;  -- expect 12
-- ============================================================================
