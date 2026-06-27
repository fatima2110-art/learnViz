-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Physics, Chapter 14 Seed
-- Light  (Book Chapter 14 — Class 10 Physics, Part 2)
-- ----------------------------------------------------------------------------
-- SOURCE: Punjab Curriculum & Textbook Board "Physics 10" (National Curriculum
-- 2022/2026), Chapter 14 "Light", pp. 62-87.
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Physics; Urdu NULL;
-- animation_type = 'physics'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Light'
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
    'Light',
    'Reflection of light and the laws of reflection, image formation by a plane mirror, refraction and Snell''s law, refractive index and speed of light, refraction through a prism, critical angle and total internal reflection, optical fibres, thin lenses and the lens formula, image formation and linear magnification, optical devices (magnifying glass, camera, projector, enlarger), the human eye and correction of myopia and hypermetropia, gravitational and acoustic lenses, and dispersion of light by a prism. (Book Chapter 14.)',
    5, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '14.1 Reflection of Light', $md$
**Reflection of light** takes place when light hits a surface and bounces back instead of passing through it. This usually occurs on smooth, shiny surfaces such as mirrors. The angle at which light strikes the surface (**angle of incidence**) is always equal to the angle at which it reflects (**angle of reflection**).

### Two types of reflection
- **Regular / Specular Reflection:** Takes place on smooth surfaces (like mirrors), where light reflects in one direction, forming a clear image.
- **Diffused / Irregular Reflection:** Occurs on rough surfaces (like paper), where light scatters in different directions, so no clear image is seen.

Reflection is important for mirrors, periscopes, and optical devices, allowing us to see objects and form images.

### Laws of Reflection
- **First Law:** The incident ray, the reflected ray, and the **normal** (a line drawn perpendicular to the surface at the point of reflection) all lie in the **same plane**.
- **Second Law:** The angle of incidence *(i)* is always equal to the angle of reflection *(r)*.

`∠ i = ∠ r`  ………… (14.1)

