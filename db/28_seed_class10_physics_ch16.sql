-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Physics, Chapter 16 Seed
-- Electricity  (Book Chapter 16 — Class 10 Physics, Part 3)
-- ----------------------------------------------------------------------------
-- SOURCE: Punjab Curriculum & Textbook Board "Physics 10" (National Curriculum
-- 2022/2026), Chapter 16 "Electricity", pp. 104-125.
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Physics; Urdu NULL;
-- animation_type = 'physics'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Electricity'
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
    'Electricity',
    'Electric current and its measurement (I = Q/t, ampere, conventional vs electronic current, D.C. and A.C., ammeters), electromotive force and potential difference (E = W/Q, voltmeters), e.m.f. of sources in series and parallel, Ohm''s law, series and parallel combinations of resistances, electrical resistivity and the effect of temperature, potential divider circuits, resistor colour codes, NTC thermistors and light-dependent resistors, common uses of electricity, electric power and Joule''s law, the kilowatt-hour, and household circuits with safety measures. (Book Chapter 16.)',
    7, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '16.1 Electric Current', $md$
**Electricity** is the branch of physics that deals with the **flow of charges**. The movement of charges results in an electric current, which plays an important role in our daily lives — it illuminates our homes, fuels our industries, and connects us across vast distances.

In an atom, the electrons and the positively charged nucleus are held together by a strong force. However, in metals some electrons are **not tightly bound** and can move freely. These electrons move randomly within a metallic conductor. When an **external electric field** is applied, they move in a specific direction, and this flow of charges is called an **electric current**.

> **Amount of charge passing through any cross-section of a conductor per unit time is called electric current.**

If a charge *Q* flows in time *t*, then the current *I* is:

`I = Q / t`  ………… (16.1)

The SI unit of electric current is the **ampere (A)**. One ampere is the flow of one coulomb of charge per second:
`1 A = 1 C s⁻¹`

