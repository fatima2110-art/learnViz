-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Physics, Chapter 13 Seed
-- Sound  (Book Chapter 13 — Class 10 Physics, Part 2 first chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: Punjab Curriculum & Textbook Board "Physics 10" (National Curriculum
-- 2022/2026), Chapter 13 "Sound", pp. 46-61.
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Physics; Urdu NULL;
-- animation_type = 'physics'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Sound'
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
    'Sound',
    'Production and propagation of sound as a longitudinal wave, the need for a material medium, speed of sound in different media, characteristics of sound (loudness, pitch, quality), noise pollution, reflection (echo), refraction and diffraction of sound, audible frequency range, infrasound and ultrasound (SONAR, medical uses), and acoustic protection of buildings. (Book Chapter 13.)',
    4, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '13.1 Production and Propagation of Sound', $md$
**Sound is produced by vibrating objects.** When an object vibrates, it makes the air around it vibrate as well. These air vibrations travel to our ears and create the sensation of sound. For example, in a guitar the sound is produced when its strings vibrate; our voice is produced by the vibrations of our vocal cords. The human heart, lungs, and other organs also create sound waves when they vibrate — doctors use a **stethoscope** to listen to these sounds.

### Propagation of Sound
Sound needs a **medium** — a solid, liquid, or gas — to travel from one place to another. When a tuning fork vibrates, it creates **compressions** (regions of high pressure) and **rarefactions** (regions of low pressure) in the air. As the prong moves forward it pushes air molecules together, forming a compression that moves outward; when it moves back it creates a rarefaction, where the air molecules spread apart.

This continuous cycle of compressions and rarefactions propagates sound as a **longitudinal wave**, meaning the air molecules move back and forth in the **same direction** as the wave travels. The speed at which sound travels through air is approximately **330–350 m s⁻¹**.

> **Sound is a mechanical wave** — it requires a medium and can travel in a solid, liquid, or gas. In a vacuum there are no particles to vibrate, which is why sound cannot travel there.
$md$, 'physics', 1, 60),

    (v_chapter_id, 'Longitudinal Nature of Sound and the Bell Jar Experiment', $md$
### Sound waves need a medium (Bell Jar Experiment)
Unlike light waves, which are electromagnetic and can travel through a vacuum, sound waves need a **material medium**. This can be demonstrated using a **bell jar** placed on the base of a vacuum pump, with an electric bell suspended inside on wires connected to a power supply.

- When the power is switched ON, the electric bell rings and we hear the sound.
- Air is then pumped out of the jar. As the air is removed, the sound of the bell becomes **weaker and eventually fades**, even though the bell keeps ringing.
- When air is let back into the jar, the sound becomes audible again.

This proves that sound waves require a medium, such as air, to propagate.

### Longitudinal nature (slinky model)
The propagation of sound can be understood using a **slinky**. If we push and pull one end of the slinky, some parts of the coils come close together (**compression**) and some spread apart (**rarefaction**). In the same way, when sound moves in air it creates compressions (air particles closer) and rarefactions (particles farther apart). The distance between two successive compressions (or two successive rarefactions) is the **wavelength**. Because the particles move back and forth along the direction the wave travels, sound is a **longitudinal wave**.
$md$, 'physics', 2, 60),

    (v_chapter_id, '13.2 Speed of Sound', $md$
Sound waves require a medium with vibrating particles to travel and cannot propagate through a vacuum. The speed of sound varies with the type of medium:
- It moves about **5 times faster in liquids** and about **15 times faster in solids** than in gases.
- In air, factors like **temperature and humidity** affect its speed. At room temperature (21 °C), sound travels at about **343 m s⁻¹** in air, increasing with higher temperature and humidity.

Since solids and liquids transmit sound faster than gases, the material of the medium plays a key role in determining sound speed. The speed of sound *v* is calculated using:

`v = f λ`  ………… (13.1)

where *v* is the speed of sound, *f* is the frequency, and *λ* is the wavelength.

### Table 13.1: Speed of sound in various media
| Medium | Speed (m s⁻¹) |
|---|---|
| Air (0 °C) | 330 |
| Air (25 °C) | 346 |
| Air (100 °C) | 391 |
| Hydrogen (0 °C) | 1290 |
| Oxygen (0 °C) | 317 |
| Helium (0 °C) | 972 |
| Distilled water (25 °C) | 1498 |
| Sea water (25 °C) | 1531 |
| Wood (25 °C) | 200 |
| Aluminium | 6420 |
| Brass | 4700 |
| Nickel | 6040 |
| Iron | 5950 |
| Steel | 5960 |
| Flint Glass | 3980 |

### Example 13.1
Calculate the frequency of a sound wave of speed 340 m s⁻¹ and wavelength 2.0 m.
**Solution:** Using `v = f λ`, so `f = v / λ`
`f = 340 m s⁻¹ / 2 m = 170 Hz`
$md$, 'physics', 3, 60),

    (v_chapter_id, '13.3 Characteristics of Sound: Loudness', $md$
Sounds from different objects can be identified by their distinct characteristics: **loudness, pitch, and quality**.

> **Loudness** is the property of sound that allows us to differentiate between loud and faint sounds.

The loudness of a sound depends on several factors:

### (a) Amplitude of the vibrating body
Loudness depends on the **amplitude** of the vibrating object. If we pluck the strings of a guitar with more force, the vibrations have a greater amplitude, producing a **louder** sound. Likewise, striking a drum harder makes its membrane vibrate more intensely, giving a louder noise.

### (b) Area of the vibrating body
Loudness is also influenced by the **size of the vibrating surface**. A large drum produces a louder sound than a smaller one because its greater surface area allows more air to vibrate. Striking a tuning fork alone creates a faint sound, but placing it on a solid surface like a bench amplifies the sound. A larger vibrating area increases loudness; a smaller area produces a weaker sound.

### (c) Distance from the vibrating source
The loudness of a sound **decreases as the distance** between the source and the listener increases, because the amplitude of the wave diminishes with distance. The perception of loudness also varies with the listener's hearing ability. However, the **intensity of sound** is a measurable physical quantity that does not rely on human perception.
$md$, 'physics', 4, 60),

    (v_chapter_id, 'Pitch and Quality of Sound', $md$
> **Pitch** is the characteristic of sound that allows us to differentiate between a shrill and a deep (grave) sound.

Pitch is directly related to **frequency**: higher frequency results in higher pitch, while lower frequency produces lower pitch. For example, the voices of women and children have a higher frequency, making them shrill and high-pitched, whereas the voices of men have a lower frequency, giving them a deeper, lower-pitched sound. Sound waves that are "squished" together have a high frequency and high pitch; waves that are "stretched out" have a low frequency and low pitch.

> **Quality (timbre)** of sound allows us to differentiate between two sounds having the **same loudness and pitch**.

This distinct quality arises from the unique **waveform** produced by each sound source. For example, a violin, trumpet, flute, and oboe each generate a distinctive waveform. On an oscilloscope, the violin shows a rich, complex waveform, while the flute produces a simpler, more regular waveform. The shape of a sound wave on an oscilloscope is affected by the instrument's unique construction and the way it produces vibrations.

### Musical Sounds and Noise
Musical instruments like the guitar, violin, recorder, and drum produce sounds with controlled pitch and quality, which are pleasant to hear — these are **musical sounds**. Sounds like traffic noise, door slamming, and machinery are harsh and unpleasant; these are classified as **noise**. Noise results from irregular and sudden vibrations and is a form of pollution affecting both humans and animals.
$md$, 'physics', 5, 60),

    (v_chapter_id, 'Noise Pollution', $md$
### Effects of Noise Pollution
Excessive noise from industrial machinery, vehicle horns, alarms, and construction work can lead to:
- Stress
- Lack of concentration
- Hearing loss
- Sleep disturbances
- Aggression
- Hypertension (high blood pressure)

### Controlling Noise Pollution
The recommended **safe noise level is 85–90 dB** for a maximum eight-hour workday. Noise pollution can be reduced by:
1. Using quieter, eco-friendly machinery.
2. Installing sound barriers.
3. Wearing hearing protection devices.
4. Tree plantation.

By controlling noise pollution, we can create a healthier environment.
$md$, 'physics', 6, 60),

    (v_chapter_id, '13.4 Reflection of Sound (Echo)', $md$
When we clap or shout near a tall building or mountain, we hear the sound return after a brief delay. This repeated sound is called an **echo**, caused by the reflection of sound waves from a surface.

> When sound waves hit a surface and bounce back into the same medium, the phenomenon is called an **echo** or **reflection of sound**.

### Minimum distance for an echo
The human brain retains sound for about **0.1 seconds**, so to hear a distinct echo the reflected sound must reach us after at least 0.1 seconds. Given the speed of sound in air (340 m s⁻¹), the minimum **total** distance travelled by the sound is:
`distance = 340 m s⁻¹ × 0.1 s = 34 m`

This means the reflecting surface must be at least **17 metres** away (since the sound travels to the surface and back). Echoes can also repeat multiple times due to successive reflections.

### Measuring Speed of Sound by Echo Method
**Apparatus:** measuring tape, stopwatch, flat wall that produces a good echo.
**Procedure:**
1. Mark a **50 m** distance from a wall.
2. Stand at this point and clap; the time interval between the clap and its echo represents the time taken for sound to travel **100 m** (there and back).
3. Begin clapping rhythmically and start the stopwatch on the first clap. Count each clap and stop on hearing the echo of the 10th clap.
4. Determine the average time *t* between consecutive claps and apply `S = vt` to compute the speed of sound.

### Example 13.2
A flash of lightning is seen 2 seconds earlier than the thunder. How far away is the cloud? (Speed of sound = 332 m s⁻¹)
**Solution:** `S = vt = 332 m s⁻¹ × 2 s = 664 m`
$md$, 'physics', 7, 60),

    (v_chapter_id, '13.5 Refraction and Diffraction of Sound', $md$
Sound waves, like other waves, exhibit **refraction** and **diffraction** in addition to reflection.

### Refraction of Sound
> Refraction occurs when sound waves **change direction** due to a variation in the medium's properties, such as density or temperature. This happens because the speed of sound differs in different media.

**Example:** When sound waves travel from air into water, they bend due to the difference in density, causing sound to move faster in water than in air. This is why a submerged person can clearly hear underwater sounds while someone above the surface may struggle. Refraction also occurs when sound travels through layers of air at different temperatures — on a cool morning, distant train horns or bird calls sound clearer because sound travels farther.

### Diffraction of Sound
> **Diffraction** is the bending of sound waves around obstacles or through slits. It allows sound to spread out and be heard even when the source is not directly visible.

**Example:** If someone is speaking from behind a wall, his voice can still be heard because the sound waves bend around the barrier. Similarly, sound can travel through an open doorway and spread into a room, allowing people inside to hear noises from outside even when they cannot see the source.
$md$, 'physics', 8, 60),

    (v_chapter_id, '13.6 Audible Frequency, Infrasound and Ultrasound', $md$
> The human ear can detect sounds within the **20 Hz to 20,000 Hz** range, known as the **audible frequency range**.

Sounds below 20 Hz or above 20,000 Hz are inaudible to humans. Hearing ability declines with age — young children can hear up to 20,000 Hz, while older individuals may struggle with sounds above 15,000 Hz.

### Infrasound
> **Infrasound** refers to waves **below 20 Hz**, which humans cannot hear but may feel as vibrations.

Many animals, like elephants and whales, use infrasound for communication. It is produced by natural events (earthquakes, volcanoes) and human activities (machinery, explosions). Because it travels long distances, it is used to monitor natural disasters.
**Uses of Infrasound:** Elephant communication; earthquake detection (early-warning); volcano monitoring; nuclear explosion detection.

### Ultrasound
> Sounds with frequencies **above 20,000 Hz**, inaudible to humans, are called **ultrasound** or **ultrasonics**.

**Uses of Ultrasound:**
- **Medical applications:** Ultrasonic waves reflect differently from various tissues; the reflected waves are converted into images (**ultrasonography**) to visualise organs like the heart, liver, and kidneys, and to monitor pregnancies (prenatal scanning) and image the thyroid gland.
- **Underwater exploration (SONAR):** SONAR (Sound Navigation and Ranging) sends ultrasonic waves into water; the reflected waves determine the distance and shape of an object on the seabed.
- **Industrial applications:** Detecting cracks in turbines, ship engines, and aeroplane parts; destroying bacteria in liquids with high-intensity waves.

### Calculating Distance in SONAR
`Distance = (Speed of Sound in Water × Time) / 2`  ………… (13.2)
where the speed of sound in water is about 1500 m s⁻¹. The distance is divided by 2 because the pulse travels to the object and returns.

### Example 13.3
A SONAR device sends a sound pulse that returns after 3.2 seconds. If the speed of sound in water is 1600 m s⁻¹, what is the distance from the ship to the seafloor?
**Solution:** Total distance `d = v × t = 1600 m s⁻¹ × 3.2 s = 5120 m`.
Since this is twice the actual distance, divide by 2: `d = 5120 m / 2 = 2560 m`.
$md$, 'physics', 9, 60),

    (v_chapter_id, '13.7 Acoustic Protection of Buildings', $md$
**Acoustic protection** reduces unwanted sound using soft, porous materials like **carpets and curtains**, which absorb sound and minimize echoes. Hard, smooth surfaces reflect more sound, while excessive absorption can weaken audibility in classrooms and halls.

Multiple reflections, known as **reverberation**, can distort sound, so a **balance between reflection and absorption** is essential in auditoriums, lecture halls, and theatres.

- **Reflective surfaces** behind the stage help direct sound to the audience.
- **Curved ceilings and sound boards** are often used to ensure even sound distribution throughout the hall.

In concert halls and theatres, carpets and curtains absorb echoes, while curved panels and reflectors bounce the music toward the audience so that even the person in the last row hears every note clearly — a perfect harmony of silence and sound.
$md$, 'physics', 10, 60);

  RAISE NOTICE 'Inserted chapter % with 10 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Sound' GROUP BY c.id, c.title;  -- expect 10
-- ============================================================================
