-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Physics, Chapter 18 Seed
-- Electromagnetic Induction and Electromagnetic (E.M.) Waves
-- (Book Chapter 18 — Class 10 Physics, Part 3)
-- ----------------------------------------------------------------------------
-- SOURCE: Punjab Curriculum & Textbook Board "Physics 10" (National Curriculum
-- 2022/2026), Chapter 18 "Electromagnetic Induction and E.M. Waves",
-- pp. 138-152.
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Physics; Urdu NULL;
-- animation_type = 'physics'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Electromagnetic Induction and E.M. Waves'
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
    'Electromagnetic Induction and E.M. Waves',
    'Electromagnetic induction and Faraday''s experiments, magnetic flux (φ = BA cosθ) and Faraday''s law of induction (ε = -N Δφ/Δt), the magnitude and direction of induced e.m.f. (Lenz''s law), the A.C. generator and its sinusoidal e.m.f.-time graph, the iron-cored transformer and the turns-ratio equation (Vs/Vp = Ns/Np), step-up and step-down transformers, deflection of an electron beam by electric and magnetic fields, waveforms on a cathode-ray oscilloscope, the speed of electromagnetic waves, scattering of light in the atmosphere (blue sky and red sunset), and the particle (photon) nature of light. (Book Chapter 18.)',
    9, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '18.1 Electromagnetic Induction', $md$
> **Electromagnetic induction is the process by which a changing magnetic field produces an electric current in a conductor.**

This principle was discovered by **Michael Faraday** and, at the same time, **Joseph Henry** in **1831**. It is fundamental to the operation of generators, transformers, and inductors.

### Faraday's experiment with a coil and magnet
Take a coil of conducting wire, labelled C, and connect it to a galvanometer G.
- **Magnet still near the coil:** The galvanometer needle does not move — no electricity is produced, because there is no change in the magnetic field.
- **Magnet moved towards the coil:** The galvanometer needle deflects in one direction — current is produced.
- **Magnet moved away from the coil:** The needle deflects in the **opposite** direction — the current has reversed.

### Inducing e.m.f. with a moving wire
Imagine a straight wire of length *ℓ* placed in the magnetic field of a permanent magnet and connected to a sensitive galvanometer, forming a closed loop without any battery. When the loop is **moved** so the wire cuts through the magnetic field lines, a current flows; when the motion stops, the current stops. Moving the loop the other way reverses the current.

The amount of induced current depends on **how fast** the wire is moved and the **resistance** of the loop. If the resistance is changed while moving the loop at the same speed, the product of current *I* and resistance *R* stays constant:

`I × R = constant`

This constant value is the **induced e.m.f.** The induced current can be increased by:
1. Using a **stronger** magnetic field.
2. Moving the loop **more quickly**.
3. Using a coil with **many turns** instead of a single loop.

