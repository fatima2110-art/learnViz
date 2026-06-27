-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Physics, Chapter 21 Seed
-- Space and Environment
-- (Book Chapter 21 — Class 10 Physics, Part 4 — FINAL chapter of the book)
-- ----------------------------------------------------------------------------
-- SOURCE: Punjab Curriculum & Textbook Board "Physics 10" (National Curriculum
-- 2022/2026), Chapter 21 "Space and Environment", pp. 186-197.
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Physics; Urdu NULL;
-- animation_type = 'physics'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Space and Environment'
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
    'Space and Environment',
    'The nature of the Sun as a medium-sized star powered by hydrogen-to-helium fusion, planetary data (orbital distance, orbital period, density, surface temperature and gravitational field strength), the formation of cyclones through convection and the Coriolis effect, how global warming intensifies extreme weather (hurricanes, heat waves, flooding, wildfires, droughts and winter storms), geothermal activity, radiation exposure, and background radiation with its main sources (radon gas, rocks and buildings, food and drink, and cosmic rays). (Book Chapter 21.)',
    12, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '21.1 Sun and Planetary Data', $md$
The **Sun** is the greatest source of light, heat, and other forms of electromagnetic (E.M.) waves. Its gravitational pull keeps the planets, including the Earth, in orbit around it. The Sun is a **star of medium size** located at the centre of our solar system.

### Composition of the Sun
The Sun contains about **74% hydrogen** and **24% helium**, along with a few other elements. **Nuclear fusion** takes place at its core, where hydrogen atoms fuse together to form helium, causing a tremendous increase in temperature (millions of degrees Celsius). This releases a massive amount of energy that reaches the Earth as light and heat.

The energy released from the Sun travels through space as various types of radiation — **infrared, visible light (sunlight), and ultraviolet** radiation. These radiations have a considerable impact on life on Earth. The Sun's energy plays an essential role in making weather patterns, changing the climate, and supporting ecosystems.

> **Tidbit:** Even though it looks like a burning ball, the Sun does not burn like wood or coal. It fuses hydrogen into helium in its core, releasing immense energy through nuclear fusion, not combustion.

