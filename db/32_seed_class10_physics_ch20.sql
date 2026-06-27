-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Physics, Chapter 20 Seed
-- Atomic and Nuclear Physics
-- (Book Chapter 20 — Class 10 Physics, Part 4)
-- ----------------------------------------------------------------------------
-- SOURCE: Punjab Curriculum & Textbook Board "Physics 10" (National Curriculum
-- 2022/2026), Chapter 20 "Atomic and Nuclear Physics", pp. 166-185.
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Physics; Urdu NULL;
-- animation_type = 'physics'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Atomic and Nuclear Physics'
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
    'Atomic and Nuclear Physics',
    'Atomic structure and Rutherford''s alpha-particle scattering experiment, the atomic nucleus with proton number Z and nucleon number A (N = A - Z) and nuclide notation, isotopes, radioactivity and the spontaneous random emission of alpha-particles, beta-particles and gamma-radiation, their ionizing and penetrating powers, radioactive decay equations, nuclear reactions (fission and fusion), the interconversion of mass and energy (E = mc²), activity and half-life with carbon dating, and the effects and uses of nuclear radiation. (Book Chapter 20.)',
    11, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '20.1 Atomic Structure', $md$
All matter is made up of tiny particles called **atoms**, first suggested by **Dalton**. In **1897, J. J. Thomson** proposed that atoms contain positively charged matter and negatively charged electrons.

### Rutherford's Alpha Particle Scattering Experiment
In the early 20th century, scientists were studying **radioactivity**. One type of radiation they discovered was **alpha (α) particles** — positively charged particles with a small mass, similar to helium atoms, moving at high velocities.

In **1911, Rutherford**, along with **Hans Geiger** and **Ernest Marsden**, directed a beam of alpha particles at a **thin sheet of gold foil** and observed how they were scattered:
- **Most particles passed through** without any deflection → the atom is **mostly empty space**.
- **Some particles were slightly deflected** → there is a small, **positively charged** region.
- **A few particles bounced back** at large angles → all the positive charge and most of the mass is concentrated in a tiny central part called the **nucleus**.

### Findings of Rutherford's Experiment
1. Atoms have a small, dense, and positively charged core called the **nucleus**.
2. The nucleus contains **most of the mass** of atoms.
3. Electrons orbit the nucleus at large distances, and the atom is mostly empty space.
4. The nucleus is extremely small — about **10,000 times smaller** than the entire atom.

