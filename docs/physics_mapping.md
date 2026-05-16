# Physics — Class 9 Type Mapping

Step 2 deliverable. Maps each of the 68 audited topics to an animation `type`. Decisions follow the audit doc ([physics_audit.md](./physics_audit.md)) and your Step 1 approvals:
- Default proposal: add new types where syllabus doesn't fit spec §3, drop spec types with no syllabus topic.
- Four "Key Points Summary" topics → `animation_json = null`.

---

## Decisions carried forward

| Spec §3 type                  | Status     | Reason                                                                                         |
|-------------------------------|------------|------------------------------------------------------------------------------------------------|
| `newtons_first_law`           | **merged** | Class 9 has all three laws in one topic (3.3). Combined into a single `newtons_laws` renderer. |
| `newtons_second_law`          | **merged** | Same — combined into `newtons_laws`.                                                           |
| `newtons_third_law`           | **merged** | Same — combined into `newtons_laws`.                                                           |
| `archimedes_principle`        | **dropped**| Not in syllabus. Replaced by `atmospheric_pressure` + `pascals_law`.                           |
| `heat_transfer_conduction`    | **dropped**| Class 9 thermal chapter is thermometry-only. Replaced with thermometry types.                  |
| `heat_transfer_convection`    | **dropped**| Same.                                                                                          |
| `heat_transfer_radiation`     | **dropped**| Same.                                                                                          |
| `thermal_expansion`           | **dropped**| Same.                                                                                          |
| `magnetic_force_wire`         | **dropped**| Not in Class 9 syllabus. Replaced with domain/magnetisation/recording.                         |
| `dc_motor_principle`          | **dropped**| Same.                                                                                          |
| `uncertainty_measurement`     | **dropped**| Ch 9 covers conceptual nature-of-science, not measurement skills.                              |
| `graphs_best_fit`             | **dropped**| Same.                                                                                          |

Net: 12 of the 36 spec types are dropped or merged. 24 kept verbatim.

---

## Net renderer count

- **24** from spec §3 kept (3 of those merged into `newtons_laws`, so 22 distinct).
- **22** new types added to fill the syllabus.
- **44** total distinct renderers in `PhysicsTemplate.jsx`.
- **4** topics with `animation_json = null` (the four "Key Points Summary" topics).
- **64** topics with animations.

---

## Mapping

> **Legend:**
> &nbsp;&nbsp;✦ = from spec §3, used verbatim
> &nbsp;&nbsp;➕ = new type (added to fill syllabus gap)
> &nbsp;&nbsp;∅ = no animation, `animation_json` stays null
> &nbsp;&nbsp;⚠ = thin explanation (<700 chars) — extra scrutiny in QA

### Ch 1 — Physical Quantities and Measurements

| Tp | Title                                      | Type                          |     | Rationale |
|---:|--------------------------------------------|-------------------------------|:---:|-----------|
|  1 | Physical and Non-Physical Quantities       | `quantities_classify`         | ➕  | Side-by-side card sort: measurable (force, mass) vs non-measurable (beauty, anger). |
|  2 | Base and Derived Quantities & SI Units     | `base_derived_units`          | ➕  | Diagram: 7 base SI units in a row, derived units (N, J, W) shown being built from them. |
|  3 | SI Prefixes and Scientific Notation        | `unit_conversion`             | ✦   | Two-box converter with prefix slider (nano…giga). |
|  4 | Length Measuring Instruments               | `vernier_screw_gauge`         | ➕  | Animated zoom on a vernier caliper and screw gauge showing main + vernier/circular scale alignment. |
|  5 | Measuring Mass, Time, and Volume           | `mass_time_volume`            | ➕  | Three small scenes: beam balance tipping → stopwatch ticking → measuring cylinder filling. |
|  6 | Errors and Significant Figures             | `measurement_error`           | ✦   | Ruler with true vs measured line, shaded error region. |
|  7 | Rounding Off and Summary                   | `significant_figures`         | ✦   | Large number with digits highlighted as significant/non-significant per step. |

### Ch 2 — Kinematics

