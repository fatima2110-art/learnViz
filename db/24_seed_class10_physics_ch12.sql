-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Physics, Chapter 12 Seed
-- Waves  (Book Chapter 12 — Class 10 Physics book's 3rd chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: Punjab Textbook Board "Physics 10" English Medium (National
-- Curriculum 2026), Chapter 12 "Waves".
-- Safety model identical to the Class-10 Chemistry chapter seeds: NO DROP;
-- DELETE only this chapter (matched by title) within Class-10 Physics; Urdu
-- NULL; animation_type = 'physics'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Waves'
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
    'Waves',
    'How waves transfer energy without transferring matter; mechanical vs electromagnetic waves; transverse and longitudinal waves; wave terms (crest, trough, compression, rarefaction, amplitude, wavelength, frequency, time period, wave front); the wave equation v = f λ; reflection, refraction, and diffraction; and seismic (P-waves) and tsunami waves. (Book Chapter 12.)',
    3, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '12.1 Waves and the Nature of Waves', $md$
The concept of waves demonstrates the transfer of **energy from one place to another without the transfer of matter**. Waves are all around us, from small ripples on a quiet lake to the loud sound of thunder.

As waves travel through a medium, they cause the particles within it to **vibrate**. These vibrations allow energy to be transferred from one particle to the next. However, the particles themselves do **not** move along with the wave — they simply oscillate around their original positions.

For example, when a twig is dropped into still water, ripples spread across the surface and carry energy outward, yet the water and the twig remain mostly in place. A similar effect occurs with sound: when a guitar string is plucked, it creates vibrations that travel through the air as sound waves, but the air particles do not move toward our ears — they vibrate in place to pass the energy forward.

**Waves can transfer energy from one place to another without transferring matter.**

