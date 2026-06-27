-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Physics, Chapter 11 Seed
-- Transfer of Thermal Energy  (Book Chapter 11 — Class 10 Physics 2nd chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: Punjab Textbook Board "Physics 10" English Medium (National
-- Curriculum 2026), Chapter 11 "Transfer of Thermal Energy".
-- Safety model identical to the Class-10 Chemistry chapter seeds: NO DROP;
-- DELETE only this chapter (matched by title) within Class-10 Physics; Urdu
-- NULL; animation_type = 'physics'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Transfer of Thermal Energy'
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
    'Transfer of Thermal Energy',
    'The three methods of heat transfer — conduction, convection, and radiation — with everyday applications: land and sea breezes, gliding and convection in seawater, household heating and hot-water systems, Leslie''s cube and the effect of surface colour, texture, temperature and area on radiation, thermal insulation, and the greenhouse effect and global warming. (Book Chapter 11.)',
    2, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '11.1 Conduction', $md$
When two objects at different temperatures touch, thermal energy flows from the **hotter** object to the **cooler** one until **thermal equilibrium** is reached. There are three primary types of heat transfer: **conduction, convection, and radiation**.

**Conduction** is the process by which heat is transferred through **direct contact** between particles in a material, without any actual movement of the material itself. It happens when fast-moving (hotter) particles collide with slow-moving (cooler) particles, transferring their kinetic energy. Conduction is most efficient in **solids**, especially metals, whose particles are densely packed and whose freely moving electrons speed up the transfer of energy.

### Thermal conduction in solids
When the handle of a **metal** spoon is placed in hot water it quickly becomes warm, whereas a **wooden** spoon's handle does not. Both metals and non-metals can conduct heat, but metals are much better at it. In solids the atoms and molecules are tightly packed and constantly vibrate about their mean positions. When one end of a solid is heated, the particles there vibrate more vigorously, collide with neighbouring particles, and pass on some of their energy. Gradually heat spreads through the solid, but the transfer is slow, with only a small amount of heat moving from the hotter to the cooler parts.

### Why does heat travel faster in metals?
Metals have **free electrons** that can move freely within the material. These fast-moving electrons carry energy quickly from the hot areas to the cooler areas of the metal. This is why heat moves more rapidly through metals than through non-metals.

> *Tidbit:* Diamonds are the best heat conductors — even better than metals. A high-quality diamond can conduct heat 4–5 times better than copper.
$md$, 'physics', 1, 60),

    (v_chapter_id, '11.2 Convection in Liquids and Gases', $md$
Liquids and gases are not very efficient at conducting heat, but heat can still be transferred through these fluids by a process called **convection**.

When a liquid or gas is heated, it becomes **less dense (lighter)** and expands. The heated fluid rises above the heat source, and cooler fluid from the surroundings moves in to take its place; this colder fluid then gets heated as well.

**Convection is the transfer of heat through the actual movement of molecules from a hot area to a cold area.**

### Experiment (liquid convection)
Fill a beaker two-thirds with water and heat it from below. Drop two or three **potassium permanganate** crystals into the water. Coloured streaks rise above the flame, then flow downward along the sides — these streaks reveal the **convection currents** within the liquid. The currents stop when the burner is removed. The water at the bottom heats up, expands, becomes lighter, and rises, while the cooler, denser water sinks to replace it.

### Convection currents in air
When gases are heated they expand, creating convection currents from differences in air density. The Sun heats the Earth's surface, warming the air near the ground. The warm air becomes lighter and less dense and rises; as it rises it cools, becomes denser, and sinks back toward the surface. This cycle of rising warm air and sinking cool air creates **convection currents** responsible for winds, sea breezes, and weather patterns, helping distribute heat through the atmosphere.

### Applications of convection currents
Electric, gas, or coal heaters and central heating systems use convection to distribute heat through buildings. On a larger scale, daily temperature changes in the atmosphere are caused by moving warm or cool air; **land and sea breezes** are natural examples of convection currents.
$md$, 'physics', 2, 60),

    (v_chapter_id, 'Land & Sea Breezes, Gliding, and Convection in Seawater', $md$
### Land and sea breezes
Land and sea breezes are caused by convection.
- **Sea breeze (day):** During the day the **land heats up faster than the sea** because land has a lower specific heat capacity. The warm air above the land rises and cooler air from the sea moves in to replace it, creating a sea breeze (sea → land).
- **Land breeze (night):** At night the **land cools down faster than the sea**. The air above the sea becomes warmer and rises, while cooler air from the land moves toward the sea, creating a land breeze (land → sea).

### Gliding
A glider is like a small plane without an engine; it relies on the upward movement of warm air currents, or **thermals**, created by convection. Gliders use these rising currents of warm air to stay aloft for long periods. Similarly, **birds** such as eagles, hawks, and vultures stretch their wings and circle within thermals, gaining altitude as the warm air rises — letting them glide over long distances with little effort, barely flapping their wings.

### Convection in seawater and marine life
Convection is important in seawater. When sunlight heats the ocean surface, the warm water becomes lighter and stays at the top, while cooler, denser water sinks to the bottom. The resulting convection currents continuously move water up and down, mixing **oxygen** from the surface into deeper layers and bringing **nutrients** from the ocean floor to the surface. This is vital for marine animals and plants — without convection, the deep ocean would lack oxygen and surface waters would lack nutrients.

### Heating and cooling of rooms by convection
In winter, a gas heater warms the air near it; this warm air becomes lighter and rises toward the ceiling while cooler, heavier air moves down to take its place near the heater, forming a **convection current**. Air conditioning produces a similar effect in summer, keeping the air moving and spreading heat evenly so rooms warm or cool gradually without needing fans.

### Mechanism of a household hot-water system
Cold water enters the house through pipes and splits into two lines: one for cold-water use and one going into the **water heater**. Inside the heater, an electric heating element or gas burner heats the cold water. As the water heats it becomes less dense and **rises naturally to the top of the tank**, while cooler, denser water stays at the bottom. When a hot tap is turned on, hot water flows out from the top and new cold water enters from below to be heated. A **thermostat** controls the heating element or burner to keep the water at a set temperature, ensuring a steady supply of hot water.
$md$, 'physics', 3, 60),

    (v_chapter_id, '11.3 Heat Transfer through Radiation', $md$
The Sun is the main source of heat for our planet, but this heat does not reach the Earth through conduction or convection, as there is no medium between the Sun and the Earth's atmosphere. Instead, heat is transferred by **radiation**, in which energy travels across space as **electromagnetic waves**.

**In radiation, heat transfer occurs through electromagnetic waves without requiring a medium.**

### Radiation from a fireplace
Heat from a fire does not reach us by conduction through air (air neither conducts heat efficiently nor carries it well by convection toward us). Instead, light and heat from the fire are emitted as **electromagnetic waves**. The radiation emitted is influenced by:
- the **colour and texture** of the surface,
- the **temperature** of the surface,
- the **surface area**.

### Why objects cool or warm over time
All objects in a room — walls, ceiling, floor — radiate heat while simultaneously absorbing it.
- If an object's temperature is **higher** than its surroundings, it **radiates more heat than it absorbs**, so its temperature falls until it matches the environment.
- If an object's temperature is **lower** than its surroundings, it **absorbs more heat than it radiates**, so its temperature rises until it reaches equilibrium.

> *Do You Know?* Convection is when liquids or gases get heated and move; conduction is when something hot touches another object and heats it; radiation is when energy travels through electromagnetic waves to heat something.
$md$, 'physics', 4, 60),

    (v_chapter_id, 'Surface Colour, Texture, Temperature & Area in Radiation', $md$
### Leslie's cube — emission and absorption of radiation
Leslie's cube is a metal box with faces of different materials: a shiny silver surface, a dull black surface, a white surface, and a coloured surface. When the cube is filled with hot water and one face is directed toward a radiation detector, the **dull black surface is the most effective emitter of heat**. Surfaces also absorb heat at different rates — a dull black surface absorbs heat more rapidly (its temperature rises quickly) while a polished silver surface absorbs heat more slowly.

### Effect of surface colour and texture on infrared radiation
The colour and texture of a surface strongly affect how it emits, absorbs, and reflects **infrared radiation**:
- **Dull and dark-coloured surfaces** are very good at absorbing and emitting infrared radiation — a dull black surface heats up quickly and cools down faster by giving off more heat.
- **Shiny and light-coloured surfaces** are poor absorbers and emitters; they reflect most infrared radiation. This is why shiny surfaces like polished metals stay cooler under the Sun.
- **Texture** matters too — **rough** surfaces absorb and emit radiation better, while **smooth** surfaces tend to reflect more.

### Impact of surface temperature and surface area
The rate of radiation depends greatly on two factors:
- **Surface temperature:** A hotter object radiates more energy than a cooler one (a hot iron rod glows and emits more heat than a warm one).
- **Surface area:** A larger surface area emits or absorbs more heat at a faster rate. This is why radiators used for heating rooms are made with many thin slots or fins — to increase the surface area without taking up too much space.

Thus, both a higher surface temperature and a larger surface area help an object emit thermal energy more quickly through radiation.

### Measuring temperature using an infrared thermometer
An **infrared thermometer** measures the temperature of objects without touching them by detecting the infrared radiation they emit. During the COVID-19 pandemic these were widely used to check body temperatures safely; they are also useful for checking ovens, machines, or dangerous radioactive materials. You point the thermometer at the object, press the trigger, and read the temperature on the screen.

> *Do You Know?* Dull black surfaces absorb and emit more heat than shiny surfaces — that is why solar panels are black.
$md$, 'physics', 5, 60),

    (v_chapter_id, 'Applications of Heat Transfer', $md$
### 1. Heating objects such as kitchen pans
When a pan is placed on a stove, heat from the flame or heating element transfers to the pan mainly by **conduction**. The metal of the pan, being a good conductor, quickly absorbs the heat and passes it through the surface, so the entire pan becomes hot and food cooks evenly.

> *Tidbit:* The handle of a cooking pan stays cool because it is made of poor conductors like wood or plastic.

### 2. Using thermal insulation to maintain the temperature of a liquid
A **thermos (vacuum) flask** keeps hot things hot and cold things cold using double walls with a **vacuum** between them:
- The **vacuum** stops heat transfer by **conduction and convection**, because there is no air or material to move heat.
- The inside walls are coated with a **reflective (silvered) layer** that bounces back **radiation** to keep the liquid warm.
- The outer casing and lid are made of insulating materials like plastic or stainless steel to prevent heat loss.

This design helps liquids like tea, coffee, or soup stay at the right temperature for many hours.

### 3. Reducing thermal energy transfer in buildings
Thermal insulation keeps buildings warm in winter and cool in summer. Thick curtains, foam in the walls, **double-glazed windows**, or false ceilings reduce heat loss through conduction, convection, and radiation. In cold weather insulation stops warm indoor air from escaping; in hot weather it prevents heat from entering. This reduces the need for heaters and air conditioners, saving energy and lowering costs. Even simple ideas like shading windows or ensuring good ventilation make a big difference.
$md$, 'physics', 6, 60),

    (v_chapter_id, '11.4 Greenhouse Effect', $md$
**The greenhouse effect refers to the process by which the Earth's atmosphere traps some of the Sun's heat, maintaining a temperature suitable for life.** Without this effect, the planet would be too cold to support life as we know it.

### Temperature regulation in a greenhouse
The Sun emits both short-wavelength light and ultraviolet radiation and long-wavelength thermal (infrared) radiation. Transparent materials such as glass and plastic let short-wavelength radiation pass through but block long-wavelength infrared radiation, creating a **heat trap**. The Sun's rays warm the objects inside the greenhouse, and these objects emit radiation of longer wavelengths. The glass or plastic prevents this longer-wavelength radiation from escaping, reflecting it back inside and maintaining a warm environment that benefits plant growth.

### Greenhouse effect on Earth
The Earth's atmosphere works in a similar way, trapping heat from the Sun with gases such as **carbon dioxide** and **water vapours**. This helps maintain the Earth's temperature. In recent years the amount of carbon dioxide in the atmosphere has increased significantly, strengthening the greenhouse effect. As a result, more heat is trapped, leading to a rise in the Earth's average temperature — a phenomenon known as **global warming**. This increase in temperature has serious implications for global climate patterns.

In a greenhouse, heat is gained from solar radiation and through ventilation, while heat is lost by radiation, conduction, and convection; heating or cooling energy can be supplied mechanically to keep conditions stable.
$md$, 'physics', 7, 60);

  RAISE NOTICE 'Inserted chapter % with 7 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Transfer of Thermal Energy' GROUP BY c.id, c.title;  -- expect 7
-- ============================================================================