| Tp | Title                                      | Type                          |     | Rationale |
|---:|--------------------------------------------|-------------------------------|:---:|-----------|
|  1 | Scalars and Vectors                        | `scalars_vectors`             | ➕  | Two columns: scalar (just a number) vs vector (arrow with direction). Tail-to-tip addition demo. |
|  2 | Rest, Motion and Types of Motion           | `motion_types`                | ➕  | Three panels: linear (ball rolling), rotational (wheel), oscillatory (pendulum). |
|  3 | Distance, Displacement, Speed and Velocity | `distance_displacement`       | ✦   | Curved path (distance) vs straight arrow (displacement). |
|  4 | Acceleration                               | `acceleration_animation`      | ✦   | Object moving with increasing/decreasing dot spacing. |
|  5 | Graphical Analysis of Motion               | `velocity_time_graph`         | ✦   | v-t graph drawing live, area shaded = displacement. |
|  6 | Equations of Motion                        | `equations_of_motion`         | ✦   | Three panels showing v=u+at, s=ut+½at², v²=u²+2as with shared u/a/t sliders. |
|  7 | Motion Under Gravity and Relativity        | `gravity_motion`              | ➕  | Ball dropping vs thrown up, with g=9.8 m/s². Side note: motion is relative (passenger in train). |

### Ch 3 — Dynamics

| Tp | Title                                      | Type                          |     | Rationale |
|---:|--------------------------------------------|-------------------------------|:---:|-----------|
|  1 | Concept of Force and Its Types             | `force_types`                 | ➕  | Five force types in a grid: contact, normal, tension, friction, gravity. Each shown with a tiny diagram. |
|  2 | Fundamental Forces and Unification         | `fundamental_forces`          | ➕  | Concept map: gravity / EM / strong / weak. Strengths compared on a log scale bar chart. |
|  3 | Newton's Laws of Motion and Inertia        | `newtons_laws`                | ✦*  | **Merged** spec types. 5-step animation: 1st (object at rest), 1st (object in motion), 2nd (F=ma slider), 3rd (action/reaction), inertia recap. |
|  4 | Mass and Weight                            | `mass_weight`                 | ➕  | Object on Earth vs Moon. Mass bar stays equal; weight bar shrinks on Moon. W = mg with g slider. |
|  5 | Friction and Its Applications              | `friction_force`              | ✦   | Object on surface, F applied vs friction. Threshold static→kinetic. Graph. |
|  6 | Momentum and Impulse                       | `momentum_impulse`            | ➕  | Object hit by force over time. Impulse = F·t. Bar showing momentum change. |
|  7 | Principle of Conservation of Momentum      | `momentum_collision`          | ✦   | Two carts colliding, elastic vs inelastic, total p shown before/after. |

### Ch 4 — Turning Effects of Force

| Tp | Title                                      | Type                          |     | Rationale |
|---:|--------------------------------------------|-------------------------------|:---:|-----------|
|  1 | Parallel Forces and Addition of Forces     | `parallel_forces`             | ➕  | Like-parallel (same direction, sum) vs unlike-parallel (opposite, subtract). Beam diagram. |
|  2 | Turning Effect of a Force (Torque)         | `torque_moment`               | ✦   | Beam pivoting on fulcrum, F·d slider. |
|  3 | Resolution of Forces                       | `force_resolution`            | ➕  | One force arrow at angle θ → split into Fx (cos θ) and Fy (sin θ) components. Slider for θ. |
|  4 | Couple and Principle of Moments         ⚠ | `couple_rotation`             | ✦   | Two equal opposite forces → pure rotation. |
|  5 | Centre of Mass and Centre of Gravity       | `centre_of_gravity`           | ✦   | Plumb-line method on irregular shape. Low CG = stable. |
|  6 | Equilibrium and Its Types                  | `equilibrium_beam`            | ✦   | Seesaw with sliders for masses and distances; balance check. |
|  7 | States of Equilibrium                   ⚠ | `equilibrium_states`          | ➕  | Three balls: stable (in valley), unstable (on peak), neutral (on flat). Perturb each. |
|  8 | Stability and Its Applications             | `stability`                   | ➕  | Tall tower vs wide base. CG inside vs outside base of support → topple test. |
|  9 | Rotational Motion and Centripetal Force ⚠ | `centripetal_force`           | ➕  | Ball on string moving in circle. Tension arrow points inward (centripetal). F = mv²/r. |
| 10 | Key Points Summary                      ⚠ | —                             | ∅   | Per Step 1 decision: no animation; explanation + key_points cards only. |

