# Class 9 Chemistry — QA checklist

Generated from `scripts/build_qa.mjs`. One row per topic, mirroring the payload in `db/04_chem_class9_animations.sql`.

| Ch | Topic | Type | Step labels | Formula? | Interactive? | Notes |
|---|---|---|---|---|---|---|
| 1 | Introduction to Chemistry and its Branches | `concept_map` | What is chemistry → Physical chemistry → Organic & inorganic → Applied branches |  |  |  |
| 1 | Fundamental States of Matter | `states_particles` | Solid → Liquid → Gas → Plasma (4th state) | ✓ | ✓ |  |
| 1 | Intermediate and Exotic States of Matter | `exotic_states` | Supercritical fluid → Liquid crystal → Graphene → BEC & beyond |  |  |  |
| 1 | Elements, Compounds, and Mixtures | `matter_classification` | Element → Compound → Mixture → How to separate |  |  |  |
| 1 | The Phenomenon of Allotropy | `allotropes` | Same element, different forms → Diamond → Graphite → Fullerene |  |  |  |
| 1 | Solutions, Suspensions, and Colloids | `particle_size_comparison` | True solution → Colloid → Suspension |  |  |  |
| 1 | Solubility and Saturation | `solubility` | Unsaturated → Saturated → Excess settles | ✓ | ✓ |  |
| 2 | Early Atomic Theories | `dalton_model` | Indivisible sphere → Same element = same atoms → Different elements differ → Fixed combining ratios |  |  |  |
| 2 | Discovery of Electrons (Cathode Rays) | `thomson_model` | Cathode-ray tube → Beam deflects in fields → Electron identified → Plum-pudding atom |  |  |  |
| 2 | Discovery of Protons (Canal Rays) | `canal_ray_experiment` | Discharge tube setup → Rays appear behind cathode → Positive charge → Proton in hydrogen |  |  |  |
| 2 | Rutherford’s Atomic Model | `rutherford_model` | α particles aimed at foil → Most pass through → Some deflect → Rare ones bounce back |  |  |  |
| 2 | Bohr’s Atomic Model | `bohr_model` | Defined shells → Ground state → Excitation → Emission | ✓ | ✓ |  |
| 2 | Shells and Sub-shells | `electron_configuration` | K shell fills (2) → L shell fills (8) → M shell fills (2,8,8) → Build any element | ✓ | ✓ |  |
| 2 | Isotopes and Their Importance | `isotopes` | Same element → Different neutrons → Same chemistry → Different mass | ✓ |  |  |
| 3 | Why Atoms Form Chemical Bonds | `lewis_structure` | Valence electrons matter → Octet rule → Duplet for H/He → Share or transfer | ✓ |  |  |
| 3 | Ionic Bond | `ionic_bond` | Neutral atoms → Electron transfer → Lattice forms | ✓ |  |  |
| 3 | Covalent Bond | `covalent_bond` | Two atoms approach → Orbitals overlap → Shared pair → Single, double, triple | ✓ | ✓ |  |
| 3 | Coordinate Covalent Bond | `covalent_bond` | Donor lone pair → Acceptor proton → Bond formed | ✓ |  |  |
| 3 | Polar and Non-polar Covalent Bonds | `covalent_bond` | Equal sharing → Unequal sharing → Partial charges | ✓ | ✓ |  |
| 3 | Metallic Bond | `metallic_bond` | Lattice of M⁺ → Delocalised sea → Properties explained | ✓ |  |  |
| 3 | Intermolecular Forces | `intermolecular_forces` | Dipole-dipole → Hydrogen bonding → London forces |  |  |  |
| 4 | Atomic Mass and Formula Mass | `mole_concept` | Atomic mass → Reading the table → Formula mass | ✓ |  |  |
| 4 | Empirical and Molecular Formulas | `formula_derivation` | Start with % comp → Convert to moles → Smallest ratio → Empirical → molecular |  |  |  |
| 4 | The Mole Concept | `mole_concept` | 1 mole = N_A particles → Same count, different masses → Scaling with moles | ✓ | ✓ |  |
| 4 | Avogadro’s Number | `mole_concept` | The number → Same per mole → Mass varies | ✓ | ✓ |  |
| 4 | Molar Mass | `mole_concept` | Definition → Same value as formula mass → Calculating mass | ✓ | ✓ | explanation < 500 chars — verify facts |
| 4 | Chemical Equations | `balancing_equation` | Write the equation → Count atoms → Add coefficients → Balanced | ✓ |  |  |
| 5 | System, Surroundings, and Enthalpy | `exothermic_endothermic` | Define the system → Surroundings → Enthalpy change ΔH | ✓ |  |  |
| 5 | Exothermic and Endothermic Reactions | `exothermic_endothermic` | Exothermic → Surroundings warm → Endothermic → Surroundings cool |  |  |  |
| 5 | Bond Breaking and Formation | `bond_energy` | Break: energy in → Atoms separated → Form: energy out | ✓ |  |  |
| 5 | Activation Energy and Transition State | `energy_diagram` | Reactants line → Climb to transition state → Transition state → Drop to products | ✓ | ✓ |  |
| 5 | The Role of Catalysts | `energy_diagram` | Uncatalysed → Add catalyst → Lower hump → Faster reaction | ✓ | ✓ |  |
| 5 | Energetics in Living Organisms | `exothermic_endothermic` | Photosynthesis (endo) → Energy stored → Respiration (exo) |  |  |  |
| 6 | Reversible and Irreversible Reactions | `reversible_reaction` | Irreversible → Reversible → Forward direction → Reverse direction |  |  |  |
| 6 | Chemical and Dynamic Equilibrium | `dynamic_equilibrium` | Forward dominates → Reverse rate climbs → Rates equal → Dynamic, not static |  |  |  |
| 6 | Reversible Physical Changes | `melting_freezing` | Solid lattice → Heat added → melts → Cool back → refreezes → Reversible cycle |  | ✓ |  |
| 6 | Factors Affecting Equilibrium | `le_chatelier` | Add reactant → Remove product → Change T or P → Catalyst | ✓ | ✓ |  |
| 6 | Industrial Application: The Haber Process | `le_chatelier` | The equation → High pressure → Compromise T → Remove ammonia | ✓ | ✓ |  |
| 6 | Chapter Summary: Equilibria | `dynamic_equilibrium` | Reversibility → Dynamic equilibrium → Le Chatelier → Industry |  |  |  |
| 7 | Introduction to Acids and Bases | `ph_scale` | Acidic → Basic → pH scale | ✓ | ✓ |  |
| 7 | Classification and Sources of Acids | `acid_strength` | Mineral acids → Organic acids → Strong vs weak |  |  |  |
| 7 | Understanding Bases and Alkalis | `ph_scale` | Base defined → Alkali = soluble base → pH 8–14 region |  | ✓ |  |
| 7 | The Arrhenius Concept of Acids and Bases | `proton_transfer` | Acid releases H⁺ → Base releases OH⁻ → Limitation | ✓ |  |  |
| 7 | Role of Water and Hydronium Ions | `proton_transfer` | Bare H⁺ → Water accepts → Hydronium formed | ✓ |  |  |
| 7 | Neutralization Reactions | `neutralization` | H⁺ and OH⁻ → Pairing → Spectators left | ✓ |  |  |
| 7 | Indicators and Uses of Acids | `indicator_change` | Litmus → Phenolphthalein → Methyl orange |  | ✓ |  |
| 8 | Historical Development of the Periodic Table | `periodic_table_interactive` | Newlands' octaves → Mendeleev's table (1869) → Predictions filled in → Modern arrangement |  |  |  |
| 8 | The Modern Periodic Law | `periodic_table_interactive` | Order by Z → Rows = periods → Columns = groups | ✓ |  |  |
| 8 | Structure of the Modern Periodic Table | `periodic_table_interactive` | 7 periods, 18 groups → Blocks: s, p, d, f → Metals → non-metals → Lanthanides & actinides |  |  |  |
| 8 | Atomic Size and Radius | `periodic_trend` | Definition → Across a period → Down a group | ✓ | ✓ |  |
| 8 | Ionization Energy | `periodic_trend` | Definition → Across period → Down group | ✓ | ✓ |  |
| 8 | Electron Affinity and Electronegativity | `periodic_trend` | Electron affinity → Electronegativity → Trends | ✓ | ✓ |  |
| 9 | Introduction to Group Trends | `periodic_trend` | Shared valence → Similar chemistry → Reactivity gradient |  | ✓ |  |
| 9 | Group 1: The Alkali Metals | `group_properties` | One valence electron → Form +1 ions → React with water → Reactivity grows | ✓ | ✓ |  |
| 9 | Group 2: The Alkaline Earth Metals | `group_properties` | Two valence electrons → Form +2 ions → React with acids |  | ✓ |  |
| 9 | Group 17: The Halogens | `group_properties` | F, Cl, Br, I → 7 valence electrons → Form −1 ions → Reactivity drops down | ✓ | ✓ |  |
| 9 | Group 18: The Noble Gases | `group_properties` | Full outer shell → Chemically inert → Applications |  | ✓ |  |
| 9 | Transition Elements | `group_properties` | d-block → Variable oxidation states → Coloured compounds → Catalysts and alloys |  |  |  |
| 10 | Introduction to Environmental Chemistry | `concept_map` | Scope → Pollutants enter → Impacts |  |  |  |
| 10 | Segments of the Atmosphere | `atmosphere_layers` | Troposphere → Stratosphere → Higher layers |  |  |  |
| 10 | Air Pollutants: CO and CO2 | `greenhouse_effect` | Incomplete combustion → CO toxicity → CO₂ and warming |  | ✓ |  |
| 10 | Greenhouse Effect and Global Warming | `greenhouse_effect` | Sunlight enters → Earth re-emits IR → GHGs trap IR → More GHGs → warming | ✓ | ✓ |  |
| 10 | Acid Rain and its Effects | `acid_rain` | Pollutants emitted → React in atmosphere → Acid falls → Damage spreads | ✓ | ✓ |  |
| 10 | Ozone Depletion | `ozone_layer` | Ozone absorbs UV → CFCs rise → Cl radical formed → Chain destruction | ✓ | ✓ |  |
| 11 | Introduction to Organic Chemistry and Hydrocarbons | `hydrocarbon_chain` | Carbon's 4 bonds → Just C and H → Chains and branches |  | ✓ |  |
| 11 | Classification of Hydrocarbons | `alkane_alkene_alkyne` | Saturated alkanes → Alkenes (C=C) → Alkynes (C≡C) → Aromatic ring | ✓ | ✓ |  |
| 11 | Alkanes: Saturated Hydrocarbons | `hydrocarbon_chain` | Single bonds only → Methane to butane → Stable but flammable | ✓ | ✓ |  |
| 11 | Alkenes and Alkynes: Unsaturated Hydrocarbons | `alkane_alkene_alkyne` | Ethane (single) → Ethene (double) → Ethyne (triple) |  | ✓ | explanation < 500 chars — verify facts |
| 11 | Sources of Hydrocarbons: Coal and Natural Gas | `fossil_fuels` | Coal → Petroleum → Natural gas → Non-renewable |  |  |  |
| 11 | Industrial Importance and Catalysis | `energy_diagram` | Uncatalysed → Add catalyst → Faster, cheaper |  | ✓ |  |
| 12 | The Scientific Method | `scientific_method_flow` | Observe → Hypothesise → Experiment → Analyse & conclude |  |  |  |
| 12 | Qualitative and Quantitative Observations | — (no animation) | — |  |  | No §4 fit — ships with key_points + real-life only |
| 12 | Experimental Variables | `data_plotting` | Identify variables → Plot points → Look for trend | ✓ |  |  |
| 12 | Organizing Data into Tables | — (no animation) | — |  |  | No §4 fit — ships with key_points + real-life only |
| 12 | Graphing Scientific Data | `data_plotting` | Plot points → Best-fit line → Read the relationship |  |  |  |
| 12 | Analyzing Trends and Drawing Conclusions | `data_plotting` | Inspect points → Fit a line → Interpret slope → Conclude |  |  |  |
| 13 | Introduction to the Chemistry Laboratory | `apparatus_setup` | Safety gear → Basic apparatus → Procedure habits |  |  |  |
| 13 | Common Laboratory Apparatus | `apparatus_setup` | Stand & clamp → Burner & tripod → Volumetric kit |  |  |  |
| 13 | The Process of Filtration | `filtration` | Fold filter paper → Pour mixture → Filtrate & residue |  |  |  |
| 13 | Technique of Crystallization | `crystallization` | Hot saturated solution → Cool slowly → Crystals form |  |  |  |
| 13 | Testing Acids and Bases | `indicator_change` | Dip litmus → Drop phenolphthalein → Drop methyl orange |  | ✓ |  |
| 13 | Observation and Data Recording | — (no animation) | — |  |  | No §4 fit — ships with key_points + real-life only |

## Needs review

- **Ch 12.2 Qualitative and Quantitative Observations** — ships without animation. Three Ch 12/13 topics fall here: tabular data, observation practice, and qualitative/quantitative distinction don't map cleanly to any visual animation.
- **Ch 12.4 Organizing Data into Tables** — ships without animation. Three Ch 12/13 topics fall here: tabular data, observation practice, and qualitative/quantitative distinction don't map cleanly to any visual animation.
- **Ch 13.6 Observation and Data Recording** — ships without animation. Three Ch 12/13 topics fall here: tabular data, observation practice, and qualitative/quantitative distinction don't map cleanly to any visual animation.

## Summary
- **82** topics total
- **79** have a full animation (type + steps + key_points + real_life)
- **3** ship without animation (key_points + real_life only)
- **38** include a `formula` block
- **35** include interactive sliders
