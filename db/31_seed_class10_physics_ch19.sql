-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Physics, Chapter 19 Seed
-- Electronics
-- (Book Chapter 19 — Class 10 Physics, Part 4)
-- ----------------------------------------------------------------------------
-- SOURCE: Punjab Curriculum & Textbook Board "Physics 10" (National Curriculum
-- 2022/2026), Chapter 19 "Electronics", pp. 153-165.
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Physics; Urdu NULL;
-- animation_type = 'physics'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Electronics'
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
    'Electronics',
    'Semiconductors and doping (N-type and P-type), the PN junction and depletion region, the working of a semiconductor diode in forward and reverse bias, the light-emitting diode (LED), analog versus digital electronics and the analog-to-digital converter (ADC), Boolean logic and bits/bytes, the action and truth tables of the AND, OR, NOT, NAND and NOR logic gates with their circuit symbols, and applications of logic gates in security systems such as the burglar alarm (NAND gate + LDR) and the fire alarm. (Book Chapter 19.)',
    10, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '19.1 Semiconductors', $md$
> **Semiconductors are materials whose electrical conductivity lies between that of conductors and insulators.**

Semiconductors are widely used in electronic devices because their conductivity can be **controlled**. The most common semiconductors are **silicon (Si)** and **germanium (Ge)**. Their conductivity can be increased by adding a small amount of impurity — a process known as **doping**. There are two main types of doped semiconductors: **N-type** and **P-type**.

### N-type semiconductor
A small amount of a **pentavalent** impurity such as **phosphorus** or **arsenic** is added to silicon. These elements have **five** valence electrons; four form covalent bonds with silicon, while the **fifth remains free** to move. These free electrons are the **majority charge carriers**, which increase the conductivity of the semiconductor.

### P-type semiconductor
A **trivalent** impurity such as **boron** or **gallium** is added to silicon. These atoms have only **three** valence electrons, so one bond remains **incomplete**, creating a **hole** (a missing electron). Holes act as **positive charge carriers**, moving through the crystal and helping in current conduction.