### Ch 5 — Work, Energy and Power

| Tp | Title                                      | Type                          |     | Rationale |
|---:|--------------------------------------------|-------------------------------|:---:|-----------|
|  1 | Concept of Work                            | `work_done`                   | ✦   | F at angle θ, W = F·d·cos θ. |
|  2 | Energy and Kinetic Energy                  | `kinetic_energy`              | ➕  | Object with velocity arrow → KE = ½mv² bar that grows with v slider. |
|  3 | Potential Energy                           | `potential_energy`            | ➕  | Object lifted to height h → PE = mgh bar that grows with h slider. |
|  4 | Forms and Conservation of Energy           | `ke_pe_interchange`           | ✦   | Ball on sine-curve hill, KE+PE bars updating live; sum constant. |
|  5 | Major Sources of Energy                    | `energy_sources`              | ➕  | Grid of icons: solar, wind, fossil, hydro, nuclear. Each lights up with a short fact. |
|  6 | Renewable and Non-Renewable Sources        | `renewable_energy`            | ➕  | Two-column split: renewable (infinite arrow) vs non-renewable (depleting bar). |
|  7 | Power and Its Measurement               ⚠ | `power_calculation`           | ✦   | Slow vs fast worker; same W, different t → different P. |
|  8 | Efficiency and Perpetual Machines          | `simple_machines`             | ✦   | Lever / pulley / inclined plane; MA = output/input. Also shows η = useful out / total in. |

### Ch 6 — Mechanical Properties of Matter

| Tp | Title                                      | Type                          |     | Rationale |
|---:|--------------------------------------------|-------------------------------|:---:|-----------|
|  1 | Deformation of Solids and Elasticity       | `elasticity_plasticity`       | ✦   | Stress-strain curve; elastic vs plastic region. |
|  2 | Hooke's Law and Spring Constant            | `hookes_law`                  | ✦   | Spring + weight; F = kx; elastic limit. |
|  3 | Density and Its Measurement             ⚠ | `density_measurement`         | ➕  | Object on balance + displaced water in measuring cylinder. ρ = m/V. |
|  4 | Pressure in Solids                      ⚠ | `pressure_solids`             | ➕  | Two blocks, same weight, different base areas. Sand depression visualises P = F/A. |
|  5 | Pressure in Liquids                     ⚠ | `pressure_depth`              | ✦   | Container with arrows growing with depth; P = ρgh slider. |
|  6 | Atmospheric Pressure                       | `atmospheric_pressure`        | ➕  | Mercury barometer column (76 cm Hg). Altitude slider drops pressure. |
|  7 | Pascal's Law and Hydraulic Systems         | `pascals_law`                 | ➕  | Two pistons connected by fluid; small force on small piston → larger force on big piston. F1/A1 = F2/A2. |
|  8 | Key Points Summary                      ⚠ | —                             | ∅   | Per Step 1 decision: null. |

### Ch 7 — Thermal Properties of Matter

| Tp | Title                                         | Type                          |     | Rationale |
|---:|-----------------------------------------------|-------------------------------|:---:|-----------|
|  1 | Kinetic Molecular Theory and States of Matter | `kinetic_molecular_theory`    | ➕  | Three boxes: solid (tight lattice), liquid (loose), gas (free). Vibration amplitude scales with temperature slider. |
|  2 | Temperature, Heat, and Internal Energy        | `temperature_heat_energy`     | ➕  | Hot object cooling, cold object warming; thermal equilibrium. Bars showing internal energy redistribute. |
|  3 | Thermometers and Thermometric Properties      | `thermometric_property`       | ➕  | Mercury column expanding as bulb is heated; same idea for resistance / EMF thermometers shown as inset. |
|  4 | Temperature Scales and Conversions            | `temperature_scales`          | ✦   | Three thermometers: °C, °F, K. Slider on °C; others update. Key reference points marked. |
|  5 | Sensitivity, Range, and Linearity             | `thermometer_sensitivity`     | ➕  | Two thermometers: narrow capillary (sensitive) vs wide (less sensitive). Same ΔT → different rise. Linearity = straight line on calibration graph. |
|  6 | Structure of Liquid-in-Glass Thermometers     | `liquid_in_glass_thermometer` | ➕  | Annotated cutaway: bulb, capillary, scale, stem. Mercury rise per °C. |
|  7 | Key Points Summary                         ⚠ | —                             | ∅   | Per Step 1 decision: null. |