To study planets, we focus on different factors such as **orbital distance, orbital period, density, surface temperature, and gravitational field strength**, which make each planet unique.
$md$, 'physics', 1, 60),

    (v_chapter_id, 'Planetary Characteristics', $md$
Each planet is described and compared using several key characteristics.

### Orbital Distance
Planets closer to the Sun have **smaller** orbital distances, while those farther away have **large** orbital distances. Orbital distance plays a vital role in determining the amount of **solar energy** received by each planet.

### Orbital Period
This is the time a planet takes to complete **one orbit** around the Sun. Planets closer to the Sun have **shorter** orbital periods.

> **Do You Know?** While Earth takes 365.25 days to orbit the Sun, Mercury takes just 88 days, and Neptune takes 165 Earth years!

### Density
Density reflects a planet's **composition**. Rocky planets like **Earth and Mars** have **higher densities** due to their solid, metallic cores, while gas giants like **Jupiter and Saturn** have **lower densities** because they are composed mostly of hydrogen and helium.

### Surface Temperature
This depends on factors like distance from the Sun, atmospheric composition, and **greenhouse effects**. For example, **Venus** has an extremely high surface temperature due to its thick, heat-trapping atmosphere, while **Mars** is much colder due to its thin atmosphere and greater distance from the Sun.

### Gravitational Field Strength
For a planet, the gravitational field strength at its surface depends on its **mass**, and is nearly uniform across its surface. The strength **decreases** as distance from the planet increases. Smaller planets (like Mars) have weaker gravitational force, while larger planets (such as Jupiter) have stronger gravity relative to Earth.
$md$, 'physics', 2, 60),

    (v_chapter_id, 'Formation of Cyclones', $md$
**Cyclones** are heavy storms containing fast and spinning winds forming around a **low air pressure** area. The phenomenon of **convection** is responsible for developing these cyclones — warm air (being lighter) rises while cooler (heavier) air moves down. As warm air rises, more air rushes in to take its place, creating the spinning effect.

Convection contributes to cyclone formation in the following ways:

1. **Warm Ocean Waters:** Cyclones form over warm oceans where the sea surface temperature is very high (**27 °C or 300 K**). The air above the warm water is heated, becomes less dense, and rises rapidly, creating an area of **low pressure** at the surface.

2. **Rising Air and Condensation:** The rising warm air moves to low-pressure areas and expands. Clouds form due to moisture in the air, releasing **heat** into the surroundings. This makes the air even warmer so it rises faster, forming more clouds.

3. **Formation of a Low-pressure Centre:** As warm air keeps rising, warmer moist air from surrounding areas rushes in. Because the Earth is spinning, this moving air does not go in a straight line — it spins around the low-pressure area. This is the **Coriolis effect**: in the northern hemisphere the air spins **anticlockwise**, while in the southern hemisphere it spins **clockwise**.

4. **Development of a Cyclonic System:** As more warm air is pulled in, the rising and spinning become stronger. In the middle, a calm clear area called the **eye** forms, surrounded by the **eye wall** — the most dangerous part, with extremely strong winds and heavy rain.

5. **Energy Dissipation:** Cyclones **weaken** when they move over **land or colder water** because they can no longer get warm, moist air, which acts like fuel. Without this energy, the storm loses strength and slowly fades away.
$md$, 'physics', 3, 60),

    (v_chapter_id, '21.2 Global Warming and Geothermal Activity', $md$
> **Global warming is a long-term increase in the average surface temperature of the Earth.**

It is caused by the burning of **fossil fuels**, the release of gases like **methane, carbon dioxide, and nitrous oxide**, cutting down forests, and certain industrial and farming methods. These gases **trap the heat** coming from the Sun and cause an increase in temperature.

Global warming has a great impact on the weather, sea level, and ecosystems. The trapped radiation that would normally escape is instead absorbed by **greenhouse gases**, raising the temperature further.

### Geothermal Activity
Similar to global warming, the inner heat of the Earth (**Geothermal Activity**) causes volcanic eruptions, geysers, hot springs, and the movement of tectonic plates. **Geothermal energy** is considered a **renewable** resource of energy due to its sustainability, as long as the Earth's internal heat remains active.

> **Tidbit:** Even after 4.5 billion years, the Earth's core remains molten, partly due to radioactive decay and the heat leftover from planetary formation.
$md$, 'physics', 4, 60),

    (v_chapter_id, 'Global Warming and Extreme Weather Events', $md$
Global warming intensifies many forms of extreme weather:

### Hurricanes
Due to rising temperatures, more heat is absorbed by the ocean, which **fuels hurricanes**, making them stronger and more destructive. Warmer ocean waters cause higher wind speeds and heavier rainfall. Ice melts and seawater expands, raising **sea levels**, leading to stronger storm surges and more frequent coastal flooding.

### Heat Waves
Rising global temperatures produce **heat waves**. Heat is trapped by atmospheric gases, leading to extended periods of extreme heat. **Cities** are particularly affected, as buildings and roads absorb and retain heat, making them much hotter.

### Flooding
A warmer atmosphere can hold **more moisture**, resulting in heavier rainfall and intense flooding. Storms become stronger, increasing the risk of both inland and coastal floods. Sea levels also rise due to melting glaciers and ice sheets.

### Wildfires
Wildfires often result from high temperatures and long periods of dryness. With reduced moisture in the air and soil, forests and grasslands become more susceptible to **ignition**. The wildfire season also lasts longer due to earlier snowmelt and extended dry periods.

### Droughts
Due to higher temperatures, more water **evaporates** from the land, drying out the soil. This reduces water available for plants, animals, and people, causing droughts to last longer and become more intense, especially in areas already facing water shortages.

### Winter Storms
Global warming can also make winter storms stronger. Warmer air holds more moisture, which means **heavier snowfall** when temperatures are cold enough. This leads to extreme winter storms, including heavy snow, ice storms, and longer periods of freezing weather in unexpected places.
$md$, 'physics', 5, 60),

    (v_chapter_id, '21.3 Radiation Exposure and Background Radiation', $md$
**Radiation exposure** happens when someone comes into contact with radiation, which is a type of energy. This energy can come from **natural sources** like the Sun and the ground, or from **man-made sources** like X-ray machines and nuclear power plants. A small amount of radiation is usually safe, but too much exposure can harm our bodies by damaging cells. That is why we use **safety measures**, like protective wear and limited exposure, to stay safe while using radiation for useful purposes.

### Background Radiation
> **The radiation that exists around us all the time is known as background radiation.**

It is the constant, low-level ionizing radiation present in the environment from both **natural and human-made sources**. It includes cosmic rays from space, radioactive materials in the Earth's crust (like uranium and radon), and tiny amounts of radiation in our food and bodies.

Human activities, such as **medical procedures** (X-rays, CT scans), nuclear power plants, and past nuclear testing, also contribute to it. Background radiation is usually harmless at normal levels, but it is an ever-present part of our world.

### Worldwide distribution of radiation exposure
| Source | Approx. share |
|---|---|
| Radon | 42% |
| Medical | 20% |
| Soil (rocks/ground) | 16% |
| Cosmic rays | 13% |
| Food | 9% |
$md$, 'physics', 6, 60),

    (v_chapter_id, 'Sources of Background Radiation', $md$
Several natural and man-made sources make a significant contribution to background radiation.

### (a) Radon gas (in the air)
1. Radon gas is an **alpha emitter**.
2. It is particularly dangerous if inhaled into the lungs in large quantities.
3. The gas is tasteless, colourless, and odourless, but is not generally a health issue unless levels are significantly high.

> **Tidbit:** Radon gas from the ground can seep into homes, especially basements, and contribute to natural background radiation. It is invisible, odourless, and radioactive.

### (b) Rocks and buildings
1. Natural radioactivity is found in building materials, including decorative rocks, stones, and bricks.
2. Heavy radioactive elements, such as **uranium and thorium**, occur naturally in rocks in the ground.
3. Uranium decays into radon gas.

### (c) Food and drink
1. Food and water contain small amounts of naturally occurring radioactive isotopes, such as **potassium-40 and carbon-14**.
2. These isotopes are absorbed by plants and animals and enter the human body through consumption.
3. The contribution from food and drink is generally small but consistent.

### (d) Cosmic rays from space
1. The Sun and other stars emit an enormous number of cosmic rays, including protons, every second.
2. Some of these enter the Earth's atmosphere at high speeds.
3. When they collide with molecules in the air, they lead to the production of **gamma radiation**.

> **Do You Know?** Some cosmic rays that hit the Earth have travelled for millions of years from distant galaxies before colliding with atoms in our atmosphere to produce background radiation.
$md$, 'physics', 7, 60);

  RAISE NOTICE 'Inserted chapter % with 7 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Space and Environment' GROUP BY c.id, c.title;  -- expect 7
-- ============================================================================