These laws apply to all reflective surfaces, such as mirrors and water.
$md$, 'physics', 1, 60),

    (v_chapter_id, 'Image Formation in a Plane Mirror', $md$
### Activity 14.1: Finding the Image Position in a Plane Mirror
**Objective:** To observe the position and characteristics of the image formed by a plane mirror.

Place a plane mirror upright and position an object in front of it. When two rays reflect off the mirror and reach the observer's eye, they appear to come from **behind the mirror**. Using a ruler and the law of reflection, the reflected rays can be drawn on paper and extended backward with dotted lines; where they meet behind the mirror is the position of the **virtual image**.

### Four properties of an image formed by a plane mirror
1. **Erect** — it appears upright, just like the object.
2. **Same size** — the image is exactly equal in size to the object. It can be written as `dᵢ = dₒ` (image distance equals object distance).
3. **Laterally inverted** — the left and right sides of the object appear reversed in the image.
4. **Virtual** — it cannot be captured on a screen because it is formed behind the mirror where light rays do not actually meet.
$md$, 'physics', 2, 60),

    (v_chapter_id, '14.2 Refraction of Light and Snell''s Law', $md$
**Refraction of light** occurs when light changes direction as it passes from one medium to another, such as from air to water or glass. This happens because light travels at **different speeds** in different materials.
- When light moves from a **rarer** medium (air) to a **denser** medium (glass or water), it bends **towards the normal**.
- When it moves from a **denser** to a **rarer** medium, it bends **away from the normal**.

The amount of bending depends on the refractive index. Refraction explains a pencil appearing bent in water, the working of lenses, and the formation of rainbows.

### Laws of Refraction
- **First Law:** The incident ray, refracted ray, and the normal all lie in the **same plane**.
- **Second Law (Snell's Law):** The ratio of the sine of the angle of incidence *i* to the sine of the angle of refraction *r* remains constant for a specific pair of media.

`sin i / sin r = n`  ………… (14.2)

Here, *n* is the refractive index of the second medium relative to the first.

### Example 14.1
A ray of light enters from air into water. The angle of incidence is 40° and the refractive index of water is 1.33. Find the angle of refraction.
**Solution:** `1.33 × sin r = sin 40°`, so `sin r = sin 40° / 1.33 = 0.483`,
`r = sin⁻¹(0.483) = 28.9°`.
$md$, 'physics', 3, 60),

    (v_chapter_id, 'Speed of Light and Refractive Index', $md$
### Speed of Light in a Medium
The speed of light varies with the medium. In vacuum, light moves at its maximum speed of **3 × 10⁸ m s⁻¹**. When light passes through air, water, or glass, it slows down due to interactions with medium particles. The denser the medium, the slower the speed of light. This change in speed is what causes refraction.

### Refractive Index
The refractive index *n* of a medium measures how much the speed of light changes when it enters that medium.

> It is defined as the ratio of the speed of light in air or vacuum *c* to the speed of light in the given medium *v*:

`Refractive index = Speed of light in air / Speed of light in a medium`

`n = c / v`  ………… (14.3)

### Example 14.2
The refractive index of water is 1.33. What is the speed of light in water?
**Solution:** Using `n = c / v`, so `v = c / n`
`v = (3 × 10⁸ m s⁻¹) / 1.33 = 2.26 × 10⁸ m s⁻¹`.

### Refractive index, speed of light, and critical angle for different media
| Medium | Refractive Index | Speed of Light (× 10⁸ m s⁻¹) | Critical Angle |
|---|---|---|---|
| Diamond | 2.42 | 1.25 | 24.4° |
| Glass (flint) | 1.66 | 1.81 | 37.0° |
| Glass (crown) | 1.52 | 2.01 | 41.2° |
| Perspex | 1.49 | 2.00 | 42.0° |
| Water | 1.33 | 2.25 | 48.8° |
| Ice | 1.31 | 2.30 | 49.8° |
| Air | 1.00 | 2.99 | 88.6° |
| Vacuum | 1.00 | 3.00 | 90.0° |
$md$, 'physics', 4, 60),

    (v_chapter_id, 'Refraction Through a Prism', $md$
A **prism** is a transparent optical object with at least two polished plane surfaces inclined towards each other. It is usually made of optical glass and used to refract (bend) light. In a triangular prism (60° angle each), light passing through it does **not** emerge parallel to its original path but instead changes direction.

When an incident ray (PE) strikes the prism at point E, it bends **towards** the normal and travels inside the prism as the refracted ray (EF). Inside the prism, the ray makes an angle of refraction *r* before reaching the second surface at point F. As it exits, it bends again, forming an **emergent ray** (FS) at an angle *e*.

The emergent ray is **not parallel** to the incident ray but is deviated by an angle **D**, known as the **angle of deviation**. This bending effect of light through a prism is widely used in optical instruments, spectrometry, and light dispersion experiments.
$md$, 'physics', 5, 60),

    (v_chapter_id, 'Critical Angle and Total Internal Reflection', $md$
When a light ray is incident at a boundary between two different media, it splits into two parts: one part reflects back into the original medium (reflected ray), and the other part passes into the second medium (refracted ray).

If the angle of incidence increases, the angle of refraction also increases. At a particular angle, the refracted ray no longer enters the second medium but travels **along the boundary**. This angle is called the **critical angle**.

> The **critical angle** is the angle of incidence for which the angle of refraction is **90°**.

If the angle of incidence is increased **beyond** the critical angle, the light ray does not refract at all — instead it reflects entirely back into the same medium. This is **total internal reflection**.

> **Total internal reflection** is the phenomenon of reflection of a light ray back into the same medium when passing from a denser medium to a rarer medium such that the angle of incidence is greater than its critical angle.

### Derivation of the formula
Starting with Snell's law:  `n₁ sin i = n₂ sin r`  ………… (14.4)
When total internal reflection occurs, the refracted angle becomes 90°, so `sin (90°) = 1`:
`n₁ sin i = n₂`
If *i* is the critical angle *C*:  `sin C = n₂ / n₁`  ………… (14.5)
`C = sin⁻¹(n₂ / n₁)`  ………… (14.6)
This only works when `n₁ > n₂` (light travels from a denser to a rarer medium). If the second medium is air (`n₂ = 1`):
`sin C = 1 / n`  →  `n = 1 / sin C`  ………… (14.7)

### Example 14.3
Find the value of the critical angle for water (refracted angle = 90°). The refractive index of water is 1.33 and that of air is 1.
**Solution:** `n sin C = 1`, so `C = sin⁻¹(1 / n) = sin⁻¹(1 / 1.33) = sin⁻¹(0.752) = 48.8°`.
The critical angle for water is **48.8°**.
$md$, 'physics', 6, 60),

    (v_chapter_id, '14.3 Optical Fibre', $md$
**Optical fibres** use the principle of **Total Internal Reflection (TIR)** to transmit light efficiently over long distances. They are widely used in telecommunications due to their high speed and reliability.

### Structure
An optical fibre consists of thin, hair-like strands of glass or plastic with two main parts:
- The **core** — the inner part that carries the light, made of a material with a **higher** refractive index.
- The **cladding** — surrounds the core, has a **lower** refractive index, and helps in total internal reflection.

When light enters one end of the core, it hits the core–cladding boundary at an angle **greater than the critical angle**, causing it to reflect back into the core. This repeated reflection allows light to travel long distances with minimal energy loss.

### Advantages of Optical Fibres
- **High Bandwidth:** Carry a much larger amount of data than copper wires, supporting high-speed data transfer.
- **Low Power Consumption:** Use less power than copper cables; they last longer and reduce repair and maintenance costs.
- **Faster Speed:** Send data using light pulses that travel almost at the speed of light.
- **Long Distance Transmission:** Carry data across very long distances (e.g., undersea cables) without losing signal quality.
- **Resistance to Electrical Interference:** Since they use light instead of electricity, they are not affected by electrical noise or interference.
$md$, 'physics', 7, 60),

    (v_chapter_id, '14.4 Thin Lenses', $md$
A **lens** is a transparent material with two surfaces, at least one of which is curved. It bends (refracts) light to form an image of an object.

### Types of Lenses
- **Convex lens (converging lens):** Brings parallel light rays together at a point. It is **thicker in the centre** and thinner at the edges. (Double convex, plano-convex, concavo-convex.)
- **Concave lens (diverging lens):** Causes parallel light rays to spread out. It is **thinner in the centre** and thicker at the edges. (Double concave, plano-concave, convexo-concave.)

### Important Terms Related to Lenses
- **Focal Length ( f ):** The distance from the optical centre to the principal focus, where light rays either converge or appear to diverge. Positive for converging lenses; negative for diverging lenses.
- **Principal Axis:** A straight, imaginary line passing through the centre of the lens. Rays along it do not bend.
- **Principal Focus (Focal Point):** The point on the principal axis where rays parallel to it converge (converging lens) or appear to come from (diverging lens).
- **Optical Centre (O):** The geometrical middle point of the lens; light passing through it does not bend.
- **Centre of Curvature:** The centre of the imaginary sphere the lens surface is part of; generally located at twice the focal length.

### Lens and Mirror Formula
`1/f = 1/p + 1/q`  ………… (14.8)
where *f* is the focal length, *p* is the object distance, and *q* is the image distance.
$md$, 'physics', 8, 60),

    (v_chapter_id, 'Action of Lenses on Parallel Rays and Power of a Lens', $md$
### Refraction and Convergence for a Convex Lens
As parallel rays enter a convex lens, they bend towards the principal axis due to refraction at the lens's curved surfaces. After passing through the lens, all rays meet at a common point on the principal axis — the **focal point**. A converging lens generally forms a **real and inverted** image, but if the object is very close to the lens, the image can be **virtual and upright**.

### Refraction and Divergence of a Concave Lens
The rays are bent **away** from the principal axis. This gives the illusion that they originate from a point behind the lens — the **virtual focus**. When an object is placed far from a diverging lens (at infinity), the image formed is **virtual, upright, and smaller** than the object.

### Power of a Lens
> The **reciprocal of focal length ( f )** is called the **power of a lens**.

`P = 1 / f`  ………… (14.9)

The SI unit of power is the **diopter (D)**, where `1 D = 1 m⁻¹`. A convex lens has a positive focal length, so its power is positive; a concave lens has a negative focal length, so its power is negative. Lenses with higher power bend light more strongly.

### Example 14.4
A concave lens has a focal length of −25 cm. Find its power.
**Solution:** `f = −25 cm = −0.25 m`
`P = 1 / f = 1 / (−0.25 m) = −4.0 D`.
$md$, 'physics', 9, 60),

    (v_chapter_id, 'Image Formation by Thin Lenses and Linear Magnification', $md$
### Rules for Image Formation (convex lens)
1. A ray **parallel** to the principal axis passes through the focal point *F* after refraction (ray-1).
2. A ray passing through the **optical centre** continues straight without bending (ray-2).
3. A ray passing through the **focal point** becomes parallel to the principal axis after refraction (ray-3).

### Table 14.2: Image formation by a convex lens
| Position of Object | Position of Image | Size of Image | Nature of Image |
|---|---|---|---|
| At infinity | At F | Highly diminished | Real and inverted |
| Behind 2F | Between F and 2F | Diminished | Real and inverted |
| At 2F | At 2F | Same as object | Real and inverted |
| Between F and 2F | Beyond 2F | Enlarged | Real and inverted |
| At F | At infinity | Highly enlarged | Real and inverted |
| Between lens and F | Same side as object | Enlarged | Virtual and erect |

### Difference between Real and Virtual Images
| Real Image | Virtual Image |
|---|---|
| Can be displayed/captured on a screen | Cannot be projected on a screen |
| Always inverted | Always upright (erect) |
| Formed when light rays actually meet | Formed when rays only appear to meet |

### Linear Magnification
> **Linear magnification** is the ratio of the height (or length) of the image to the height (or length) of the object.

`M = Image Height / Object Height = hᵢ / hₒ`  ………… (14.10)

### Example 14.5
An object 8 cm tall is placed in front of a concave mirror. The linear magnification is −2. Find the height of the image.
**Solution:** `hᵢ = M × hₒ = −2 × 8 cm = −16 cm`. The negative sign shows the image is inverted and twice the size of the object.
$md$, 'physics', 10, 60),

    (v_chapter_id, '14.5 Optical Devices', $md$
Lenses are applied in several optical devices.

### 1. The Magnifying Glass
A magnifying glass is a **convex (converging)** lens used to make objects appear larger. When an object is placed **closer to the lens than its focal length** `(p < f)`, the refracted rays do not meet but appear to come from a point behind the lens. This creates a **virtual, upright, and magnified** image, which cannot be projected on a screen. This simple use of a convex lens is also known as a **simple microscope**.

### 2. Camera
A camera is a light-proof box with a convex lens at the front and a light-sensitive film or sensor at the back. The lens focuses light onto the film to capture an image. The object is placed **beyond 2F**, forming a **real, inverted, and smaller (diminished)** image on the film.

### 3. Slide Projector
A slide projector projects an **enlarged** image of a slide onto a screen. It consists of a light source at the centre of a concave mirror (reflecting light as parallel rays), a condenser lens system that distributes light evenly, and a projection lens that creates a real, large, and inverted image. The slide must be placed **upside down** because the projection lens inverts the image. The slide is positioned **between F and 2F**.

### 4. Photograph Enlarger
A photograph enlarger works similarly to a slide projector but is used to enlarge photographic negatives onto photographic paper. The negative (object) is placed **between F and 2F**, forming a **real, inverted, and enlarged** image on the paper.
$md$, 'physics', 11, 60),

    (v_chapter_id, '14.6 Image Formation in the Eye and Vision Defects', $md$
In a healthy eye, light rays from an object pass through the **cornea and lens** and are focused directly onto the **retina**, forming a sharp, clear image. This process is similar to how a convex lens forms a real image. The closest distance from the eye where we can see clearly is the **near point** — about **25 cm** for a normal person.

### Short-Sightedness (Myopia) and Its Correction
> Short-sightedness is a condition where a person can clearly see **nearby** objects but struggles to see distant ones.

This occurs when the eye lens bends light too strongly, causing the image to form **in front of** the retina, so distant objects look blurry. To correct this, **concave lenses** are used in glasses or contact lenses; a concave lens spreads out the light rays before they enter the eye.
**Causes:** (1) Lens too strong (too curved). (2) Eyeball too large.

### Long-Sightedness (Hypermetropia) and Its Correction
In long-sightedness, a person can see distant objects clearly, but nearby objects appear blurry. This happens when the eye lens is too weak or the eyeball is too small, so light rays from near objects are not bent enough and focus **behind** the retina. To correct this, **convex lenses** are used; a convex lens bends the light rays more before they enter the eye.
**Causes:** (1) Lens too weak. (2) Eyeball too small.
$md$, 'physics', 12, 60),

    (v_chapter_id, '14.7 Gravitational and Acoustic Lenses', $md$
### Gravitational Lensing
**Gravitational lensing** occurs when the strong gravitational field of a massive object, like a black hole or galaxy, bends the path of light travelling near it. Just like an optical lens bends and focuses light, a massive celestial body acts as a "gravitational lens", altering the path of light from a distant object such as a star or galaxy. This effect can cause the distant object to appear **magnified, distorted, or even duplicated**, creating multiple images. Gravitational lensing is a valuable tool in astronomy, helping scientists study distant galaxies, dark matter, and the structure of the universe.

### Acoustic Lenses
**Acoustic lenses** are special devices designed to focus or spread **sound waves**, similar to how optical lenses control light. They are made from materials with different acoustic properties and shaped to redirect and focus sound. They can concentrate sound into a narrow beam or spread it over a wider area.

**Acoustic lenses are widely used in:**
1. Medical imaging (e.g., ultrasound) to improve scanning accuracy.
2. SONAR systems to detect underwater objects.
3. Noise control to focus or reduce sound in specific areas.

Both gravitational and acoustic lenses demonstrate how the principles of wave manipulation apply to both light and sound.
$md$, 'physics', 13, 60),

    (v_chapter_id, '14.8 Dispersion of Light by a Prism', $md$
A prism bends light passing through it due to refraction. Since visible light consists of a range of wavelengths, and refraction depends on wavelength, different wavelengths bend at different angles, causing **dispersion**.

> The splitting of white light into its **seven constituent colours** when passing through a prism is called **dispersion of light**.

When white light enters a prism, it slows down and bends toward the normal. Each colour has a unique wavelength, and as light travels through the prism each wavelength refracts at a different angle. **Shorter wavelengths (violet, blue) bend more** than longer wavelengths (red, orange). As a result, the light exiting the prism separates into seven distinct colours — **red, orange, yellow, green, blue, indigo, and violet** — forming the visible light spectrum.

### Infrared Thermometers
Beyond the visible spectrum, prisms can also disperse **infrared (IR)** and **ultraviolet (UV)** light, though these are invisible to the human eye. Special detection methods, such as **infrared thermometers** with sensors, are used to measure these wavelengths. These devices detect IR radiation emitted by objects, which correlates with their temperature. By analysing the intensity of IR radiation, the thermometer determines the temperature of the emitting object, allowing **non-contact** temperature measurement, such as checking human body temperature.
$md$, 'physics', 14, 60);

  RAISE NOTICE 'Inserted chapter % with 14 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Light' GROUP BY c.id, c.title;  -- expect 14
-- ============================================================================