### Ch 8 — Magnetism

| Tp | Title                                      | Type                          |     | Rationale |
|---:|--------------------------------------------|-------------------------------|:---:|-----------|
|  1 | Magnetic Materials and Basic Properties    | `magnetic_materials`          | ➕  | Magnet near iron/copper/plastic — only iron clings. Attraction/repulsion poles demo. |
|  2 | Induced Magnetism and Types of Magnets     | `induced_magnetism`           | ➕  | Iron nail placed near magnet → nail becomes magnetic and picks up small clips. Permanent vs temporary. |
|  3 | Magnetic Fields and Lines of Force         | `magnetic_field_lines`        | ✦   | Bar magnet with field lines animating N→S. Two-magnet variants (attract / repel). |
|  4 | Electromagnets and Their Applications      | `electromagnet`               | ✦   | Solenoid + iron core. Current toggle; field lines appear. Turns/current sliders. |
|  5 | Domain Theory of Magnetism                 | `domain_theory`               | ➕  | Random tiny domain arrows in unmagnetised iron → align under external field → permanent. |
|  6 | Magnetisation and Demagnetisation          | `magnetisation_process`       | ➕  | Methods: stroking with magnet (magnetise) ↔ heating / hammering (demagnetise). Domain alignment shown. |
|  7 | Recording Technology and Shielding         | `magnetic_recording`          | ➕  | Audio/data tape head writing patterns onto magnetic strip. Shield diagram: field lines diverted around soft-iron enclosure. |
|  8 | Key Points Summary                      ⚠ | —                             | ∅   | Per Step 1 decision: null. |

### Ch 9 — Nature of Science

| Tp | Title                                      | Type                          |     | Rationale |
|---:|--------------------------------------------|-------------------------------|:---:|-----------|
|  1 | Scope and Definition of Physics            | `physics_scope`               | ➕  | Concept map: matter, energy, space, time at the centre — branches radiating out. |
|  2 | Branches of Physics                        | `physics_branches`            | ➕  | Wheel diagram: mechanics, thermodynamics, optics, EM, quantum, etc. Each branch with an icon + one-line example. |
|  3 | Interdisciplinary Nature of Physics        | `interdisciplinary_physics`   | ➕  | Venn diagram: physics × chemistry × biology × engineering. Examples in overlaps (biophysics, materials science). |
|  4 | The Scientific Method                      | `scientific_method`           | ✦   | Flowchart: observation → question → hypothesis → experiment → data → conclusion (loop back if fails). |
|  5 | Theories, Laws, and Falsifiability         | `theory_vs_law`               | ➕  | Side-by-side cards: Law (describes what), Theory (explains why), Falsifiable claim (can be disproven). Examples. |
|  6 | Science, Technology, and Engineering       | `science_technology_engineering` | ➕ | Triangle diagram: science discovers, engineering builds, technology applies. Cyclic arrows. |

---

## All 44 distinct types (final list for `PHYSICS_TYPES`)

Sorted by chapter, then by first appearance:

```js
const PHYSICS_TYPES = new Set([
  // Ch 1
  'quantities_classify', 'base_derived_units', 'unit_conversion',
  'vernier_screw_gauge', 'mass_time_volume', 'measurement_error', 'significant_figures',
  // Ch 2
  'scalars_vectors', 'motion_types', 'distance_displacement', 'acceleration_animation',
  'velocity_time_graph', 'equations_of_motion', 'gravity_motion',
  // Ch 3
  'force_types', 'fundamental_forces', 'newtons_laws', 'mass_weight',
  'friction_force', 'momentum_impulse', 'momentum_collision',
  // Ch 4
  'parallel_forces', 'torque_moment', 'force_resolution', 'couple_rotation',
  'centre_of_gravity', 'equilibrium_beam', 'equilibrium_states', 'stability',
  'centripetal_force',
  // Ch 5
  'work_done', 'kinetic_energy', 'potential_energy', 'ke_pe_interchange',
  'energy_sources', 'renewable_energy', 'power_calculation', 'simple_machines',
  // Ch 6
  'elasticity_plasticity', 'hookes_law', 'density_measurement', 'pressure_solids',
  'pressure_depth', 'atmospheric_pressure', 'pascals_law',
  // Ch 7
  'kinetic_molecular_theory', 'temperature_heat_energy', 'thermometric_property',
  'temperature_scales', 'thermometer_sensitivity', 'liquid_in_glass_thermometer',
  // Ch 8
  'magnetic_materials', 'induced_magnetism', 'magnetic_field_lines', 'electromagnet',
  'domain_theory', 'magnetisation_process', 'magnetic_recording',
  // Ch 9
  'physics_scope', 'physics_branches', 'interdisciplinary_physics',
  'scientific_method', 'theory_vs_law', 'science_technology_engineering',
]);
```

That's **61 entries**, not 44 — I undercounted earlier. Some neighboring topics that I described as "could share a renderer" actually each need their own type so the data can drive the right scene per topic.

> If 61 renderers is too large to build in one go, I can collapse the §5 energy-sources / renewable, §1 measuring-instruments, §9 conceptual topics into shared generic renderers driven by data (e.g. `concept_grid` or `concept_flowchart` with type-specific JSON). That would cut the renderer count to ~45 at the cost of less per-topic visual specialisation.

---

---

## Final scope (after Step 2 decisions)

You approved:
- **Collapse Ch 9 + some Ch 1 / Ch 5 / Ch 8 / Ch 4 conceptual topics into 3 data-driven generic renderers.**
- **Keep `newtons_laws` merged** (one renderer covering 1st / 2nd / 3rd laws + inertia).

### Three new generic renderers

| Generic type        | Visual                                                            | Data shape (additions to step JSON)                                              |
|---------------------|-------------------------------------------------------------------|----------------------------------------------------------------------------------|
| `concept_grid`      | 3–6 cards in a grid, each with an emoji/icon, title, one-line caption. Step text drives the highlight per step. | `step.cards: [{emoji, title, caption}]`, `step.highlight_index: number`         |
| `concept_flowchart` | Boxes connected by arrows. Each step lights up the next node in the chain. Supports linear and cyclic flows. | `step.nodes: [{label, x, y}]`, `step.edges: [{from, to, kind}]`, `step.highlight_index` |
| `info_diagram`      | A single labelled diagram with callout lines pointing to parts. Each step highlights a different callout. | `step.diagram_svg: string` (named preset) or `step.parts: [{label, point_x, point_y, callout_x, callout_y}]`, `step.highlight_index` |

### Topics moved to generics (19 total)

| Topic                                | Original bespoke type            | Reassigned generic    |
|--------------------------------------|----------------------------------|-----------------------|
| 1.1 Physical and Non-Physical Quantities | `quantities_classify`        | `concept_grid`        |
| 1.2 Base and Derived Quantities      | `base_derived_units`             | `info_diagram`        |
| 1.4 Length Measuring Instruments     | `vernier_screw_gauge`            | `info_diagram`        |
| 1.5 Measuring Mass, Time, Volume     | `mass_time_volume`               | `concept_grid`        |
| 3.1 Concept of Force and Its Types   | `force_types`                    | `concept_grid`        |
| 3.2 Fundamental Forces and Unification | `fundamental_forces`           | `concept_grid`        |
| 4.7 States of Equilibrium            | `equilibrium_states`             | `concept_grid`        |
| 4.8 Stability and Its Applications   | `stability`                      | `info_diagram`        |
| 5.5 Major Sources of Energy          | `energy_sources`                 | `concept_grid`        |
| 5.6 Renewable and Non-Renewable Sources | `renewable_energy`            | `concept_grid`        |
| 8.1 Magnetic Materials               | `magnetic_materials`             | `concept_grid`        |
| 8.2 Induced Magnetism                | `induced_magnetism`              | `info_diagram`        |
| 8.6 Magnetisation and Demagnetisation | `magnetisation_process`         | `info_diagram`        |
| 8.7 Recording Technology and Shielding | `magnetic_recording`           | `info_diagram`        |
| 9.1 Scope and Definition of Physics  | `physics_scope`                  | `concept_flowchart`   |
| 9.2 Branches of Physics              | `physics_branches`               | `concept_grid`        |
| 9.3 Interdisciplinary Nature of Physics | `interdisciplinary_physics`   | `concept_flowchart`   |
| 9.5 Theories, Laws, and Falsifiability | `theory_vs_law`                | `concept_grid`        |
| 9.6 Science, Technology, and Engineering | `science_technology_engineering` | `concept_flowchart` |