Later studies revealed that electrons do not follow fixed orbits like planets. Instead they exist in regions called **electron clouds**, where their exact position cannot be known — a "fuzzy cloud" representing the **probability** of finding an electron. This reflects the **quantum nature** of electrons, which behave as both particles and waves.
$md$, 'physics', 1, 60),

    (v_chapter_id, '20.2 Atomic Nucleus — Charge and Mass Number', $md$
The **atomic nucleus** is the central part of an atom which holds most of its mass. It is made up of **protons** and **neutrons**, together known as **nucleons**. Protons and neutrons are held together by the **strong nuclear force**. The size of the nucleus is very small compared to the entire atom.

### Charge Number (Z) and Mass Number (A)
- The **charge number Z** (also called **atomic number**) tells how many **protons** an atom has. It is unique for each element and determines its position in the periodic table and its chemical properties.
- The **mass number A** is the total count of **protons and neutrons** in the nucleus. Since electrons have very little mass, they are not included.

A **nuclide** is represented by the notation:

`ᴬ_Z X`

where *X* is the chemical symbol, the superscript is the **mass number A**, and the subscript is the **charge number Z**.

### Number of neutrons
To find the number of neutrons in a nucleus:
`N = A − Z`

### Example 20.1
Find the number of protons and neutrons in the nuclide defined by `¹⁵_₇ X`.
**Solution:** From the symbol, atomic number `Z = 7` → number of protons = 7. Mass number `A = 15` = protons + neutrons. So number of neutrons = `15 − 7 = 8`. The element is an isotope of **nitrogen-15**, written as `¹⁵_₇ N`.

> **Tidbit:** Electrons are nearly 1,836 times lighter than protons, yet they move extremely fast — almost at the speed of light in their orbitals.
$md$, 'physics', 2, 60),

    (v_chapter_id, '20.3 Isotopes', $md$
> **Isotopes are atoms of an element that have the same number of protons but different numbers of neutrons.**

Atoms are electrically neutral, meaning they have equal numbers of protons and electrons. If an atom gains or loses electrons, it becomes an **ion** and carries an electric charge.

The number of protons and electrons determines an atom's **chemical properties**, while the number of neutrons affects its **nuclear properties**, like stability and radioactivity.

### Isotopes of hydrogen
A common example is **hydrogen**, which has three isotopes:
- **Protium** `¹_₁ H` — contains 1 proton and 0 neutrons.
- **Deuterium** `²_₁ H` — contains 1 proton and 1 neutron.
- **Tritium** `³_₁ H` — contains 1 proton and 2 neutrons.

Even though these hydrogen isotopes have different masses, they still behave **chemically the same way**.

### Isotopes of carbon
Similarly, carbon has three isotopes: `¹²_₆ C`, `¹³_₆ C`, and `¹⁴_₆ C`, containing **6, 7, and 8 neutrons** respectively.
$md$, 'physics', 3, 60),

    (v_chapter_id, '20.4 Radioactivity — Emission of α, β and γ Radiations', $md$
> **Radioactivity is the process in which unstable atoms release energy to become stable.**

This energy is given off as **radiation**, which can be particles or waves. Some elements are naturally radioactive, while others can be made radioactive in laboratories. **Henri Becquerel** discovered radioactivity in **1896**, and later **Marie Curie** and **Ernest Rutherford** studied it further.

Some nuclei become unstable due to an **imbalance of protons and neutrons** or excess energy. To become stable, the nucleus breaks down and gives off radiation in a process called **radioactive decay**. This happens naturally and cannot be controlled — it is **spontaneous and random**. We cannot predict when a single atom will decay, but in a large group of atoms, the decay follows a pattern.

Radioactive decay releases three types of radiation: **Alpha (α)**, **Beta (β)**, and **Gamma (γ)**.

### Alpha particles (α)
Alpha particles are **helium nuclei**, consisting of **2 protons and 2 neutrons** each (`⁴_₂ He`). They carry a **+2e** charge (e = 1.6 × 10⁻¹⁹ C), and are relatively large and heavy (4 atomic mass units). Due to their size, they have **low penetration power** (stopped by a sheet of paper or a few cm of air) but **high ionizing power**.

### Beta particles (β)
Beta particles are **high-energy electrons** (`⁰₋₁ e`) or **positrons** (`⁰₊₁ e`) emitted from the nucleus. They carry a **−1e** charge (electrons) or +1e charge (positrons) and have a very small mass. Beta radiation has **moderate penetration** (stopped by a few mm of aluminium) and **moderate ionizing power**.

### Gamma radiation (γ)
Gamma radiation consists of **high-energy electromagnetic waves (photons)**, making them **massless and neutral** (0 charge). Gamma rays are emitted due to **de-excitation** of the nucleus. They have **very high penetration power** (passing through thick lead or concrete) but **low ionizing power**.
$md$, 'physics', 4, 60),

    (v_chapter_id, 'Ionizing Effects and Penetrating Powers', $md$
### Ionizing Effects
**Ionization** occurs when radiation removes electrons from atoms, turning them into ions. The ability to ionize depends on the radiation's energy and charge.
- **Alpha (α) particles:** Strongest ionizing power (large size and charge).
- **Beta (β) particles:** Moderate ionizing power (smaller and faster than alpha).
- **Gamma (γ) rays:** Weakest ionizing power (no charge, no mass).

### Penetrating Powers
**Penetration power** refers to how far radiation can travel through materials before being absorbed.
- **Alpha (α) particles:** Lowest penetration — stopped by a sheet of paper or a few cm of air.
- **Beta (β) particles:** Moderate penetration — pass through paper but stopped by a few mm of aluminium.
- **Gamma (γ) rays:** Highest penetration — can pass through paper, aluminium, and even thick lead or concrete slabs.

### Table 20.1: Comparison of alpha, beta, and gamma radiation

| Property | Alpha (α) | Beta (β) | Gamma (γ) |
|---|---|---|---|
| Composition | Helium nuclei (⁴₂He) | Electrons (⁰₋₁e) or positrons (⁰₊₁e) | Electromagnetic waves (photons) |
| Charge | +2e | −1e or +1e | 0 |
| Mass | 4 atomic mass units | Very small | 0 |
| Ionizing power | High | Moderate | Low |
| Penetrating power | Low | Moderate | High |
| Deflection in fields | Slight (both electric & magnetic) | Significant (electric & magnetic) | No deflection |
$md$, 'physics', 5, 60),

    (v_chapter_id, '20.5 Radioactive Decay and Decay Equations', $md$
**Radioactive decay** is the process in which unstable atoms release radiation to become stable. Some atoms have too many or too few neutrons, making them unstable. In decay, a **parent isotope** transforms into a **daughter isotope** by emitting radiation.

### 1. Alpha (α) Decay Equation
In alpha decay, an unstable nucleus emits an alpha particle (`⁴_₂ He`), reducing its **atomic number by 2** and **mass number by 4**.

`ᴬ_Z X → ᴬ⁻⁴_Z₋₂ Y + ⁴_₂ He`  ………… (20.1)

Example (decay of Uranium-238): `²³⁸_₉₂ U → ²³⁴_₉₀ Th + ⁴_₂ He + Energy`

### 2. Beta (β) Decay Equation
In beta decay, a **neutron converts into a proton** and emits a beta particle (electron). The **atomic number increases by 1**, mass number unchanged.

`ᴬ_Z X → ᴬ_Z₊₁ Y + ⁰₋₁ β + Energy`  ………… (20.2)

Example (decay of Carbon-14): `¹⁴_₆ C → ¹⁴_₇ N + ⁰₋₁ β + energy`

### 3. Gamma (γ) Decay Equation
In gamma decay, the nucleus releases excess energy as a gamma ray **without changing** the number of protons or neutrons.

`ᴬ_Z X* → ᴬ_Z X + γ`  ………… (20.3)

Example (decay of Cobalt-60): `⁶⁰_₂₇ Co* → ⁶⁰_₂₇ Co + γ`

### Example 20.2
Find the atomic mass and atomic number of the nucleus that comes after alpha decay of Uranium-238.
**Solution:** `²³⁸_₉₂ U → ²³⁴_₉₀ Y + ⁴_₂ He(α) + Energy`. The required nucleus has atomic number **90** and mass number **234**. From the periodic table, the new element is **Thorium (Th)** with Z = 90:
`²³⁸_₉₂ U → ²³⁴_₉₀ Th + ⁴_₂ He(α) + Energy`
$md$, 'physics', 6, 60),

    (v_chapter_id, '20.6 Nuclear Reactions — Fission and Fusion', $md$
**Nuclear reactions** involve changes in the nucleus of an atom, leading to the transformation of elements and the release or absorption of energy. They differ from chemical reactions, which only involve electrons. There are two types:

### Fission Reaction
In **fission**, a heavy nucleus (like Uranium-235) **splits into two smaller nuclei** when bombarded by a neutron. This releases a large amount of energy and additional neutrons, which can cause a **chain reaction**. Nuclear fission was discovered in **1939 by Otto Hahn and Fritz Strassman**.

`¹_₀ n + ²³⁵_₉₂ U → ²³⁶_₉₂ U* → ¹⁴¹_₅₆ Ba + ⁹²_₃₆ Kr + 3 ¹_₀ n + Energy`  ………… (20.4)

About **200 MeV** (1 eV = 1.6 × 10⁻¹⁹ J) is released per fission event — far greater than energy from chemical reactions. Fission of 1 kg of U-235 produces around `6.7 × 10¹³ J`. In nuclear reactors, this reaction is carefully **controlled** by absorbing extra neutrons, allowing the energy to be used safely for power generation.

### Nuclear Fusion
In **fusion**, two or more **light nuclei** (like hydrogen isotopes) **combine to form a heavier nucleus**, releasing a huge amount of energy. This occurs at extremely high temperatures and speeds. The final nucleus is always lighter than the total mass of the original nuclei, and the lost mass turns into energy.

`²_₁ H + ³_₁ H → ⁴_₂ He + ¹_₀ n + Energy`  ………… (20.5)

The **Sun and stars** shine because of fusion, where four hydrogen nuclei fuse into one helium nucleus, releasing about **25.7 MeV** of energy. The Sun's core, at nearly **20 million kelvin**, provides the perfect conditions for fusion.

> **Fusion vs Fission:** Fusion **joins** 2 or more lighter atoms into a heavier one; fission **splits** a larger atom into 2 or more smaller particles. Both produce massive amounts of energy.
$md$, 'physics', 7, 60),

    (v_chapter_id, '20.7 Interconversion of Matter and Energy (E = mc²)', $md$
Matter and energy can be converted into each other — a concept explained by **Einstein's equation** `E = mc²`. This means a small amount of mass can turn into a huge amount of energy, as seen in nuclear fission and fusion which power nuclear reactors and the Sun. Energy can also transform into matter under extreme conditions, such as **pair production** in particle accelerators. This follows the **law of conservation of energy**.

### Einstein's Equation and Energy Calculation
Einstein's equation `E = mc²` helps calculate the energy released in nuclear reactions, where:
- *E* = Energy (joules or MeV)
- *m* = Mass
- *c* = Speed of light (`3 × 10⁸ m s⁻¹`)

In nuclear reactions, the total mass of the products is slightly less than the mass of the reactants. This missing mass is called the **mass defect (Δm)**.

If `Δm = 1 × 10⁻⁴ kg`, then:
`E = (1×10⁻⁴ kg) × (3×10⁸ m s⁻¹)² = 9 × 10¹² J`

### Uniform Mass Scale (u)
The **atomic mass unit (u)** is a standardized unit to measure the mass of atoms and molecules.
`1 u = 1/12 the mass of a carbon-12 atom ≈ 1.66605 × 10⁻²⁷ kg`

### Example 20.3 — Energy Released in Nuclear Fission
For `²³⁵_₉₂ U + ¹_₀ n → ¹⁴¹_₅₆ Ba + ⁹²_₃₆ Kr + 3 ¹_₀ n + Energy`:
- Mass of `²³⁵U` = 235.0439 u, neutron = 1.0087 u, `¹⁴¹Ba` = 140.9144 u, `⁹²Kr` = 91.9262 u, 3 neutrons = 3.0261 u.
- `Δm = (235.0439 + 1.0087) − (140.9144 + 91.9262 + 3.0261) = 236.0526 − 235.8667 = 0.1859 u`
- `E = Δm × 931.5 MeV/u = 0.1859 × 931.5 = 173.2 MeV`
$md$, 'physics', 8, 60),

    (v_chapter_id, '20.8 Half-Life and Carbon Dating', $md$
The **activity** of a radioactive material is the rate at which its atoms decay, releasing radiation. It tells us how many atoms break down in a given period and is measured in **Becquerels (Bq)**, where 1 Bq = 1 disintegration per second, or in **Curies (Ci)**, where 1 Ci = 3.7 × 10¹⁰ dps.

> **The half-life of a radioactive isotope is the time it takes for half of the radioactive atoms in a sample to decay into a more stable form.**

The amount of radioactive substance left after each half-life:
- After 1 half-life: `N₁ = (1/2) N₀`
- After 2 half-lives: `N₂ = (1/2)² N₀`
- After 3 half-lives: `N₃ = (1/2)³ N₀`
- After *n* half-lives: `N = (1/2)ⁿ N₀`

The number of half-lives (*n*) is found by:
`n = Δt / T₁⁄₂`  ………… (20.6)   (where Δt = total time passed)

### Table 20.2: Half-life of some isotopes

| Isotope | Symbol | Half-Life | Application |
|---|---|---|---|
| Carbon-14 | ¹⁴₆C | 5,730 years | Radiocarbon dating of artifacts |
| Uranium-238 | ²³⁸₉₂U | 4.5 billion years | Dating rocks; nuclear reactors |
| Cobalt-60 | ⁶⁰₂₇Co | 5.27 days | Cancer radiotherapy |
| Iodine-131 | ¹³¹₅₃I | 8 days | Thyroid cancer treatment |
| Polonium-210 | ²¹⁰₈₄Po | 138 days | Static eliminators, heat source |

### Carbon Dating
**Carbon dating** determines the age of ancient organic materials (wood, bones, shells) up to 50,000 years old, based on the radioactive decay of **carbon-14** (half-life ≈ 5,730 years). Living organisms absorb carbon-14 while alive; when an organism dies, it stops absorbing carbon, and the carbon-14 decays at a fixed rate. By measuring the remaining carbon-14 and comparing it to the original amount, scientists estimate how long ago the organism died.

### Example 20.4
We have a 50 mg sample of lead-212. It decays with a half-life of 10.6 hours. How much is left after 53 hours?
**Solution:** `n = Δt / T₁⁄₂ = 53 / 10.6 = 5` half-lives.
`N = (1/2)⁵ × 50 mg = 1.56 mg`. So **1.56 mg** of lead-212 remains after 53 hours.
$md$, 'physics', 9, 60),

    (v_chapter_id, '20.9 Effects and Uses of Nuclear Radiation', $md$
Ionizing radiation (alpha, beta, and gamma rays) can affect living organisms because it can alter or damage atoms and molecules, including **DNA**. The impact depends on the **dose, exposure time, and type** of radiation.

### Effects of Nuclear Radiation
1. **High doses** can kill cells by damaging their DNA — this is used in **cancer treatment (radiotherapy)** to destroy cancer cells.
2. Radiation can cause **DNA mutations**, which may lead to genetic disorders or hereditary diseases if reproductive cells are affected.
3. **Long-term exposure** to low doses increases the risk of cancer (e.g., too much UV from the Sun can cause skin cancer).
4. **Severe exposure** over a short time can cause radiation sickness — nausea, vomiting, organ failure, and even death.

### Uses of Nuclear Radiation
The selection of a radioactive isotope depends on its type of radiation and half-life:
1. **Medical Uses:** Short-lived isotopes are used in radiotherapy and imaging to minimize long-term risks.
2. **Industrial Uses:** Isotopes with long half-lives are used in power generation, radiation detectors, and material testing.
3. **Food Preservation:** Gamma rays from **Cobalt-60** and **Cesium-137** kill bacteria in food, increasing shelf life.
4. **Sterilization:** **Cobalt-60** gamma radiation sterilizes medical equipment.

### Radiation Sources
- **Americium-241 (²⁴¹₉₅Am) in Smoke Detectors:** Alpha particles ionize air molecules, creating a current. When smoke enters, the current is disrupted, triggering the alarm. Its long half-life (432 years) makes it ideal.
- **Cobalt-60 and Iodine-131 in Medicine:** Cobalt-60 gamma rays destroy cancer cells in radiotherapy; Iodine-131 (half-life 8 days) is used in thyroid diagnosis and treatment.
$md$, 'physics', 10, 60);

  RAISE NOTICE 'Inserted chapter % with 10 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Atomic and Nuclear Physics' GROUP BY c.id, c.title;  -- expect 10
-- ============================================================================