The same principle is shown by a stretched spring: when one end is pushed and released, longitudinal waves move through the spring, forming regions of **compression** (coils close together) and **rarefaction** (coils spread out). These travel along the spring, showing how energy is transmitted without the whole spring moving forward.
$md$, 'physics', 1, 60),

    (v_chapter_id, '12.2 Types of Waves: Mechanical and Electromagnetic', $md$
There are two main types of waves.

### 1. Mechanical waves
Mechanical waves require a **material medium** such as air, water, or a solid to travel. They cannot pass through a vacuum because they rely on the vibration of particles in the medium to transfer energy. The particles of the medium vibrate and pass the energy along, even though the particles themselves do not move with the wave. A simple way to observe this is moving one end of a rope up and down — the wave travels along the rope, but each part of the rope only moves vertically while the wave itself moves forward.

**Examples:** sound waves, water waves, vibrations on a rope or spring, and seismic waves produced by earthquakes.

### 2. Electromagnetic waves
Electromagnetic waves are different from mechanical waves because they do **not** require a material medium to travel. They can move through empty space (vacuum), which is why sunlight and other radiation from the Sun can reach the Earth through space.

**Examples:** radiowaves, microwaves, infrared rays, visible light, ultraviolet rays, X-rays, and gamma rays. These waves differ in wavelength and frequency, but they all travel at the same speed in vacuum — approximately **3,00,000 km per second (3 × 10⁸ m s⁻¹)**, known as the **speed of light**. The full range of these waves is called the **electromagnetic spectrum**.

> *Tidbit:* "Infra" means below; infrared waves have a lower frequency than red waves. Warm objects radiate light in the infrared region of the spectrum.
$md$, 'physics', 2, 60),

    (v_chapter_id, 'Transverse and Longitudinal Waves', $md$
Mechanical waves are divided into two types based on how the particles of the medium vibrate relative to the direction the wave travels.

### Transverse waves
In transverse waves, the particles of the medium vibrate **at right angles (perpendicular)** to the direction in which the wave is travelling. This perpendicular vibration transfers energy without significant forward movement of the particles. Holding one end of a rope and moving it up and down creates a transverse wave: the wave travels horizontally while the rope segments move vertically, forming the highest points called **crests** and the lowest points called **troughs**.

An excellent example is a **water wave** — as the wave moves forward across the surface, the water molecules move up and down rather than along with the wave. Another important example is **electromagnetic radiation** (such as light, radiowaves, and X-rays), where the electric and magnetic fields oscillate perpendicular to the direction of energy propagation.

### Longitudinal waves
In longitudinal waves, the particles of the medium vibrate **parallel** to the direction in which the wave is travelling. Instead of moving up and down, the particles move back and forth along the same path as the energy flow. This creates regions where particles are close together, known as **compressions**, and regions where particles are spread apart, known as **rarefactions**.

A common and important example is a **sound wave**. When sound is produced — such as when someone claps — the air molecules near the hands are first pushed together, forming a compression. Immediately after, they spread apart into a rarefaction as the wave moves forward. This sequence of compressions and rarefactions lets sound travel to our ears without the air itself moving permanently from the source to the listener.
$md$, 'physics', 3, 60),

    (v_chapter_id, '12.3 Terms and Parameters of Waves', $md$
Key terms used to describe waves:

- **Crest:** The region of a transverse wave **above** the mean position — the upper part of a wave.
- **Trough:** The region of a transverse wave **below** the mean position — the lower part of a wave.
- **Compression:** A region in a **longitudinal** wave where the particles of the medium are close together, resulting in **high pressure**.
- **Rarefaction:** A region in a **longitudinal** wave where the particles are spread apart, resulting in **low pressure**.
- **Amplitude:** The maximum displacement of a point on the wave from its undisturbed (rest) position. It indicates the **energy** carried by the wave.
- **Wavelength (λ):** The distance between two corresponding points on adjacent waves (e.g. crest to crest, or trough to trough in transverse waves, or compression to compression in longitudinal waves). Its SI unit is the **metre (m)**.
- **Frequency (f):** The number of complete wave cycles that pass a fixed point in one second. It is measured in **hertz (Hz)**, where 1 Hz = 1 wave per second.
- **Wave period (T):** The time required for one complete wave to pass a fixed point. It is the inverse of frequency: **T = 1 / f**. Measured in **seconds (s)**.
- **Wave front:** An imaginary surface on which all the points have the same phase of vibration (same displacement and direction of motion). It represents the leading edge of the wave as it travels through a medium.

> *Tidbit:* Frequency tells us how many waves pass a point in one second — that is why an FM radio station called "88.0 MHz" is sending 88 million wave cycles per second.
$md$, 'physics', 4, 60),

    (v_chapter_id, 'Wave Speed and the Wave Equation', $md$
The **wave speed** is the rate at which a wave propagates through a medium.

Since **Speed = Distance travelled / Time taken**, consider a wave that travels a distance of one wavelength λ in one time period T:

- Distance travelled = λ (wavelength)
- Time taken = T (time period)

Then **v = S / t**, and since S = λ and t = T:

**v = λ / T** … (12.1)

Because 1 / T = f (frequency), this becomes the **wave equation**:

**v = f × λ** … (12.2)

where **v** is the wave speed (m s⁻¹), **f** is the frequency (Hz), and **λ** is the wavelength (m). Equation (12.2) is used to calculate wave speed.

> **Worked example:** A wave takes 5 seconds to complete 10 cycles. If the wavelength is 1.2 m, find (a) the frequency and (b) the speed.
> (a) f = number of cycles / time = 10 / 5 = **2 Hz**
> (b) v = f × λ = 2 × 1.2 = **2.4 m s⁻¹**
$md$, 'physics', 5, 60),

    (v_chapter_id, '12.4 Properties of Waves: Reflection, Refraction, Diffraction', $md$
When waves encounter obstacles or pass from one medium into another they show reflection, refraction, and diffraction. These can be observed clearly using a **ripple tank** — a shallow glass container filled with water.

### Reflection of waves
**Reflection is the bouncing back of waves into the same medium after striking the surface of another medium.** In a ripple tank, straight water waves generated by a vibrating bar strike a barrier and reflect from the surface. The angle at which the waves approach the barrier is the **angle of incidence**, and the angle at which they reflect is the **angle of reflection**. These two angles are always equal — the **law of reflection**:

**Angle of incidence = Angle of reflection**

This property is common to all waves, including water waves, sound waves (echoes), and light waves (mirrors).

### Refraction of waves
**When a wave passes from one medium into another at an angle, its wavelength and speed change, causing the wave to change direction. This process is called refraction.** As water waves cross into a shallow region they slow down and bend. Although the speed and wavelength change, the **frequency stays the same**. The bending occurs because waves travel faster in deeper water and slower in shallow water, so the wavelength becomes shorter in the shallow region.

### Diffraction of waves
**The spreading of waves when they pass through a slit or move around an obstacle is called diffraction.** This is easily observed in water waves passing through openings of different sizes:
1. When the slit is **wider** than the wavelength, the waves pass mostly straight through with only slight bending at the edges.
2. When the slit size is **nearly equal** to the wavelength, the waves spread out more and appear almost circular beyond the slit.
3. When the slit is **smaller** than the wavelength, the waves show **maximum diffraction**, forming strong circular patterns.

So the amount of diffraction increases when the slit size is closer to or smaller than the wavelength. A common example is hearing someone speak even when they are behind a wall — sound waves have relatively long wavelengths and diffract around corners and obstacles, reaching us without a direct line of sight.
$md$, 'physics', 6, 60),

    (v_chapter_id, '12.5 Seismic and Tsunami Waves', $md$
Seismic and tsunami waves are natural waves produced by disturbances in the Earth's crust and ocean. Understanding them is important for safety and readiness, since they can cause great harm.

### Seismic waves
Seismic waves pass through the Earth and are typically created by **earthquakes, volcanic eruptions, or explosions**. Seismometers detect these waves, helping scientists investigate the Earth's interior.

**Primary waves (P-waves):** These are the **fastest** seismic waves and the **first** to be detected during an earthquake. P-waves can travel through **solids, liquids, and gases**. They move by **compressing and expanding** the material in the same direction as the wave travels (a **longitudinal** motion), similar to a slinky being pushed and pulled, with alternating regions of high and low density representing compressions and rarefactions.

### Tsunami waves
Tsunamis are extremely large and powerful ocean waves caused by sudden disturbances under the sea, such as **underwater earthquakes, volcanic eruptions, or landslides**. These events cause a sudden shift in the ocean floor, pushing a huge volume of water upward and creating energy that spreads across the ocean as long, fast-moving waves.

#### Characteristics of tsunami waves
In the deep ocean, tsunami waves travel at very high speeds (up to about **800 km per hour**), but are often only a few centimetres high and go unnoticed by ships. As they approach shallow coastal areas, their behaviour changes dramatically:
1. **Wave speed decreases:** As the water becomes shallower, the bottom of the wave touches the ocean floor, slowing it down.
2. **Wavelength shortens:** The distance between wave crests becomes smaller.
3. **Frequency increases:** More waves arrive at the shore in a shorter time.
4. **Amplitude increases:** As the energy is compressed into a smaller space, the wave height grows significantly.
5. This can produce towering waves, sometimes 30 metres (100 feet) or more, causing severe coastal flooding, destruction of buildings, and loss of life.
6. A tragic real-life example is the **2004 Indian Ocean tsunami**, caused by a massive undersea earthquake near Sumatra. The waves travelled thousands of kilometres, struck Indonesia, Sri Lanka, India, and Thailand, reached heights of over 15 metres in some areas, and caused the loss of more than 2,30,000 lives.

> *Do You Know?* Out at sea a tsunami is only about 1 m high and could pass a boat unnoticed; its sudden deceleration from about 250 m s⁻¹ to 15 m s⁻¹ near the shore creates the enormous waves.
$md$, 'physics', 7, 60);

  RAISE NOTICE 'Inserted chapter % with 7 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Waves' GROUP BY c.id, c.title;  -- expect 7
-- ============================================================================