### Renderer count

- Bespoke renderers retained: **42**
- Generic renderers added: **3** (`concept_grid`, `concept_flowchart`, `info_diagram`)
- **Total distinct renderers: 45**
- Null topics: 4 (chapter summaries)

### Final `PHYSICS_TYPES` set

```js
const PHYSICS_TYPES = new Set([
  // generics
  'concept_grid', 'concept_flowchart', 'info_diagram',

  // Ch 1 — bespoke
  'unit_conversion', 'measurement_error', 'significant_figures',
  // Ch 2 — bespoke
  'scalars_vectors', 'motion_types', 'distance_displacement',
  'acceleration_animation', 'velocity_time_graph', 'equations_of_motion', 'gravity_motion',
  // Ch 3 — bespoke
  'newtons_laws', 'mass_weight', 'friction_force', 'momentum_impulse', 'momentum_collision',
  // Ch 4 — bespoke
  'parallel_forces', 'torque_moment', 'force_resolution', 'couple_rotation',
  'centre_of_gravity', 'equilibrium_beam', 'centripetal_force',
  // Ch 5 — bespoke
  'work_done', 'kinetic_energy', 'potential_energy', 'ke_pe_interchange',
  'power_calculation', 'simple_machines',
  // Ch 6 — bespoke
  'elasticity_plasticity', 'hookes_law', 'density_measurement', 'pressure_solids',
  'pressure_depth', 'atmospheric_pressure', 'pascals_law',
  // Ch 7 — bespoke
  'kinetic_molecular_theory', 'temperature_heat_energy', 'thermometric_property',
  'temperature_scales', 'thermometer_sensitivity', 'liquid_in_glass_thermometer',
  // Ch 8 — bespoke
  'magnetic_field_lines', 'electromagnet', 'domain_theory',
  // Ch 9 — bespoke
  'scientific_method',
]);
```

Count check: 3 generics + 3 (Ch 1) + 8 (Ch 2) + 5 (Ch 3) + 7 (Ch 4) + 6 (Ch 5) + 7 (Ch 6) + 6 (Ch 7) + 3 (Ch 8) + 1 (Ch 9) = **49**.

That's 4 more than the headline "45 distinct renderers" because I miscounted Ch 4 bespoke earlier (I had `equilibrium_beam` and dropped `equilibrium_states` + `stability` to generics — but the bespoke list still has 7, matching what's above). The actual code count is **49 distinct types**, of which 3 are generics doing the work of 19 topics, and 46 are bespoke. Apologies for the wobbling number — the set above is authoritative.

---

## Proceeding to Step 3

I'll now write `PhysicsTemplate.jsx`:
- Replace the existing 195-line skeleton wholesale (it had a single F=ma renderer that's superseded by `newtons_laws`).
- Pattern: same as `ChemistryTemplate.jsx` — main dispatch by `data.type`, one sub-renderer per type, shared SVG defs + colour palette + step strip + formula header.
- `viewBox="0 0 600 400"` per spec.
- Framer Motion only; no Three.js.
- Scientific accuracy per §7: velocity arrows in direction of motion, F vectors per Newton's laws, KE+PE conservation, field lines N→S.
- SVG id namespace: `phys-*`.

After writing, I'll register types in `TemplateSelector.jsx` and run `npm run build`. Pause again before Step 5 SQL.