| Type | Impurity added | Valence electrons | Majority carrier |
|---|---|---|---|
| N-type | Pentavalent (P, As) | 5 | Free electrons (−) |
| P-type | Trivalent (B, Ga) | 3 | Holes (+) |
$md$, 'physics', 1, 60),

    (v_chapter_id, 'PN Junction', $md$
When an **N-type** and a **P-type** semiconductor are joined together, they form a **PN junction semiconductor diode**.

### Formation of the depletion region
At the junction, electrons from the N-side and holes from the P-side **recombine**, creating a region without free charge carriers called the **depletion region**. This region acts as a **barrier** that prevents further movement of charges.

To allow current to flow, an **external voltage** must be applied to overcome this barrier:
- For **silicon**-based diodes, the required voltage is about **0.7 V**.
- For **germanium**-based diodes, it is about **0.3 V**.

> **Tidbit:** A diode is like a one-way road for current — allowing it to flow in only one direction and blocking it in the opposite direction.
$md$, 'physics', 2, 60),

    (v_chapter_id, 'Working of a Semiconductor Diode', $md$
A **semiconductor diode** (also known as a PN junction) allows current to flow in **only one direction**. Its symbol shows current flowing from the **anode (P-side, +)** to the **cathode (N-side, −)**.

### Forward bias
The diode conducts current when the **P-side is connected to the positive terminal** and the **N-side to the negative terminal** of a battery. In forward bias, the applied voltage **reduces the potential barrier** at the junction and **narrows the depletion region**. This lets charge carriers (electrons and holes) easily cross the junction, causing current to flow.

### Reverse bias
When the **P-side is connected to the negative terminal** and the **N-side to the positive terminal**, the diode is in **reverse bias**. The depletion region **widens**, increasing the potential barrier and preventing the flow of majority charge carriers. However, a very small **leakage current** still flows due to minority carriers.

### I–V characteristic curve
The current–voltage (*I–V*) graph of a diode shows that it conducts a significant current **only in forward bias** (after the **threshold voltage** Vₜ), whereas in reverse bias it **blocks** the current almost completely. This property makes diodes important in **rectifiers, voltage regulators, and electronic switches**.
$md$, 'physics', 3, 60),

    (v_chapter_id, 'Light-Emitting Diode (LED)', $md$
A **Light-Emitting Diode (LED)** is a semiconductor device that allows electric current to flow in **one direction**, like a typical diode, and **emits light** when electrons recombine with holes. It consists of a PN-junction made from P-type and N-type materials.

### How an LED emits light
When the LED is connected in **forward bias**, the applied voltage reduces the depletion region and allows charge carriers to cross the junction. As electrons from the N-type material move across and **recombine with holes** in the P-type material, energy is released in the form of **photons**, creating **visible light**.

In **reverse bias** (positive to N-side and negative to P-side), the depletion region widens, preventing the flow of current — so **no light is emitted**. Therefore, LEDs are designed to function only under forward bias.

### Colour and uses
The **colour** of the light produced depends on the **materials** used during manufacture, which affect the **wavelength** of the emitted light. LEDs are highly efficient, durable, and energy-saving, and are used in radios, lamps, digital clocks, calculators, video displays, remote controls, and modern lighting systems.

> **Tidbit:** Unlike normal bulbs, LEDs do not waste much energy as heat. They glow instantly by simply letting current flow across a special junction.
$md$, 'physics', 4, 60),

    (v_chapter_id, '19.2 Analog and Digital Electronics', $md$
Electronic circuits, devices, or systems are mainly divided into **analog** and **digital** types.

### Analog circuits
In analog circuits, voltages and currents can vary **smoothly and continuously** within a certain range. For example, an analogue meter uses a pointer moving over a continuous scale. These circuits are used in devices like **amplifiers** and **variable resistors**, allowing a wide range of adjustments such as dimming a lamp to various brightness levels.

### Digital circuits
In digital circuits, voltages have only **two values**: **"high"** (e.g., 5 V) or **"low"** (e.g., near 0 V). These circuits are used in switching systems, like a simple ON/OFF switch for a lamp. Digital electronics are now widely used in telephones, radar systems, industrial machines, medical equipment, and household appliances.

### Analog-to-Digital Converter (ADC)
The quantities we perceive in daily life, such as **sound or light**, are **analog** and cannot be directly processed by digital circuits. To bridge this gap, an **analog-to-digital converter (ADC)** is used. It converts analog signals into digital binary form for processing by computers, by **sampling** the analog signal at regular intervals and converting each sample into a binary number.

> **Tidbit:** Analog signals are continuous like ocean waves. Digital signals are sharp like stair steps — just highs and lows (1's and 0's).
$md$, 'physics', 5, 60),

    (v_chapter_id, 'Conversion from Analog to Digital Data', $md$
Analog data, such as sound or light, is **continuous** and can take any value within a range. Digital systems use **binary data (0s and 1s)**, which is **discrete**. To convert analog data into a digital format, an **analog-to-digital converter (ADC)** is used. The process works in three steps:

1. **Sampling:** The continuous analog signal is **measured at regular intervals**.
2. **Quantization:** Each sampled value is **rounded to the nearest predefined level**.
3. **Encoding:** The quantized values are then **converted into binary numbers** (0s and 1s).

For example, a sound wave (analog) is measured at regular intervals, each value is quantized to the nearest level, and then encoded into a series of binary numbers. This makes the sound wave usable by digital devices such as computers.

Once processed, a **digital-to-analog converter (DAC)** can convert the binary data back into an analog signal for output, such as playing sound through a speaker. This process enables digital systems to handle real-world, continuous data efficiently.

`Continuous time analog signal → Sampler → Discrete time analog signal → Quantizer → Quantized signal → Encoder → Digital signal`
$md$, 'physics', 6, 60),

    (v_chapter_id, '19.3 Boolean Logic', $md$
A **binary variable** has only two possible states, like a switch that is either **ON (closed)** or **OFF (open)**. These states are represented by **1** and **0** respectively.

For example, in a circuit with a battery, lamp, and switch, the state of the switch (open or closed) is the **input**, and the state of the lamp (OFF or ON) is the **output**. When the switch is open (input = 0), no current flows and the lamp is OFF (output = 0). When the switch is closed (input = 1), the lamp turns ON and the output is 1.

### Boolean algebra
To understand how inputs affect outputs, **George Boole** developed **Boolean algebra**, the foundation of digital electronics and computing. It uses **binary values (bits)**, where each bit is either **0 or 1**.

> A **byte** is formed using **eight bits**, which represents data in computers.

Boolean algebra is used in the ADC, which converts analog data (continuous signals) into digital data (discrete binary values). It also forms the basis for designing digital systems.

Boolean algebra uses **three basic logic operations**: **AND**, **OR**, and **NOT**. These operations are implemented using **logic gates**, which are digital circuits with binary inputs and outputs. A logic gate's output can only be **high (1)** or **low (0)**, depending on the conditions at its input.

### Modelling AND and OR with switches
- **AND logic:** A lamp is connected in **series** with two switches S₁ and S₂. The lamp lights only when **both** switches are closed — modelling the AND operation (output is 1 only if both inputs are 1).
- **OR logic:** The lamp is connected with switches S₁ and S₂ placed in **parallel**. The lamp glows if **either or both** switches are closed — modelling the OR operation (output is 1 if any input is 1).
$md$, 'physics', 7, 60),

    (v_chapter_id, '19.4 Logic Gates — AND, OR and NOT', $md$
A **logic gate** is a basic component of digital circuits that performs logical operations like AND, OR, and NOT. Most logic gates have **two inputs and one output**; however, the NOT gate has only **one input and one output**. These gates enable digital devices to process binary data and make decisions.

### AND Gate
The AND gate has two inputs. The output **X** will only be **1 (high)** if **both** inputs A and B are 1. The logic equation is written as `X = A·B` (X equals A AND B).

| A | B | X = A·B |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 0 |
| 1 | 0 | 0 |
| 1 | 1 | 1 |

### OR Gate
The OR gate has two inputs. The output will be **0 (low)** only if **both** inputs are 0; otherwise X = 1. The logic equation is written as `X = A + B` (X equals A OR B).

| A | B | X = A+B |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 1 |

### NOT Gate
The NOT gate has a **single input**. It is also called an **inverter** as it inverts the input signal: if the input is 1, the output is 0, and vice versa. The logic equation is `X = Ā` (X equals NOT A).

| A | X = Ā |
|---|---|
| 0 | 1 |
| 1 | 0 |
$md$, 'physics', 8, 60),

    (v_chapter_id, 'NAND and NOR Gates', $md$
The NAND and NOR gates are combinations of basic gates with a NOT gate at the output.

### NAND Gate
A **NAND gate** is a combination of an **AND gate and a NOT gate**. Its symbol is an AND gate with a **bubble (circle)** at its output. The logic equation is written as `X = A·B` (with a bar over A·B, read as "NOT A AND B"). The output is **0** only when **both** inputs A and B are 1; otherwise the output is **1**.

| A | B | X = (A·B)′ |
|---|---|---|
| 0 | 0 | 1 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

### NOR Gate
A **NOR gate** is an **OR gate with a NOT gate** at its output. Its symbol is an OR gate with an **inversion circle (bubble)** at its output. The logic equation is written as `X = (A + B)′` (read as "NOT A OR B"). The output is **1** only when **both** inputs A and B are 0; otherwise the output is **0**.

| A | B | X = (A+B)′ |
|---|---|---|
| 0 | 0 | 1 |
| 0 | 1 | 0 |
| 1 | 0 | 0 |
| 1 | 1 | 0 |

NAND and NOR gates are called **universal gates** because they can be combined to build all the other basic logic gates (AND, OR, NOT).
$md$, 'physics', 9, 60),

    (v_chapter_id, '19.5 Applications of Logic Gates', $md$
Logic gates can be combined to perform useful real-world tasks, especially in **security systems**.

### Burglar Alarm (using a NAND gate)
A simple burglar alarm can be made using a single **NAND gate**, an **LDR (Light-Dependent Resistor)**, a **push-button switch (S)**, and an **alarm**. The LDR is connected to one input (B) of the NAND gate, while the push-button switch (S) is connected to the other input (A). The alarm is connected to the output.

- When **light falls on the LDR**, its resistance is low, making input B **high (1)**.
- If a burglar **interrupts the light** (e.g., by blocking it), the LDR's resistance becomes high, making input B **low (0)**.
- If the burglar **steps on the push-button switch**, input A becomes **low (0)**.

The NAND gate outputs low (0) **only when both inputs are high (1)**; otherwise it outputs high (1). This means the alarm sounds if the light is blocked (B = 0), the switch is pressed (A = 0), or both — triggering it in response to unauthorized entry.

### Fire Alarm System
A fire alarm system detects fire early by sensing **smoke** and **heat**. It uses a **smoke sensor (A)** and a **heat sensor (B)** connected to logic gates. The alarm must go off when **either** smoke **or** heat is detected — this behaviour matches an **OR gate**. Such systems trigger an alarm (and may activate a fire extinguisher or sprinklers) to warn people and provide time to take action.

> Logic-gate based circuits can process inputs from smoke and heat sensors, triggering the alarm when either condition is met — an affordable and efficient fire detection solution.
$md$, 'physics', 10, 60);

  RAISE NOTICE 'Inserted chapter % with 10 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Electronics' GROUP BY c.id, c.title;  -- expect 10
-- ============================================================================