It is the **relative motion** between the loop and the magnet that creates the induced e.m.f. — this movement changes the **magnetic flux** through the loop.
$md$, 'physics', 1, 60),

    (v_chapter_id, 'Magnetic Flux and Faraday''s Law', $md$
> **Magnetic flux is the number of magnetic field lines passing through a certain area.**

The magnetic flux *φ* is given by:
`φ = B A cosθ`  ………… (18.1)

where *B* is the magnetic field strength, *A* is the area of the coil, and *θ* is the angle between the magnetic field and the **normal** to the coil. The unit of magnetic flux is the **weber (Wb)**.

> When a magnetic field of 1 tesla passes perpendicularly through an area of one square metre, the magnetic flux is one weber: `1 Wb = 1 T m²`.

The flux is **maximum** when the angle between **B** and the area is **0°**, and **zero** when the angle is **90°**.

### Faraday's Law of Electromagnetic Induction
> **The average e.m.f. induced in a conducting coil of N loops is equal to the negative of the rate at which the magnetic flux is changing with time.**

`ε = -N (Δφ / Δt)`  ………… (18.2)

where *ε* is the induced e.m.f. (in volts), *N* is the number of turns, and *Δφ/Δt* is the rate of change of magnetic flux. The **negative sign** indicates that the induced e.m.f. opposes the change of magnetic flux that produces it.

### Example 18.1
A coil with 25 turns experiences an induced e.m.f. of 2.5 V for 0.20 s. Assuming the e.m.f. is constant, calculate the total change in magnetic flux (Δφ) through the coil.
**Solution:** From `ε = (N × Δφ) / Δt`, rearranging: `Δφ = (ε × Δt) / N`
`Δφ = (2.5 V × 0.20 s) / 25 = 0.5 / 25 = 0.02 Wb`
$md$, 'physics', 2, 60),

    (v_chapter_id, 'Magnitude and Direction of Induced e.m.f. — Lenz''s Law', $md$
**Lenz's law** is a fundamental principle in electromagnetism that describes the **direction** of the induced current resulting from a changing magnetic flux. It states:

> **The direction of induced current is always such that it opposes the cause which produces it.**

This law is a direct consequence of the **conservation of energy**. If the induced current were to reinforce the change instead of opposing it, it would lead to a perpetual increase in energy, which is impossible.

When a magnetic field near a conductor changes — due to a moving magnet, a varying current, or a changing coil orientation — an e.m.f. is induced, driving a current. The direction of this current is not arbitrary; it must generate its own magnetic field that **counteracts** the original change in flux.

- If a magnet is **pushed toward** a coil, the coil's induced current produces a magnetic field that **repels** the magnet, resisting its motion.
- If the magnet is **pulled away**, the induced current creates a field that **attracts** the magnet, again opposing the movement.

> **Do You Know?** The faster you change the magnetic field in a coil, the greater the current it produces — this is why fast-rotating generators make strong current.
$md$, 'physics', 3, 60),

    (v_chapter_id, '18.2 A.C. Generator', $md$
An **alternating current (A.C.) generator** is a device that converts **mechanical energy into electrical energy** using electromagnetic induction. The most basic type includes a **rectangular coil** placed between the poles of a permanent magnet. The coil is connected to two **slip rings**, which rotate along with the coil, while **carbon brushes** remain fixed and maintain contact with the slip rings to transfer the generated current.

### Working
As the coil rotates, it moves through the magnetic field, **cutting the magnetic lines of force**. This motion induces a voltage across the ends of the coil. The faster the coil rotates, the faster it cuts the field, resulting in a larger induced voltage.

- When the coil is **vertical**, it moves along the field lines and no flux is cut, so the induced voltage is **zero**.
- As the coil rotates and becomes **horizontal**, it cuts the field lines at the **maximum rate**, producing the **maximum voltage**.
- After a half-turn, the direction of the coil's movement through the field reverses, causing the polarity of the voltage to switch — resulting in an **alternating voltage**.

This continuous change in direction creates an **alternating current (A.C.)** that flows back and forth in the external circuit. The voltage graph is a **sine wave**, completing one full cycle in each full rotation of the coil. The number of cycles per second is the **frequency**, measured in hertz (Hz). For example, if the coil rotates 50 times per second, the frequency is **50 Hz** (the frequency of A.C. mains in Pakistan).

> **Do You Know?** In an A.C. generator, the voltage reverses direction with every half-turn of the coil — that is why it is called alternating current. Slip rings allow the current to alternate naturally.
$md$, 'physics', 4, 60),

    (v_chapter_id, 'Graph of e.m.f. for a Simple A.C. Generator', $md$
According to Faraday's law, an e.m.f. is produced in a coil when there is a change in magnetic flux through it. The amount of e.m.f. generated depends on how fast the magnetic field is being cut by the coil. The graph of e.m.f. against time during the rotation of the coil displays a **sinusoidal pattern**, which represents the alternating nature of the generated voltage.

The e.m.f. reaches its **maximum** value when the coil is **horizontal** (cutting field lines at the highest rate), and becomes **zero** when the coil is **vertical** (no flux is cut). As the coil continues to rotate, the direction of the e.m.f. reverses every half-turn, producing alternating current.

Relating the coil position to the waveform (in radians):
- At **0 and π** radians (0° and 180°), the coil is **vertical** and the e.m.f. is **zero**.
- At **π/2 and 3π/2** radians (90° and 270°), the coil is **horizontal**.
- At **π/2**, the e.m.f. is at its **positive maximum**.
- At **3π/2**, the e.m.f. reaches the **negative maximum**, due to the reversal in the direction of motion.

This repeating cycle creates the familiar A.C. waveform, alternating between positive and negative values over time.
$md$, 'physics', 5, 60),

    (v_chapter_id, '18.3 Transformer', $md$
A **transformer** is a device used to **increase or decrease the voltage** in an alternating current (A.C.) circuit. It works **without any electrical connection** between its input and output coils. It has two coils of wire: the **primary coil** with *Nₚ* turns and the **secondary coil** with *Nₛ* turns, both wound on a soft **iron core**.

### Working
When an alternating voltage *Vₚ* is applied to the primary coil, it causes an alternating current *Iₚ* to flow. This current produces a **changing magnetic field** in the iron core. The magnetic field passes through the secondary coil, where it induces an alternating voltage *Vₛ*, causing an alternating current *Iₛ* to flow in the secondary circuit. There is no direct electrical connection between the two coils — energy is transferred through the **magnetic field in the core**.

### Step-up and Step-down Transformers
- A **step-up transformer** has more turns in the secondary than the primary, so it **increases** the output voltage.
- A **step-down transformer** has fewer turns in the secondary than the primary, so it **reduces** the output voltage.

The relationship between coil turns and voltages is the **turns-ratio equation**:
`Vₛ / Vₚ = Nₛ / Nₚ`  ………… (18.3)

The voltage ratio is directly proportional to the number of turns. For example, if the primary has 5 turns and the secondary has 10 turns, the output voltage is twice the input.

> **Tidbit:** Step-up transformers increase voltage for long-distance transmission, while step-down transformers reduce it to safe levels in our homes.

### Example 18.2
Electricity is transmitted at 20,000 V with a current of 5 A through power cables of resistance 10 Ω. Calculate the power loss in the cables.
**Solution:** `P = I²R = (5)² × 10 = 25 × 10 = 250 W`. The power loss is **250 W**.
$md$, 'physics', 6, 60),

    (v_chapter_id, '18.4 Deflection of Electron Beam in Electric and Magnetic Fields', $md$
The direction of an electron beam (cathode rays) can be changed by both **electric** and **magnetic** fields.

### Deflection by an Electric Field
The cathode rays generated from an electron gun are **negatively charged electrons** moving at high speed. Each negatively charged electron in the beam is **attracted by the positive electrode** and **repelled by the negative electrode**. Thus, cathode rays are deflected **toward the positive electrode** in the presence of an electric field.

### Deflection by a Magnetic Field
A magnetic field exerts a force on moving electrically charged particles. Cathode rays are a stream of negatively charged electrons, and while passing through a magnetic field they are **deflected**. To determine the direction of the force — and thus the deflection of the electron beam — **Fleming's left-hand rule** can be used. An electron moving at right angles to a uniform magnetic field follows a **curved (circular) path**, because the magnetic force always acts perpendicular to its motion.
$md$, 'physics', 7, 60),

    (v_chapter_id, '18.5 Waveform on Oscilloscope', $md$
A **Cathode Ray Oscilloscope (CRO)** is a widely used electronic instrument designed to display, observe, and measure how electrical signals change with time. Its main component is a **cathode ray tube (CRT)**, which includes an **electron gun**, a **deflecting system**, and a **fluorescent screen**.

### How the CRO works
- The **electron gun** generates a focused beam of electrons. A heated filament heats the cathode, causing it to emit electrons, which are accelerated and focused by anodes at high positive potential. A **control grid** kept at a negative potential controls how many electrons reach the screen, adjusting the brightness of the spot.
- The **deflecting system** has two pairs of plates: the **Y-plates** control vertical movement (based on the input signal), and the **X-plates** control horizontal movement.
- The **fluorescent screen** is coated with a material that **glows** when the electron beam strikes it, leaving a visible trace of the signal's waveform.

### The time base (saw-tooth wave)
To move the spot horizontally across the screen in a regular, time-based manner, the CRO applies a **saw-tooth waveform** to the X-plates. This waveform increases steadily over time (a slow positive ramp) and then **rapidly drops** back to its starting value (steep decay), repeating continuously. This creates a **time axis** on the screen.

When a sine wave is applied to the Y-plates and a saw-tooth voltage to the X-plates, the beam traces the waveform of the signal. The display is **stable** only when the frequency of the saw-tooth (time base) is equal to or a multiple of the input signal's frequency.

CROs can show a signal's waveform, measure its **amplitude**, determine its **time period and frequency**, and compare two signals to measure their **phase difference** (for example, two waveforms 180° out of phase). The CRO is an essential tool in electronics, physics, and medical diagnostics.
$md$, 'physics', 8, 60),

    (v_chapter_id, '18.6 Scattering of Light in the Atmosphere', $md$
Why is the sky **blue** during the day and **reddish** at sunset? This is caused by the **scattering of sunlight** in the Earth's atmosphere.

Sunlight is made up of all the colours of the visible spectrum: red, orange, yellow, green, blue, indigo, and violet. As this light passes through the atmosphere, it interacts with tiny **gas molecules**. **Blue light**, having a **shorter wavelength**, scatters **more easily** than red or green light.

### Blue sky during the day
During daytime, the scattered blue light reaches us from **all directions**, making the sky appear **blue**.

> **Tidbit:** The sky is not actually blue, it is violet. But our eyes perceive scattered violet + blue as blue.

### Red sky at sunset
During sunrise or sunset, the sunlight has to pass through a **longer path** in the atmosphere. By the time the light reaches us, much of the blue light has already been **scattered out** of the path. What remains are the **longer wavelengths** like red and orange, which scatter less. These colours dominate the sky near the horizon, giving the warm, reddish hues we see in the evening.

Factors such as **dust, pollution, and water droplets** in the atmosphere can make the sunset even more dramatic by enhancing the scattering of certain colours, leading to deep reds and purples. (The speed of all electromagnetic waves in vacuum is `3.0 × 10⁸ m s⁻¹`, and approximately the same in air.)
$md$, 'physics', 9, 60),

    (v_chapter_id, '18.7 Particle Nature of Light', $md$
Light is commonly known to behave as a **wave**, but it also has a **particle-like** nature. According to modern physics, light can be viewed as a stream of **massless particles** known as **photons**. These photons carry **energy and momentum**, even though they have no rest mass. This idea helps explain how light interacts with matter in situations where wave theory falls short.

### The photoelectric effect
One important piece of evidence for the particle nature of light is the **photoelectric effect**. When light shines on a metal surface, it can transfer energy to electrons. If the energy is high enough, electrons are ejected from the surface — these are called **photoelectrons**. This effect proves that light energy comes in **packets (photons)**, not as a continuous wave.

### Radiation pressure and solar sails
Another example is **radiation pressure**: light can exert a tiny force when it hits an object. Though the force is very small, it has real-world applications. For instance, **solar sails** on some spacecraft are designed to reflect sunlight; the momentum of the photons gradually pushes the sail forward, allowing the spacecraft to move through space **without using any fuel**.

This concept demonstrates the **dual nature** of light — it behaves like both a wave and a particle, depending on how it interacts with materials. It is one of the most fascinating ideas in modern physics.
$md$, 'physics', 10, 60);

  RAISE NOTICE 'Inserted chapter % with 10 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Electromagnetic Induction and E.M. Waves' GROUP BY c.id, c.title;  -- expect 10
-- ============================================================================
