-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Chemistry, Chapter 16 Seed
-- Electrochemistry  (Book Chapter 16 — Class 10 book's 3rd chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: PECTAA / Ahsan Publishers "Chemistry 10" (National Curriculum 2023).
-- Same safety model as the other Class-10 chapter seeds: NO DROP; DELETE only
-- this chapter (matched by title) within Class-10 Chemistry; Urdu left NULL;
-- animation_type = 'chemistry'.
-- ============================================================================


-- ── 1. Surgical reset: clear ONLY this Class-10 Chemistry chapter.
DELETE FROM public.chapters
WHERE title = 'Electrochemistry'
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
    'Electrochemistry',
    'Oxidation numbers, writing ionic formulae, oxidation and reduction, redox reactions, electrolysis (brine, metal halides, molten lead chloride, dilute sulphuric acid, copper sulphate), fuel cells, corrosion, electroplating, galvanic cells, and reactivity from voltage data. (Book Chapter 16.)',
    3,
    TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '16.1 Oxidation Number of Atoms', $md$
The **oxidation number** is the apparent charge on an atom in a compound or ion. It may be positive or negative, and helps us identify oxidation, reduction, and oxidising/reducing agents.

### Rules for Assigning Oxidation Number
1. An atom in a **free element** has oxidation number **0** (e.g. Na metal, O in O₃).
2. For a **monatomic ion**, it equals the ion's charge (Ca²⁺ = +2, Al³⁺ = +3).
3. Group 1 = +1, Group 2 = +2, Group 13 = +3.
4. In binary compounds the **more electronegative** atom is negative (F is always −1; N in NH₃ is −3; S in H₂S is −2).
5. Group 17 = −1 with a less electronegative element (Cl in HCl, PCl₃).
6. Hydrogen = **+1** with non-metals, **−1** in metal hydrides (NaH).
7. Oxygen = **−2** in most compounds.
8. Sum of oxidation numbers = **0** in a neutral compound, or equal to the **charge** on a polyatomic ion.

### Worked Examples
- S in SO₄²⁻ → S + 4(−2) = −2 → **S = +6**
- Mn in KMnO₄ → (+1) + Mn + 4(−2) = 0 → **Mn = +7**
- Fe in Fe₂O₃ → 2Fe + 3(−2) = 0 → **Fe = +3**
$md$, 'chemistry', 1, 60),

    (v_chapter_id, '16.2 Writing Chemical Formulas of Ionic Compounds', $md$
We can write the formula of an ionic compound from the **oxidation numbers** (or **ionic charges**) of its constituents, combining them so the compound is electrically **neutral**.

### Using Oxidation Numbers
- **Calcium chloride** — Ca is +2, Cl is −1 → **CaCl₂**
- **Aluminium oxide** — Al is +3, O is −2 → **Al₂O₃**

### Using Ionic Charges (cross-over method)
Write the cation and anion with their charges, then cross over the numbers as subscripts.
- K⁺ and MnO₄⁻ → **KMnO₄**
- NH₄⁺ and CO₃²⁻ → **(NH₄)₂CO₃**  (a polyatomic ion taking a subscript goes in brackets)
- Al³⁺ and SO₄²⁻ → **Al₂(SO₄)₃**

### Common Polyatomic Ions
ammonium NH₄⁺, carbonate CO₃²⁻, hydroxide OH⁻, nitrate NO₃⁻, sulphate SO₄²⁻, phosphate PO₄³⁻, permanganate MnO₄⁻, dichromate Cr₂O₇²⁻, acetate CH₃COO⁻.
$md$, 'chemistry', 2, 60),

    (v_chapter_id, '16.4 Oxidation and Reduction', $md$
Oxidation and reduction are **simultaneous but opposite** processes — they always occur together. Each is described in three ways.

### (A) Oxidation
1. **Addition of oxygen** or **removal of hydrogen** (e.g. 2Mg + O₂ → 2MgO; CH₄ + 2O₂ → CO₂ + 2H₂O).
2. **Loss of electrons** (Cu → Cu²⁺ + 2e⁻).
3. **Increase** in oxidation number.

### (B) Reduction
1. **Addition of hydrogen** or **removal of oxygen** (H₂ + Cl₂ → 2HCl; CuO + H₂ → Cu + H₂O).
2. **Gain of electrons** (Fe³⁺ + e⁻ → Fe²⁺).
3. **Decrease** in oxidation number.

### Agents
- The species **oxidised** is the **reducing agent**.
- The species **reduced** is the **oxidising agent**.
$md$, 'chemistry', 3, 60),

    (v_chapter_id, '16.5 Oxidation-Reduction (Redox) Reactions', $md$
A reaction involving **simultaneous oxidation and reduction** is called an oxidation-reduction or **redox** reaction. It may transfer electrons completely (ionic bonds) or partially (covalent bonds).

### Potassium Permanganate as an Oxidising Agent
In acidic medium, KMnO₄ is a powerful oxidising agent. Its dark purple colour fades as it is reduced.

`2KMnO₄ + 3H₂SO₄ + 5H₂C₂O₄ → K₂SO₄ + 2MnSO₄ + 10CO₂ + 8H₂O`

- Mn: +7 → +2 (**reduced**, gains 5 electrons)
- C: +3 → +4 (**oxidised**, loses 1 electron)

So KMnO₄ is the **oxidising agent** and oxalic acid the **reducing agent**. With potassium iodide, KMnO₄ oxidises I⁻ to I₂ (colourless → yellow-brown), again acting as the oxidising agent.
$md$, 'chemistry', 4, 60),

    (v_chapter_id, '16.6 Electrolysis', $md$
**Electrolysis** is the decomposition of an ionic compound (molten or in aqueous solution) by passing an electric current. A **non-spontaneous** reaction is driven by electrical energy in an **electrolytic cell**.

### Electrodes
- **Anode** — the **positive** electrode; electrons enter the external circuit here; **oxidation** occurs.
- **Cathode** — the **negative** electrode; electrons leave the external circuit here; **reduction** occurs.

The battery pumps electrons to the cathode (negative), attracting positive ions which are reduced. Negative ions move to the anode and are oxidised. Electrons flow in the external circuit while ions move through the electrolyte. If oxidation/reduction at the electrodes stops, the current stops too.

> **Note:** "Anode" and "cathode" always refer to where oxidation and reduction occur — but the **charges** differ between an electrolytic cell and a battery.
$md$, 'chemistry', 5, 60),

    (v_chapter_id, '16.7 Electrolysis of Brine (Concentrated NaCl)', $md$
Electrolysis of a **concentrated** sodium chloride solution (**brine**) produces **hydrogen** at the cathode, **chlorine** at the anode, and **sodium hydroxide** solution as a by-product. The cathode is platinum; the anode must be graphite to avoid reacting with chlorine.

Ions present: Na⁺, Cl⁻ (from NaCl) and H⁺, OH⁻ (from water).

### At the Cathode (reduction)
H⁺ and water are reduced more easily than Na⁺:

`2H⁺ + 2e⁻ → H₂`   or   `2H₂O + 2e⁻ → H₂ + 2OH⁻`

The solution around the cathode becomes **alkaline** (OH⁻ ions form).

### At the Anode (oxidation)
`2Cl⁻ → Cl₂ + 2e⁻`

**Overall:** `2NaCl + 2H₂O → H₂ + Cl₂ + 2NaOH`
$md$, 'chemistry', 6, 60),

    (v_chapter_id, '16.8 Electrolysis of Metal Halides', $md$
When aqueous metal-halide solutions are electrolysed, water (a weak electrolyte) adds H⁺ and OH⁻ ions, so more than one ion competes at each electrode. Which ion is discharged depends on the **electrochemical series**.

### Dilute Solutions
- **At the cathode:** if the metal is **below** hydrogen in the series (e.g. copper, silver) the **metal** is deposited; if it is **above** hydrogen (e.g. Li, Na, Mg) **hydrogen** is released.
- **At the anode:** **oxygen** is released from dilute solutions (OH⁻ discharged preferentially).

### Concentrated Solutions
- **At the cathode:** hydrogen is discharged if the metal is above hydrogen; metal ions are discharged for less reactive metals (Cu, Ag).
- **At the anode:** the **halide** ions are discharged due to their high concentration.

`Cathode: 2M⁺ + 2e⁻ → 2M   or   2H⁺ + 2e⁻ → H₂`
`Anode:   2X⁻ → X₂ + 2e⁻   or   4OH⁻ → O₂ + 2H₂O + 4e⁻`
$md$, 'chemistry', 7, 60),

    (v_chapter_id, '16.10 Electrolysis of Molten Lead(II) Chloride', $md$
Lead(II) chloride is solid at room temperature. To act as an electrolyte it must be heated above its melting point (**501 °C**) so its ions are free to move. Two inert electrodes (graphite or platinum) are used.

- Lead(II) ions move to the **cathode** and are reduced to liquid lead.
- Chloride ions move to the **anode** and are oxidised to chlorine gas.

`Cathode (reduction): Pb²⁺ + 2e⁻ → Pb`
`Anode (oxidation):   2Cl⁻ → Cl₂ + 2e⁻`
`Overall:             PbCl₂ → Pb + Cl₂`
$md$, 'chemistry', 8, 60),

    (v_chapter_id, '16.11 Electrolysis of Dilute Sulphuric Acid', $md$
Electrolysis of a **dilute** solution of sulphuric acid using inert electrodes (Pt or graphite) effectively decomposes **water** into hydrogen and oxygen.

In solution H₂SO₄ gives H⁺ and SO₄²⁻; water gives H⁺ and OH⁻.

- **At the cathode:** hydrogen ions gain electrons → hydrogen gas.
- **At the anode:** OH⁻ is discharged (SO₄²⁻ is hard to oxidise) → oxygen gas.

As electrolysis proceeds, water is used up, so the acid becomes **more concentrated**.

`Cathode (reduction): 2H⁺ + 2e⁻ → H₂`
`Anode (oxidation):   4OH⁻ → O₂ + 2H₂O + 4e⁻`
$md$, 'chemistry', 9, 60),

    (v_chapter_id, '16.12 Electrolysis of Copper Sulphate', $md$
### With Inert Electrodes
Copper(II) sulphate solution decomposes; **copper** is deposited at the cathode and **oxygen** is produced at the anode. As copper ions are removed, the **blue colour fades**.

`Cathode: Cu²⁺ + 2e⁻ → Cu`
`Anode:   4OH⁻ → O₂ + 2H₂O + 4e⁻`

### With Copper Electrodes
If copper electrodes are used, copper atoms from the **anode** dissolve into the solution as Cu²⁺ (anode mass decreases) while copper deposits on the cathode. The blue colour stays roughly constant.

`Cathode: Cu²⁺ + 2e⁻ → Cu`
`Anode:   Cu → Cu²⁺ + 2e⁻`
$md$, 'chemistry', 10, 60),

    (v_chapter_id, '16.13 Fuel Cells', $md$
A **fuel cell** converts chemical energy directly into electrical energy using gaseous fuels — typically **hydrogen and oxygen** — producing electricity and **water** as the only chemical product. The electrolyte is aqueous potassium hydroxide; the electrodes are porous carbon impregnated with platinum (a catalyst).

`At anode:   2H₂ + 4OH⁻ → 4H₂O + 4e⁻`
`At cathode: O₂ + 2H₂O + 4e⁻ → 4OH⁻`
`Overall:    2H₂ + O₂ → 2H₂O`

### Advantages
- Zero CO₂ emission — water is the only product.
- More efficient than fossil fuels (convert ~75 % of bond energy).
- Less noise pollution; hydrogen can come from renewable sources.

### Disadvantages
- Expensive (hydrogen production by electrolysis is costly).
- Hydrogen is highly flammable and needs special storage.
- Less durable than petrol/diesel engines.
$md$, 'chemistry', 11, 60),

    (v_chapter_id, '16.14 Corrosion and Its Prevention', $md$
**Corrosion** is the gradual chemical decay of a metal when it reacts with its environment, coating the surface with oxides, sulphides, or carbonates. The common example is the **rusting of iron** (iron + oxygen + water → hydrated iron(III) oxide). Rust is porous, so corrosion continues until all the metal is consumed.

`2Fe → 2Fe²⁺ + 4e⁻`
`O₂ + 2H₂O + 4e⁻ → 4OH⁻`
`4Fe(OH)₂ + O₂ + 2H₂O → 4Fe(OH)₃ (rust)`

### Prevention
- **Barrier coating** — painting, greasing, or **galvanizing** (dipping iron in molten zinc), tin-plating.
- **Sacrificial protection** — attaching a more reactive metal (zinc or magnesium) which corrodes instead of the iron; used on ship hulls and buried pipelines.
$md$, 'chemistry', 12, 60),

    (v_chapter_id, '16.15 Electroplating', $md$
**Electroplating** deposits one metal onto another electrolytically. Its three main objectives are:

1. **Decoration** — coating cheap metals with gold or silver.
2. **Protection** — protecting metals from rusting and acids.
3. **Repair** — welding/building up worn machinery parts.

### Procedure
The article to be plated is made the **cathode**; the metal to be deposited is the **anode**; the electrolyte is a **salt of the depositing metal**. A good electrolyte should be very soluble, a good conductor, not easily oxidised/reduced, and inexpensive. Good deposits need high current density, low temperature, and a high metal concentration.

*Example — copper plating:* anode = copper, electrolyte = CuSO₄ + a little H₂SO₄.
`Anode: Cu → Cu²⁺ + 2e⁻`   `Cathode: Cu²⁺ + 2e⁻ → Cu`
$md$, 'chemistry', 13, 60),

    (v_chapter_id, '16.16 Galvanic Cells (Daniel Cell)', $md$
A **galvanic (voltaic) cell** uses spontaneous **redox** reactions to **produce** electricity — the reverse of electrolysis. The **Daniel cell** is the classic example.

A zinc plate sits in zinc sulphate solution; a copper plate sits in copper sulphate solution. The two solutions are separated by a **porous partition** that lets ions pass but keeps the solutions apart. A wire with a galvanometer connects the electrodes.

- **At the anode (zinc, oxidation):** `Zn → Zn²⁺ + 2e⁻`  (Std. oxidation potential +0.76)
- **At the cathode (copper, reduction):** `Cu²⁺ + 2e⁻ → Cu`  (Std. reduction potential +0.34)
- **Overall:** `Zn + Cu²⁺ → Zn²⁺ + Cu`  — cell voltage **E° = 1.10 V**

Electrons flow through the external wire; ions flow through the porous partition. Each compartment is a **half cell**, and no reaction occurs in an isolated half cell.
$md$, 'chemistry', 14, 60),

    (v_chapter_id, '16.17 Order of Reactivity from Voltage Data', $md$
The reactivity of metals can be compared using the **voltage** produced by galvanic cells. A more reactive metal loses electrons (is oxidised) more readily, producing a higher cell voltage.

For example, a magnesium–copper cell gives a **higher** voltage than an iron–copper cell, showing that **magnesium is more reactive than iron**.

By measuring the voltages of different metal pairs, we can build the **electrochemical series** — metals placed **higher** in the series are more reactive and lose electrons more easily than those placed lower.

In the electrochemical series, the strongest reducing agents (most reactive metals, e.g. Li, K, Ca, Na) sit at the top, and the strongest oxidising agents (e.g. F₂) sit at the bottom.
$md$, 'chemistry', 15, 60);

  RAISE NOTICE 'Inserted chapter % with 15 topics.', v_chapter_id;
END $$;


-- VERIFY:
--   SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Electrochemistry' GROUP BY c.id, c.title;  -- expect 15
-- ============================================================================