### Conventional current and electronic current
- Before electrons were discovered, current was thought to be a flow of **positive charges** from the **positive terminal to the negative terminal**. This is called **conventional current** and is still the standard in circuit analysis.
- After the discovery of the electron, current was described as the movement of electrons (from negative to positive), called **electronic current**.
- The movement of electrons in one direction corresponds to the movement of positive charges in the opposite direction.
$md$, 'physics', 1, 60),

    (v_chapter_id, 'Types of Electric Current — D.C. and A.C.', $md$
There are two types of electric current:

### Direct Current (D.C.)
**Direct current** is an electrical current where the electric charge flows in **one direction only**. In a D.C. circuit, the voltage remains constant over time and the strength of the current does not change. The current provided by a **battery** is an example of direct current.

### Alternating Current (A.C.)
**Alternating current** is a type of current that **periodically reverses its direction**. Most power stations in our country produce alternating current. A.C. changes direction every **1/50 second**, so its frequency is **50 hertz (Hz)**. One advantage of A.C. over D.C. is that it can be transmitted over **long distances with low power loss**.

> **Tidbit:** In any circuit, electric current prefers the path of least resistance, just like water flowing downhill.
$md$, 'physics', 2, 60),

    (v_chapter_id, 'Ammeter', $md$
An **ammeter** is a device used to measure the current flowing through a circuit. It must be connected **in series** with the component whose current is to be measured. There are two main types: **analog** and **digital** ammeters. Both are available in different current ranges to measure small and large currents.

### Analog Ammeter
An analog ammeter uses a **needle and scale** to indicate the current. The current flowing through the circuit generates a magnetic field that moves the needle on the scale. The scale usually has multiple ranges (e.g., 0–10 mA, 0–100 mA), and the correct range must be selected to avoid damage and ensure accurate readings.
- **Use:** Ideal for visual indication of current flow in basic experiments; often used in educational settings due to its simplicity.

### Digital Ammeter
A digital ammeter provides a **numerical reading** on a digital display. It offers more precision than an analog ammeter, and some models automatically adjust their range. Digital ammeters are widely used in scientific, industrial, and electrical applications where precise measurements are critical.

### Range Selection
Selecting the correct range is important to ensure the ammeter is not damaged and to provide an accurate measurement.
- **Low-range** ammeters (e.g., 0–1 A) measure small currents, typically in laboratory experiments.
- **High-range** ammeters (e.g., 0–10 A) measure larger currents, such as those in power systems or industrial circuits.
$md$, 'physics', 3, 60),

    (v_chapter_id, '16.2 Electromotive Force (e.m.f.)', $md$
**Electromotive force (e.m.f.)** and **potential difference (p.d.)** are two important concepts, both measured in **volts (V)**. One volt is defined as one joule of energy per coulomb of charge:
`1 V = 1 J C⁻¹`

This means that if 1 joule of energy is used to move 1 coulomb of charge, the voltage is 1 volt.

A source of electromotive force converts **non-electrical energy** — like chemical, thermal, or mechanical energy — **into electrical energy**. Examples of such sources include **batteries** (chemical energy), **thermocouples** (thermal energy), and **generators** (mechanical energy).

When a conductor is connected to a battery, current flows due to the potential difference between the battery's terminals. The battery provides energy to move positive charges from the positive terminal through the conductor to the negative terminal. Once the charge reaches the negative terminal (lower potential), the battery does work to push it back to the positive terminal (higher potential). This cycle keeps the current flowing continuously.

> **Electromotive force is the electric potential energy supplied by a battery to a unit positive charge when it flows through the closed circuit.**

Mathematically:

`e.m.f = Energy / Charge`  ………… (16.2)
`E = W / Q`  ………… (16.3)

where *E* is the e.m.f., *W* is the energy converted from non-electrical forms to electrical form, and *Q* is the charge. The e.m.f. of a battery can be measured directly by connecting its terminals to a **voltmeter**.
$md$, 'physics', 4, 60),

    (v_chapter_id, 'Potential Difference and the Voltmeter', $md$
A battery converts chemical energy into electrical energy. Inside the battery, a chemical reaction causes a buildup of electrons at the negative terminal and a shortage at the positive terminal. This imbalance creates a **potential difference** between the terminals, which allows electrons to flow through a connected circuit, generating an electric current.

> **Electric potential (V) is the amount of electric potential energy (W) per unit charge (Q) at a specific point in an electric field.**

`V = W / Q`  ………… (16.4)

The **potential difference** is the difference in the values of electric potential between two points in an electric field. Its unit is the **volt (V)**, where `1 V = 1 J C⁻¹`. Potential difference is also called **voltage** — the energy used by a component in a circuit. Both potential difference and e.m.f. are measured in volts.

### Voltmeter
Voltage is measured using a device called a **voltmeter**, which can be **analog** or **digital**. Both types come in different ranges.
- **Analog** voltmeters use a needle and scale, useful for observing changes or trends over time.
- **Digital** voltmeters show the voltage as a numerical value, offering greater precision and ease of reading.

Choosing the right range is important: using a low-range voltmeter for a high voltage could damage the device, while using a high-range voltmeter for a small voltage might not provide accurate readings.

### Example 16.1
A battery does 120 J of work to move a charge of 20 C through a circuit. What is the potential difference across the circuit?
**Solution:** `V = W / Q = 120 J / 20 C = 6 V`.
$md$, 'physics', 5, 60),

    (v_chapter_id, 'E.M.F. of Sources in Series and Parallel', $md$
### Total E.M.F. of Series-Connected Sources
When multiple voltage sources (e.g., batteries) are connected in **series**, their total electromotive force is simply the **sum** of their individual e.m.f. This is because the voltage sources add energy to the charges one after the other.

`E_total = E₁ + E₂ + … + Eₙ`

where *E_total* is the total e.m.f. and *E₁, E₂, …, Eₙ* are the e.m.f.s of the individual sources.

**Example:** If four batteries, each with an e.m.f. of 1.5 V, are connected in series, the total e.m.f. would be **6 V**.

### E.M.F. of Identical Sources Connected in Parallel
When multiple **identical** sources (such as batteries with the same voltage) are connected in **parallel**, the total e.m.f. across all of them remains **equal to the e.m.f. of a single source**. This is because each battery is connected directly across the same two points, so the voltage does not change. However, the total **current** supplied increases due to the additional paths available for current to flow.

`E_total = E₁ = E₂ = … = Eₙ`

**Example:** If four 1.5 V batteries are connected in parallel, the total e.m.f. across the combination will still be **1.5 V**, just as it is for a single battery.

> **For Your Information:** In a series combination, the total e.m.f. increases, making it easier to push electric charges through the circuit. In a parallel combination the total current depends on the overall resistance in the circuit.
$md$, 'physics', 6, 60),

    (v_chapter_id, '16.3 Ohm''s Law', $md$
In **1826**, George Simon Ohm investigated the relationship between the electric potential difference across a conductor and the current flowing through it. The current in a conductor was increased by increasing the potential difference across its ends.

> **Ohm's law:** The current flowing through a conductor is **directly proportional** to the potential difference *V* across its two ends, provided the physical state (dimension, temperature, etc.) of the conductor remains the same.

Mathematically:
`I ∝ V`
`I = (1/R) V`
`V = IR`  ………… (16.5)

where *R* is the constant of proportionality called the **resistance** of the conductor. The SI unit of resistance is the **ohm (Ω)**, and `1 Ω = 1 V A⁻¹`.

A graph of current *I* against voltage *V* for an ohmic conductor is a **straight line** through the origin, showing that *R* is constant.
$md$, 'physics', 7, 60),

    (v_chapter_id, '16.4 Combination of Resistances — Series', $md$
A number of resistors can be connected in a circuit to increase or decrease the net resistance. The resistors are connected either in **series** or in **parallel**, and the equivalent resistance depends on the type of combination.

### Series Combination of Resistors
When resistors are connected such that there is **only one path** for the current to flow, it is called a **series combination**. Consider three resistors *R₁, R₂* and *R₃* connected in series to a battery of *V* volts, drawing current *I*. Let *Rₑ* be the single resistor representing the total (equivalent) resistance.

The total voltage in the circuit is the sum of the voltages across the three resistors:
`V = V₁ + V₂ + V₃`

Applying Ohm's law: `V₁ = IR₁, V₂ = IR₂, V₃ = IR₃`

`IRₑ = IR₁ + IR₂ + IR₃`
`IRₑ = I(R₁ + R₂ + R₃)`
`Rₑ = R₁ + R₂ + R₃`  ………… (16.6)

> Thus, the equivalent resistance of a series combination is equal to the **sum** of the individual resistances. The same current flows through every resistor in series.
$md$, 'physics', 8, 60),

    (v_chapter_id, 'Parallel Combination of Resistors', $md$
When there are **multiple paths** for current flow in a circuit, the combination is called a **parallel combination**. The electric potential across each resistance is the **same** and equal to the applied potential. Consider three resistors *R₁, R₂* and *R₃* connected in parallel to a battery of *V* volts, drawing current *I*. The total current is the sum of the currents through each resistor:

`I = I₁ + I₂ + I₃`

Applying Ohm's law: `I₁ = V/R₁, I₂ = V/R₂, I₃ = V/R₃`

`V/Rₑ = V/R₁ + V/R₂ + V/R₃`
`1/Rₑ = 1/R₁ + 1/R₂ + 1/R₃`  ………… (16.7)

> Thus, the reciprocal of the equivalent resistance is equal to the **sum of the reciprocals** of the individual resistances.

> **Tidbit:** Birds are safe because both their feet touch the same potential wire. There is no voltage difference, so no current flows through their bodies.

### Example 16.2
Two resistors of 8 Ω and 24 Ω are connected in parallel across a 30 V power supply. Calculate the total resistance and the current drawn.
**Solution:**
`1/Rₑ = (1/8) + (1/24) = (3/24) + (1/24) = 4/24`
`Rₑ = 24/4 = 6 Ω`
`I = V / Rₑ = 30 V / 6 Ω = 5 A`
$md$, 'physics', 9, 60),

    (v_chapter_id, '16.5 Electrical Resistivity', $md$
> **The opposition to the flow of electric current is called resistance.**

This resistance is **directly proportional** to the length of the conductor and **inversely proportional** to its cross-sectional area. If *A* is the area and *R* is the resistance of a conductor:

`R ∝ L`  and  `R ∝ 1/A`
`R = ρ (L / A)`  ………… (16.8)

Here, **ρ (rho)** is a constant called the **electrical resistivity** of a material, which quantifies how strongly a material resists electric current. Materials with high resistivity are poor conductors, while those with low resistivity are good conductors. The SI unit of resistivity is the **ohm-metre (Ω m)**.

> **Resistance of a cubic metre of a material is called resistivity.**

### Table 16.1 — Electrical resistivity of different materials
| Material | Electrical resistivity (10⁻⁸ Ω m) |
|---|---|
| Silver | 1.7 |
| Copper | 1.69 |
| Aluminium | 2.75 |
| Tungsten | 5.25 |
| Platinum | 10.6 |
| Iron | 9.8 |
| Nichrome | 100 |
| Graphite | 3500 |

### Example 16.3
An aluminium wire has a length of 15 m, a cross-sectional area of `3 × 10⁻⁶ m²`, and a resistivity of `2.82 × 10⁻⁸ Ω m`. Calculate its resistance.
**Solution:**
`R = ρ (L / A) = (2.82 × 10⁻⁸ Ω m) × (15 m / 3 × 10⁻⁶ m²)`
`R = (2.82 × 10⁻⁸) × (5 × 10⁶) = 0.141 Ω`
$md$, 'physics', 10, 60),

    (v_chapter_id, 'Effect of Temperature on Resistance', $md$
The resistance and resistivity of a conductor can **change with temperature**.

### In conductors (metals)
In most metals, the electrical resistance **increases with temperature**. For example, in a filament lamp, as the temperature of the filament increases, its resistance also increases. The metal has free electrons that carry the current; raising the temperature increases the **vibration of its atoms**, making it harder for the electrons to move. As a result, the flow of current becomes more difficult and the resistance goes up. So a hot filament has more resistance than a cold one.

### In semiconductors and insulators
In semiconductors and insulators, resistance may **decrease with temperature** due to an increase in the mobility of free charge carriers. For example, a **thermistor**, made of a semiconductor material, is a resistor whose resistance decreases as its temperature increases. At low temperatures the semiconductor has fewer free charge carriers (high resistance); as the temperature rises, more charge carriers are released, increasing conductivity and reducing resistance. Because resistance changes, the resistivity also changes accordingly.
$md$, 'physics', 11, 60),

    (v_chapter_id, '16.6 Potential Divider Circuit', $md$
A **potential (voltage) divider** is a circuit that divides a voltage into smaller parts using resistors. It consists of two or more resistors connected **in series** across a voltage source. The voltage across each resistor is proportional to its resistance relative to the total resistance of the circuit.

Consider two resistors *R₁* and *R₂* connected in series. The ratio of voltages equals the ratio of resistances:

`R₁ / R₂ = V₁ / V₂`  ………… (16.9)

where *V₁* is the voltage across *R₁* and *V₂* is the voltage across *R₂*. The total voltage is the sum:
`V_total = V₁ + V₂`  ………… (16.10)

The voltage across each resistor can also be calculated using:
`V₁ = V_total × R₁ / (R₁ + R₂)`  ………… (16.11)
`V₂ = V_total × R₂ / (R₁ + R₂)`  ………… (16.12)

Potential dividers are useful for providing a chosen fraction of the supply voltage, and combined with NTC thermistors or LDRs they form the basis of temperature- and light-sensing input circuits.
$md$, 'physics', 12, 60),

    (v_chapter_id, '16.7 Resistor Colour Codes', $md$
The **resistor colour code** is a system of coloured bands printed on resistors to indicate their resistance value and tolerance. **Tolerance** means how much a resistor's real value can differ from the value written on it. This way, a resistor's value can be identified without using a multimeter.

Each colour represents a specific **digit** and **multiplier**. In a four-band resistor, the first and second bands indicate the 1ˢᵗ and 2ⁿᵈ digits, while the 3ʳᵈ and 4ᵗʰ bands show the multiplier and tolerance.

**Example:** A resistor has four bands — Red, Violet, Yellow and Gold. The first two digits show **27**, the Yellow band is a multiplier (**10⁴**), and Gold shows a tolerance of **±5%**. The final value is `270,000 Ω` or `270 kΩ`.

### Table 16.2 — Standard resistor colour codes
| Colour | Number | Multiplier | Tolerance |
|---|---|---|---|
| Black | 0 | 10⁰ | — |
| Brown | 1 | 10¹ | — |
| Red | 2 | 10² | — |
| Orange | 3 | 10³ | — |
| Yellow | 4 | 10⁴ | — |
| Green | 5 | 10⁵ | — |
| Blue | 6 | 10⁶ | — |
| Violet | 7 | 10⁷ | — |
| Grey | 8 | 10⁸ | — |
| White | 9 | 10⁹ | — |
| Gold | — | 10⁻² | ±5% |
| Silver | — | 10⁻¹ | ±10% |
| Colourless | — | — | ±20% |
$md$, 'physics', 13, 60),

    (v_chapter_id, 'NTC Thermistors and Light-Dependent Resistors (LDRs)', $md$
### Negative Temperature Coefficient (NTC) Thermistors
An **NTC thermistor** is a type of resistor whose resistance **decreases as the temperature increases**. This behaviour is due to its negative temperature coefficient — the material conducts electricity better as the temperature rises. The increase in temperature gives more energy to the charge carriers (electrons), allowing them to move more freely and reducing the resistance.

**Action and use:** Because its resistance changes with temperature, the NTC thermistor is useful as an **input sensor** wherever changes in temperature need to be detected.
- Temperature sensors in electronic devices (thermometers, temperature monitoring and compensation circuits).
- Over-current protection in power supplies, where the thermistor can limit current based on temperature changes.

### Light-Dependent Resistors (LDRs)
An **LDR** is a type of resistor whose resistance **decreases as the intensity of light increases**. The more light that falls on the LDR, the more current flows through it, as its resistance decreases. This occurs because the photoconductive material inside the LDR absorbs light energy, which excites electrons, allowing them to move more freely.

**Action and use:** As light intensity increases, the resistance of the LDR decreases, allowing more current to pass. LDRs are used as **input sensors** in light-sensing circuits.
- Street lighting that automatically turns ON when it gets dark.
- Brightness sensors in cameras that adjust exposure based on ambient light levels.
$md$, 'physics', 14, 60),

    (v_chapter_id, '16.8 Common Use of Electricity', $md$
Electricity is one of the most versatile forms of energy used in our daily lives.

- **Heating:** It powers devices like electric heaters, stoves, and water heaters to keep us warm and cook our food.
- **Lighting:** From the bulbs in our homes to streetlights and flashlights, electricity makes it possible to see and work even after dark.
- **Battery charging:** Electricity powers the chargers for our phones, laptops, electric vehicles, and other portable devices.
- **Powering motors:** Motors are found in appliances like washing machines, refrigerators, and industrial machinery, as well as in electric cars and trains.
- **Electronic systems:** Electricity is the backbone of electronic systems, running computers, televisions, smartphones, and other gadgets that keep us connected and entertained.

In short, electricity is everywhere, making our lives easier, safer, and more efficient.
$md$, 'physics', 15, 60),

    (v_chapter_id, '16.9 Electric Power, Joule''s Law and the Kilowatt-hour', $md$
> **Electric power is the rate at which electrical energy is transferred or consumed in a circuit.**

It measures how quickly work is done or energy is used. The SI unit of power is the **watt (W)**:
`P = W / t`  and  `1 W = 1 J s⁻¹`

Electric power is commonly written as the product of current *I* and voltage *V*:
`P = IV`  ………… (16.13)

Since `V = IR`:
`P = I²R`  and  `P = V² / R`  ………… (16.14)

### Joule's Law
> **The heat energy produced in a resistance is equal to the product of the square of the current, the resistance and the time.**

`H = I²Rt`  or  `H = P × t`  ………… (16.15)

For example, a 100 W electric bulb produces heat at a rate of 100 joules per second. If it runs for 10 seconds:
`H = P × t = 100 W × 10 s = 1,000 J`

### Kilowatt-hour (kWh)
> **The amount of energy delivered by a power of one kilowatt in one hour is called a kilowatt-hour.**

`1 kWh = 1,000 W × 1 hour = 1,000 W × 3600 s = 3.6 × 10⁶ J = 3.6 MJ`  ………… (16.16)

The energy in kilowatt-hours is:
`Electrical energy (kWh) = (Power in watts × time of use in hours) / 1,000`

The electric meter in our houses measures consumption in kWh. The cost of electricity is:
`Cost = Number of units consumed × Cost of one unit`

### Example 16.4
Calculate the one-month cost of using a 100 W ceiling fan for 10 hours daily. Price of one unit is Rs. 25.
**Solution:**
`Units = Power × Time × Days = 0.1 kW × 10 h × 30 = 30 units`
`Total cost = 30 × Rs. 25 = Rs. 750`
$md$, 'physics', 16, 60),

    (v_chapter_id, '16.10 Household Circuits and Safety Measures', $md$
Household circuits safely distribute electricity through different pathways in a home. Safety measures protect against electrical hazards.

### Household Circuits
In a **parallel** circuit, every appliance (refrigerator, bulbs, TV) gets its own direct connection to the power supply, so each appliance works **independently**. We can turn OFF the kitchen lights without shutting down the TV in the living room. Parallel circuits are safer and more reliable — if one appliance breaks or a fuse blows, the rest of the home's power stays ON.

### Hazards of Electricity
Common electric hazards occur due to:
1. **Malpractice** (incorrect use) or lack of maintenance — can lead to shocks, fires, or even fatalities.
2. **Damaged insulation** — worn or cut covering exposes live wires, causing shocks or short circuits.
3. **Overheating cables** — wires carrying more current than they are designed for heat up and can start a fire.
4. **Overloading** — plugging too many devices into a single socket can draw excess current and cause fires.

### Safety Devices
- **Fuses** contain a thin wire that **melts** when high current flows, breaking the circuit and stopping the flow of electricity.
- **Trip switches (circuit breakers)** automatically cut OFF power when they detect a fault such as an overload or short circuit.
- Both devices are connected to the **live wire**, ensuring the entire circuit is switched OFF safely.

### The Three Mains Wires and Earthing
A typical mains circuit consists of three wires:
- **Live (line) wire** — carries the current from the power supply.
- **Neutral wire** — completes the circuit.
- **Earth wire** — provides a safety path for fault currents.

If a fault occurs, such as a live wire touching a metal casing, the **earth wire** provides a low-resistance path for the current to flow safely into the ground, triggering the fuse or trip switch. This is why the outer casing of an appliance must be either **non-conducting (double-insulated)** or **earthed**. Double-insulated appliances (like many power tools) have plastic casings that cannot conduct electricity, while appliances with metal casings (like washing machines) are connected to the earth wire for safety.
$md$, 'physics', 17, 60);

  RAISE NOTICE 'Inserted chapter % with 17 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Electricity' GROUP BY c.id, c.title;  -- expect 17
-- ============================================================================
