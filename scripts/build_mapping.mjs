// Generates docs/chem_mapping.md from topics_raw.json + chapters_raw.json.
// Uses the §5 type catalog from the new spec, plus the 2 added types
// (reversible_reaction, ozone_layer). Topics with no clean §5 fit are
// listed as NO_FIT and will ship without animation_json (per §9 rule).

import fs from 'node:fs';

const chapters = JSON.parse(fs.readFileSync('./chapters_raw.json', 'utf8'));
const topics = JSON.parse(fs.readFileSync('./topics_raw.json', 'utf8'));

// ----------------------------------------------------------------------------
// Catalog of types ACTUALLY implemented in ChemistryTemplate.jsx RENDERERS map.
// §5 specified some types under different names; we use the existing names so
// the SQL and the renderer agree without renames.
// ----------------------------------------------------------------------------
const TYPES = new Set([
  // States / phase changes
  'states_particles', 'melting_freezing', 'evaporation_boiling', 'heating_curve', 'diffusion',
  'condensation', 'solubility',
  // Atomic
  'dalton_model', 'thomson_model', 'rutherford_model', 'bohr_model', 'electron_configuration',
  'isotopes', 'quantum_orbital', 'canal_ray_experiment',
  // Bonding
  'ionic_bond', 'covalent_bond', 'metallic_bond', 'lewis_structure', 'intermolecular_forces',
  // Stoichiometry
  'mole_concept', 'balancing_equation', 'limiting_reagent', 'formula_derivation',
  // Energetics
  'energy_diagram', 'exothermic_endothermic', 'bond_energy',
  // Equilibria
  'dynamic_equilibrium', 'le_chatelier', 'reversible_reaction',
  // Acid / base
  'proton_transfer', 'ph_scale', 'neutralization', 'indicator_change', 'acid_strength',
  // Periodic
  'periodic_trend', 'periodic_table_interactive',
  // Groups
  'group_properties', 'reactivity_series',
  // Environmental
  'greenhouse_effect', 'acid_rain', 'ozone_layer', 'water_pollution', 'atmosphere_layers',
  // Hydrocarbons
  'hydrocarbon_chain', 'alkane_alkene_alkyne', 'isomers', 'combustion_hydrocarbon', 'fossil_fuels',
  // Data / methods
  'data_plotting', 'scientific_method_flow',
  // Lab
  'apparatus_setup', 'titration', 'flame_test', 'filtration', 'crystallization',
  // Classification / overview
  'concept_map', 'exotic_states', 'matter_classification', 'allotropes', 'particle_size_comparison',
  // Sentinel for unmappable topics — will leave animation_json NULL
  'NO_FIT',
]);

// ----------------------------------------------------------------------------
// Per-topic mapping keyed by exact title. Each entry:
//   type:    one of TYPES
//   reason:  one sentence
//   steps:   3-5 step labels specific to the topic (drawn from explanation)
//   params:  optional template_params hint for the renderer
//   note:    only for NO_FIT — why no §5 type fits
// ----------------------------------------------------------------------------
const MAP = {
  // ── Ch 1 ───────────────────────────────────────────────────────────────────
  'Introduction to Chemistry and its Branches': {
    type: 'concept_map',
    reason: 'Branch fan-out diagram fits the taxonomy intro.',
    steps: ['What is chemistry', 'Physical chemistry', 'Organic chemistry', 'Biochemistry & applied branches'],
  },
  'Fundamental States of Matter': {
    type: 'states_particles',
    reason: 'Three-panel solid/liquid/gas particle behavior — canonical fit.',
    steps: ['Solid: tight lattice, small vibration', 'Liquid: loose, slow drift', 'Gas: wide spread, fast motion', 'Temperature drives the transition'],
    params: { interactive: true },
  },
  'Intermediate and Exotic States of Matter': {
    type: 'exotic_states',
    reason: 'Dedicated renderer covers supercritical fluid, liquid crystal, plasma, BEC.',
    steps: ['Supercritical fluid', 'Liquid crystal', 'Graphene & 2-D states', 'Plasma & BEC'],
  },
  'Elements, Compounds, and Mixtures': {
    type: 'matter_classification',
    reason: 'Dedicated 3-panel comparison renderer (element / compound / mixture).',
    steps: ['Element (one kind of atom)', 'Compound (fixed-ratio combination)', 'Mixture (physical blend)', 'How to separate each'],
  },
  'The Phenomenon of Allotropy': {
    type: 'allotropes',
    reason: 'Dedicated side-by-side lattice viewer for diamond / graphite / fullerene.',
    steps: ['Same element, different forms', 'Diamond (tetrahedral)', 'Graphite (layered hexagons)', 'Buckminsterfullerene C₆₀'],
  },
  'Solutions, Suspensions, and Colloids': {
    type: 'particle_size_comparison',
    reason: 'Dedicated renderer shows solute particles at three scales in three columns.',
    steps: ['True solution (smallest)', 'Colloid (intermediate)', 'Suspension (largest)', 'Filtration test distinguishes them'],
  },
  'Solubility and Saturation': {
    type: 'solubility',
    reason: 'Dedicated solubility renderer models dissolution + saturation + temperature.',
    steps: ['Unsaturated solution', 'Adding more solute', 'Saturation point reached', 'Excess settles at bottom'],
    params: { interactive: true },
  },

  // ── Ch 2 ───────────────────────────────────────────────────────────────────
  'Early Atomic Theories': {
    type: 'dalton_model',
    reason: 'Dalton\'s indivisible-sphere postulates — exact match.',
    steps: ['Indivisible solid sphere', 'Same element = same atoms', 'Different elements = different atoms', 'Combine in fixed whole-number ratios'],
  },
  'Discovery of Electrons (Cathode Rays)': {
    type: 'thomson_model',
    reason: 'Cathode-ray tube + plum-pudding atom — exact match.',
    steps: ['Cathode-ray tube setup', 'Beam deflected by field', 'Negative charge identified', 'Plum-pudding atom proposed'],
  },
  'Discovery of Protons (Canal Rays)': {
    type: 'canal_ray_experiment',
    reason: 'Dedicated renderer models the perforated-cathode setup and the reversed ray direction.',
    steps: ['Perforated cathode in discharge tube', 'Canal rays emerge behind cathode', 'Rays carry positive charge', 'Proton identified (H₂ gas)'],
  },
  'Rutherford’s Atomic Model': {
    type: 'rutherford_model',
    reason: 'Gold-foil α-scattering — exact match.',
    steps: ['α particles aimed at foil', 'Most pass straight through', 'Some deflect at angles', 'Rare ones bounce back — dense nucleus'],
  },
  'Bohr’s Atomic Model': {
    type: 'bohr_model',
    reason: 'Quantized shells, excitation, emission — exact match.',
    steps: ['Defined shells K, L, M', 'Ground state in inner shell', 'Excitation: electron jumps out', 'Emission: drops back, photon released'],
    params: { initialElement: 'H', interactive: true },
  },
  'Shells and Sub-shells': {
    type: 'electron_configuration',
    reason: 'K(2)/L(8)/M(8) shell filling — exact match.',
    steps: ['K shell fills (2)', 'L shell fills (8)', 'M shell fills (8 in s,p for Z≤20)', 'Build any element via Z slider'],
    params: { interactive: true },
  },
  'Isotopes and Their Importance': {
    type: 'isotopes',
    reason: 'Same Z, different N — exact match.',
    steps: ['Carbon-12 (6p, 6n)', 'Carbon-13 (6p, 7n)', 'Carbon-14 (6p, 8n)', 'Same chemistry, different mass'],
  },

  // ── Ch 3 ───────────────────────────────────────────────────────────────────
  'Why Atoms Form Chemical Bonds': {
    type: 'lewis_structure',
    reason: 'Octet/duplet rules — Lewis dot makes valence count tangible.',
    steps: ['Valence electrons matter', 'Octet rule: 8 = stable', 'Duplet for H/He', 'Share or transfer to reach octet'],
  },
  'Ionic Bond': {
    type: 'ionic_bond',
    reason: 'Electron transfer + lattice formation — exact match.',
    steps: ['Neutral Na and Cl', 'Na donates electron to Cl', 'Na⁺ and Cl⁻ formed', 'Lattice crystallizes'],
  },
  'Covalent Bond': {
    type: 'covalent_bond',
    reason: 'Shared electron pairs (single/double/triple) — exact match.',
    steps: ['Two atoms approach', 'Outer orbitals overlap', 'Shared pair forms (H₂)', 'Double (O₂), triple (N₂)'],
    params: { bondOrder: 1, interactive: true },
  },
  'Coordinate Covalent Bond': {
    type: 'covalent_bond',
    reason: 'Dative bond variant — one atom donates both electrons.',
    steps: ['Donor has lone pair (NH₃)', 'Acceptor has empty orbital (H⁺)', 'Both electrons shared via arrow', 'NH₄⁺ formed'],
    params: { bondOrder: 1 },
  },
  'Polar and Non-polar Covalent Bonds': {
    type: 'covalent_bond',
    reason: 'Stretches covalent_bond to show unequal sharing (electronegativity).',
    steps: ['H₂: equal sharing (non-polar)', 'HCl: Cl pulls harder (polar)', 'Partial charges δ⁺/δ⁻ appear', 'Dipole arrow displayed'],
    params: { bondOrder: 1, polar: true },
  },
  'Metallic Bond': {
    type: 'metallic_bond',
    reason: 'Sea of delocalized electrons over fixed +ions — exact match.',
    steps: ['Lattice of M⁺ ions', 'Electrons delocalize', 'Sea flows freely', 'Explains conduction & malleability'],
  },
  'Intermolecular Forces': {
    type: 'intermolecular_forces',
    reason: 'Dedicated renderer with dashed inter-molecular attractive lines.',
    steps: ['Dipole-dipole attraction', 'Hydrogen bonding (H₂O)', 'London dispersion', 'Comparison of strengths'],
  },

  // ── Ch 4 ───────────────────────────────────────────────────────────────────
  'Atomic Mass and Formula Mass': {
    type: 'mole_concept',
    reason: 'Formula mass = sum of atomic masses — mole_concept shows mass per substance.',
    steps: ['Atomic mass in amu', 'Read from periodic table', 'Sum atoms for formula mass', 'Example: H₂O = 18'],
  },
  'Empirical and Molecular Formulas': {
    type: 'formula_derivation',
    reason: 'Dedicated renderer walks the % composition → empirical → molecular flow.',
    steps: ['% composition given', 'Convert to moles', 'Smallest whole-number ratio = empirical', 'Multiply for molecular formula'],
  },
  'The Mole Concept': {
    type: 'mole_concept',
    reason: 'Three containers, 1 mole each — exact match.',
    steps: ['1 mol C = 12 g', '1 mol H₂O = 18 g', '1 mol CO₂ = 44 g', 'All contain 6.022×10²³ particles'],
    params: { interactive: true },
  },
  'Avogadro’s Number': {
    type: 'mole_concept',
    reason: 'N_A is the count behind the mole — mole_concept already shows this.',
    steps: ['6.022×10²³ particles', '1 mole = N_A particles', 'Mass varies, count fixed', 'Demonstration across substances'],
    params: { interactive: true },
  },
  'Molar Mass': {
    type: 'mole_concept',
    reason: 'Mass per mole — same visualization, moles slider drives mass.',
    steps: ['Molar mass = formula mass in g/mol', 'Mass varies by substance', 'Count stays N_A', 'mass = moles × M'],
    params: { interactive: true },
  },
  'Chemical Equations': {
    type: 'balancing_equation',
    reason: 'Equation balancing & atom counting — exact match.',
    steps: ['Unbalanced equation', 'Count atoms each side', 'Add coefficients', 'Balanced — atoms conserved'],
  },

  // ── Ch 5 ───────────────────────────────────────────────────────────────────
  'System, Surroundings, and Enthalpy': {
    type: 'exothermic_endothermic',
    reason: 'System vs surroundings + ΔH heat flow — beaker-with-arrows fits.',
    steps: ['Define system (beaker)', 'Surroundings everywhere else', 'ΔH = heat exchanged', 'Sign indicates direction'],
  },
  'Exothermic and Endothermic Reactions': {
    type: 'exothermic_endothermic',
    reason: 'Heat radiates out vs in — exact match.',
    steps: ['Exo: heat released, ΔH<0', 'Surroundings warm', 'Endo: heat absorbed, ΔH>0', 'Surroundings cool'],
  },
  'Bond Breaking and Formation': {
    type: 'bond_energy',
    reason: 'Energy in to break, out to form — exact match.',
    steps: ['Break: energy absorbed', 'Atoms separate', 'New bond forms', 'Net = energy released or absorbed'],
  },
  'Activation Energy and Transition State': {
    type: 'energy_diagram',
    reason: 'Reaction coordinate hump — exact match.',
    steps: ['Reactants line', 'Climb to transition state', 'Activation energy E_a', 'Drop to products (ΔH)'],
    params: { interactive: true },
  },
  'The Role of Catalysts': {
    type: 'energy_diagram',
    reason: 'Catalyst toggle lowers the hump — same renderer.',
    steps: ['Uncatalysed pathway', 'Add catalyst', 'Lower-energy transition state', 'Faster reaction, ΔH unchanged'],
    params: { catalyst: false, interactive: true },
  },
  'Energetics in Living Organisms': {
    type: 'exothermic_endothermic',
    reason: 'Photosynthesis (endo) vs respiration (exo) — two-beaker frame fits.',
    steps: ['Photosynthesis absorbs light', 'Glucose stored', 'Respiration releases energy', 'ATP powers the cell'],
  },

  // ── Ch 6 ───────────────────────────────────────────────────────────────────
  'Reversible and Irreversible Reactions': {
    type: 'reversible_reaction',
    reason: 'Forward/reverse alternation with ⇌ — exact match (added type).',
    steps: ['Irreversible: → only', 'Reversible: ⇌ symbol', 'Forward direction', 'Reverse direction'],
  },
  'Chemical and Dynamic Equilibrium': {
    type: 'dynamic_equilibrium',
    reason: 'Equal forward & reverse rates — exact match.',
    steps: ['Forward rate high initially', 'Reverse climbs as product builds', 'Rates equal — equilibrium', 'Particles still convert both ways'],
  },
  'Reversible Physical Changes': {
    type: 'melting_freezing',
    reason: 'Melting/freezing as reversible physical change — exact match.',
    steps: ['Solid lattice', 'Heat: lattice loosens, melts', 'Cool: refreezes', 'Reversible cycle'],
    params: { interactive: true },
  },
  'Factors Affecting Equilibrium': {
    type: 'le_chatelier',
    reason: 'Le Chatelier\'s principle — exact match.',
    steps: ['Add reactant → shift right', 'Remove product → shift right', 'T change favors exo/endo', 'P change favors fewer-mol side'],
    params: { interactive: true },
  },
  'Industrial Application: The Haber Process': {
    type: 'le_chatelier',
    reason: 'Canonical Haber example uses Le Chatelier (T, P, catalyst).',
    steps: ['N₂ + 3H₂ ⇌ 2NH₃', 'High P favors NH₃ (fewer moles)', 'Lower T favors NH₃ (exo) but slow', 'Fe catalyst speeds reaction'],
    params: { interactive: true },
  },
  'Chapter Summary: Equilibria': {
    type: 'dynamic_equilibrium',
    reason: 'Most representative single visual for the recap.',
    steps: ['Reversibility recap', 'Dynamic equilibrium', 'Le Chatelier overview', 'Industrial relevance'],
  },

  // ── Ch 7 ───────────────────────────────────────────────────────────────────
  'Introduction to Acids and Bases': {
    type: 'ph_scale',
    reason: 'pH-scale strip anchors the intro visually.',
    steps: ['Sour → blue litmus red', 'Bitter → red litmus blue', 'pH scale 0–14', 'Common examples placed on scale'],
    params: { interactive: true },
  },
  'Classification and Sources of Acids': {
    type: 'acid_strength',
    reason: 'Strong vs weak dissociation — beaker comparison fits.',
    steps: ['Mineral acids: HCl, H₂SO₄', 'Organic acids: CH₃COOH', 'Strong = full dissociation', 'Weak = partial dissociation'],
  },
  'Understanding Bases and Alkalis': {
    type: 'ph_scale',
    reason: 'Bases sit on 7–14 side of the pH scale.',
    steps: ['Bases accept H⁺', 'Alkalis = soluble bases', 'NaOH vs Mg(OH)₂', 'pH 8–14 region'],
    params: { interactive: true, range: 'base' },
  },
  'The Arrhenius Concept of Acids and Bases': {
    type: 'proton_transfer',
    reason: 'Acid → H⁺ in water — proton-transfer animation shows H⁺ leaving HA.',
    steps: ['Acid → H⁺ in water', 'Base → OH⁻ in water', 'Limited to aqueous solutions', 'Examples: HCl, NaOH'],
  },
  'Role of Water and Hydronium Ions': {
    type: 'proton_transfer',
    reason: 'H⁺ + H₂O → H₃O⁺ — exact match.',
    steps: ['Bare H⁺ too reactive', 'Water lone pair accepts', 'H₃O⁺ hydronium formed', '[H₃O⁺] = acid strength'],
  },
  'Neutralization Reactions': {
    type: 'neutralization',
    reason: 'H⁺ + OH⁻ → H₂O + spectator salt — exact match.',
    steps: ['H⁺ from acid, OH⁻ from base', 'They pair as H₂O', 'Na⁺, Cl⁻ remain (spectators)', 'NaCl salt formed'],
  },
  'Indicators and Uses of Acids': {
    type: 'indicator_change',
    reason: 'Litmus/phenolphthalein/methyl orange color change — exact match.',
    steps: ['Litmus: red ↔ blue', 'Phenolphthalein: colourless ↔ pink', 'Methyl orange: red ↔ yellow', 'Universal indicator strip'],
    params: { interactive: true },
  },

  // ── Ch 8 ───────────────────────────────────────────────────────────────────
  'Historical Development of the Periodic Table': {
    type: 'periodic_table_interactive',
    reason: 'Final modern table anchors the historical narrative.',
    steps: ['Newlands\' octaves', 'Mendeleev\'s table (1869)', 'Gaps predicted then filled', 'Moseley re-orders by Z'],
  },
  'The Modern Periodic Law': {
    type: 'periodic_table_interactive',
    reason: 'Properties as periodic functions of Z — best shown on the live table.',
    steps: ['Arranged by atomic number Z', 'Periods = rows, groups = cols', 'Periodicity of properties', 'Click element for details'],
  },
  'Structure of the Modern Periodic Table': {
    type: 'periodic_table_interactive',
    reason: 'Full 18×7 grid is the topic.',
    steps: ['7 periods, 18 groups', 's/p/d/f blocks', 'Metals vs non-metals vs metalloids', 'Lanthanides & actinides'],
  },
  'Atomic Size and Radius': {
    type: 'periodic_trend',
    reason: 'Radius decreases across, increases down — periodic_trends with trend=radius.',
    steps: ['Radius defined (half bonded distance)', 'Decreases across period', 'Increases down group', 'Nuclear charge vs shells'],
    params: { trend: 'radius', interactive: true },
  },
  'Ionization Energy': {
    type: 'periodic_trend',
    reason: 'IE increases across, decreases down — periodic_trends with trend=ie.',
    steps: ['Energy to remove outer e⁻', 'Increases across period', 'Decreases down group', '1st < 2nd < 3rd IE'],
    params: { trend: 'ie', interactive: true },
  },
  'Electron Affinity and Electronegativity': {
    type: 'periodic_trend',
    reason: 'Both increase across, decrease down — periodic_trends with trend=en.',
    steps: ['EA: energy released gaining e⁻', 'EN: pull on shared pair', 'Both increase across, decrease down', 'F most electronegative'],
    params: { trend: 'en', interactive: true },
  },

  // ── Ch 9 ───────────────────────────────────────────────────────────────────
  'Introduction to Group Trends': {
    type: 'periodic_trend',
    reason: 'Intro frames the down-group reactivity trend.',
    steps: ['Same valence electron count', 'Common chemistry per group', 'Reactivity changes down', 'Setup for Groups 1, 2, 17, 18'],
    params: { trend: 'metallic', interactive: true },
  },
  'Group 1: The Alkali Metals': {
    type: 'group_properties',
    reason: 'Alkali metals + water reactivity — exact match.',
    steps: ['Li, Na, K, Rb, Cs', 'One valence electron', 'Reactivity ↑ down group', 'Vigorous reaction with water → H₂'],
    params: { group: '1', interactive: true },
  },
  'Group 2: The Alkaline Earth Metals': {
    type: 'group_properties',
    reason: 'Group 2 already supported in renderGroupProperties (verified in Step 3 audit).',
    steps: ['Be, Mg, Ca, Sr, Ba', 'Two valence electrons', 'Less reactive than Group 1', 'Reactivity ↑ down group'],
    params: { group: 2, interactive: true },
  },
  'Group 17: The Halogens': {
    type: 'group_properties',
    reason: 'Halogens F/Cl/Br/I — exact match.',
    steps: ['F (gas), Cl (gas), Br (liquid), I (solid)', '7 valence electrons', 'Reactivity ↓ down group', 'Diatomic molecules'],
    params: { group: '17', interactive: true },
  },
  'Group 18: The Noble Gases': {
    type: 'group_properties',
    reason: 'Noble-gas inertness — exact match.',
    steps: ['He, Ne, Ar, Kr, Xe', 'Full outer shell (octet)', 'Chemically inert', 'Uses: lighting, balloons, lasers'],
    params: { group: '18' },
  },
  'Transition Elements': {
    type: 'group_properties',
    reason: 'd-block variant added to group_properties renderer in Step 3.',
    steps: ['d-block in periodic table', 'Variable oxidation states', 'Coloured compounds (Cu²⁺, KMnO₄)', 'Catalytic activity (Fe, Ni, Pt)'],
    params: { group: 'd' },
  },

  // ── Ch 10 ──────────────────────────────────────────────────────────────────
  'Introduction to Environmental Chemistry': {
    type: 'concept_map',
    reason: 'Branch fan-out diagram covers the scope (atmosphere / hydrosphere / lithosphere).',
    steps: ['What environmental chemistry studies', 'Atmosphere, hydrosphere, lithosphere', 'Pollutants impact each', 'Why it matters'],
  },
  'Segments of the Atmosphere': {
    type: 'atmosphere_layers',
    reason: 'Dedicated stacked-band renderer for the layered atmosphere.',
    steps: ['Troposphere (0–12 km)', 'Stratosphere (12–50 km, ozone)', 'Mesosphere (50–80 km)', 'Thermosphere & exosphere'],
  },
  'Air Pollutants: CO and CO2': {
    type: 'greenhouse_effect',
    reason: 'CO₂ is the canonical GHG; CO toxicity covered in explanation text.',
    steps: ['CO from incomplete combustion', 'CO binds haemoglobin (toxic)', 'CO₂ from complete combustion', 'CO₂ traps IR (greenhouse)'],
    params: { interactive: true },
  },
  'Greenhouse Effect and Global Warming': {
    type: 'greenhouse_effect',
    reason: 'Exact match — sun in, IR out, GHGs trap.',
    steps: ['Sunlight (visible) enters', 'Earth re-emits as IR', 'CO₂/CH₄ trap IR', 'Higher GHG → more warming'],
    params: { interactive: true },
  },
  'Acid Rain and its Effects': {
    type: 'acid_rain',
    reason: 'SO₂/NO₂ → H₂SO₄/HNO₃ droplets — exact match.',
    steps: ['Factories emit SO₂, NOx', 'React with water in clouds', 'H₂SO₄/HNO₃ droplets', 'Fall on plants/buildings/lakes'],
    params: { interactive: true },
  },
  'Ozone Depletion': {
    type: 'ozone_layer',
    reason: 'CFC + O₃ chain — exact match (added type).',
    steps: ['O₃ absorbs UV', 'CFCs rise to stratosphere', 'UV breaks CFC → Cl radical', 'Cl destroys O₃ catalytically'],
    params: { interactive: true },
  },

  // ── Ch 11 ──────────────────────────────────────────────────────────────────
  'Introduction to Organic Chemistry and Hydrocarbons': {
    type: 'hydrocarbon_chain',
    reason: 'C–C/C–H chains — hydrocarbon_chain builds methane → butane.',
    steps: ['Carbon has 4 bonds', 'Methane (CH₄)', 'Ethane, propane, butane', 'Only C and H atoms'],
    params: { interactive: true },
  },
  'Classification of Hydrocarbons': {
    type: 'alkane_alkene_alkyne',
    reason: 'Saturated vs unsaturated comparison — exact match.',
    steps: ['Alkanes: single bonds', 'Alkenes: one C=C', 'Alkynes: one C≡C', 'Aromatic ring (benzene)'],
  },
  'Alkanes: Saturated Hydrocarbons': {
    type: 'hydrocarbon_chain',
    reason: 'Building successive alkanes — exact match.',
    steps: ['CₙH₂ₙ₊₂ general formula', 'Methane, ethane, propane', 'All single bonds', 'Combustion is main reaction'],
    params: { interactive: true },
  },
  'Alkenes and Alkynes: Unsaturated Hydrocarbons': {
    type: 'alkane_alkene_alkyne',
    reason: 'Single/double/triple side-by-side — exact match.',
    steps: ['Ethane: single bond', 'Ethene: C=C double', 'Ethyne: C≡C triple', 'Addition reactions characterize'],
    params: { interactive: true },
  },
  'Sources of Hydrocarbons: Coal and Natural Gas': {
    type: 'fossil_fuels',
    reason: 'Dedicated renderer for coal / natural gas / petroleum formation and extraction.',
    steps: ['Coal forms from ancient plants', 'Natural gas: methane underground', 'Petroleum → fractional distillation', 'Burning releases stored energy'],
  },
  'Industrial Importance and Catalysis': {
    type: 'energy_diagram',
    reason: 'Catalyst toggle covers cracking/hydrogenation industrial use.',
    steps: ['Uncatalysed pathway', 'Add catalyst (Ni, Pt)', 'Lower Ea, faster reaction', 'Industrial throughput improves'],
    params: { catalyst: false, interactive: true },
  },

  // ── Ch 12 ──────────────────────────────────────────────────────────────────
  'The Scientific Method': {
    type: 'scientific_method_flow',
    reason: 'Dedicated flowchart renderer for the observe→hypothesize→experiment→conclude cycle.',
    steps: ['Observation', 'Hypothesis', 'Experiment', 'Analysis & conclusion'],
  },
  'Qualitative and Quantitative Observations': {
    type: 'NO_FIT',
    reason: 'Two-column taxonomy — no §5 type.',
    steps: [],
    note: 'Categorical contrast, not an animation. Ship without animation.',
  },
  'Experimental Variables': {
    type: 'data_plotting',
    reason: 'IV (x) vs DV (y) maps directly to plot axes.',
    steps: ['Identify IV, DV, controls', 'Plot points as (IV, DV)', 'Trend line reveals relationship', 'Slope = rate of change'],
  },
  'Organizing Data into Tables': {
    type: 'NO_FIT',
    reason: 'Static table layout — no §5 type.',
    steps: [],
    note: 'Best served by HTML table on the topic page, not animation. Ship without animation.',
  },
  'Graphing Scientific Data': {
    type: 'data_plotting',
    reason: 'Points appear, best-fit line drawn — exact match.',
    steps: ['Plot points from data', 'Draw best-fit line', 'Identify outliers', 'Read the trend'],
  },
  'Analyzing Trends and Drawing Conclusions': {
    type: 'data_plotting',
    reason: 'Best-fit + interpretation — exact match.',
    steps: ['Inspect plotted data', 'Fit a line', 'Interpret slope', 'Conclude from data'],
  },

  // ── Ch 13 ──────────────────────────────────────────────────────────────────
  'Introduction to the Chemistry Laboratory': {
    type: 'apparatus_setup',
    reason: 'Intro to lab equipment — animated assembly fits.',
    steps: ['Safety gear (goggles, coat)', 'Bunsen burner & tripod', 'Beakers, flasks, test tubes', 'Stand, clamp, tongs'],
    params: { variant: 'titration' },
  },
  'Common Laboratory Apparatus': {
    type: 'apparatus_setup',
    reason: 'Animated assembly of common pieces — exact match.',
    steps: ['Stand, clamp, boss', 'Beaker, flask, test tube', 'Bunsen + tripod', 'Burette + pipette'],
    params: { variant: 'titration' },
  },
  'The Process of Filtration': {
    type: 'apparatus_setup',
    reason: 'Funnel + filter paper + residue/filtrate — filtration variant.',
    steps: ['Fold filter paper into cone', 'Pour mixture slowly', 'Filtrate passes through', 'Residue stays on paper'],
    params: { variant: 'filtration' },
  },
  'Technique of Crystallization': {
    type: 'crystallization',
    reason: 'Dedicated renderer models crystal nucleation and growth from a saturated solution.',
    steps: ['Dissolve solute in hot solvent', 'Saturate the solution', 'Cool slowly', 'Crystals nucleate and grow'],
    params: { interactive: true },
  },
  'Testing Acids and Bases': {
    type: 'indicator_change',
    reason: 'Indicator color change — exact match.',
    steps: ['Dip litmus', 'Drop phenolphthalein', 'Drop methyl orange', 'Read combined result'],
    params: { interactive: true },
  },
  'Observation and Data Recording': {
    type: 'NO_FIT',
    reason: 'Note-taking practice — no §5 visual fits.',
    steps: [],
    note: 'Practice tips, not an animation. Ship without animation.',
  },
};

// ----------------------------------------------------------------------------
// Validate every topic is mapped and every type is in the catalog
// ----------------------------------------------------------------------------
const missing = topics.filter((t) => !MAP[t.title]);
if (missing.length) {
  console.error('Missing mappings for:', missing.map((t) => t.title));
  process.exit(1);
}
for (const [title, m] of Object.entries(MAP)) {
  if (!TYPES.has(m.type)) {
    console.error(`Unknown type "${m.type}" for "${title}"`);
    process.exit(1);
  }
}

// ----------------------------------------------------------------------------
// Render docs/chem_mapping.md
// ----------------------------------------------------------------------------
const byId = new Map(chapters.map((c) => [c.id, c]));
const byCh = new Map();
chapters.sort((a, b) => a.order_index - b.order_index).forEach((c) => byCh.set(c.order_index, []));
topics.forEach((t) => byCh.get(byId.get(t.chapter_id).order_index).push(t));
byCh.forEach((arr) => arr.sort((a, b) => a.order_index - b.order_index));

const out = [];
out.push('# Class 9 Chemistry — type mapping (§5 catalog)');
out.push('');
out.push('Generated by `scripts/build_mapping.mjs`. For each of the 82 topics, this assigns a §5 type (or `NO_FIT` if no clean match). Topics marked `NO_FIT` will ship with `animation_json = NULL` per §9 ("no fabricated chemistry").');
out.push('');
out.push('**Added types beyond §5 listing** (per Step 1 decision): `ozone_layer`, `reversible_reaction`.');
out.push('');

let typed = 0;
let noFit = 0;
const typeCounts = {};

for (let chOrder = 1; chOrder <= 13; chOrder++) {
  const arr = byCh.get(chOrder);
  const ch = chapters.find((c) => c.order_index === chOrder);
  out.push(`## Ch ${chOrder}. ${ch.title}`);
  out.push('');
  out.push('| # | Topic | Type | Reason | Steps |');
  out.push('|---|---|---|---|---|');
  for (const t of arr) {
    const m = MAP[t.title];
    const stepsCell = m.steps.length ? m.steps.map((s) => '• ' + s).join('<br>') : '—';
    const typeCell = m.type === 'NO_FIT' ? '**NO_FIT**' : '`' + m.type + '`';
    out.push(`| ${t.order_index} | ${t.title} | ${typeCell} | ${m.reason} | ${stepsCell} |`);
    if (m.type === 'NO_FIT') noFit++;
    else typed++;
    typeCounts[m.type] = (typeCounts[m.type] || 0) + 1;
  }
  out.push('');
  out.push('<details><summary>Topic UUIDs & template_params hints</summary>');
  out.push('');
  out.push('| # | Topic | topic_id | params hint | note |');
  out.push('|---|---|---|---|---|');
  for (const t of arr) {
    const m = MAP[t.title];
    const paramsCell = m.params ? '`' + JSON.stringify(m.params) + '`' : '—';
    const noteCell = m.note ? m.note : '';
    out.push(`| ${t.order_index} | ${t.title} | \`${t.id}\` | ${paramsCell} | ${noteCell} |`);
  }
  out.push('');
  out.push('</details>');
  out.push('');
}

out.push('---');
out.push('');
out.push('## Summary');
out.push('');
out.push(`- Topics with a §5 type: **${typed} / ${topics.length}**`);
out.push(`- Topics with \`NO_FIT\` (ship without animation): **${noFit} / ${topics.length}**`);
out.push('');
out.push('### Type usage counts');
out.push('');
out.push('| Type | Count |');
out.push('|---|---|');
const order = Object.entries(typeCounts).sort((a, b) => b[1] - a[1]);
for (const [k, v] of order) {
  if (k === 'NO_FIT') out.push(`| **NO_FIT** | ${v} |`);
  else out.push(`| \`${k}\` | ${v} |`);
}
out.push('');
out.push('### Step 3 follow-ups (resolved)');
out.push('');
out.push('All §5 types map cleanly to existing renderer names. Renames noted:');
out.push('');
out.push('| §5 name | Actual renderer |');
out.push('|---|---|');
out.push('| `electron_config` | `electron_configuration` |');
out.push('| `exo_endo` | `exothermic_endothermic` |');
out.push('| `periodic_interactive` | `periodic_table_interactive` |');
out.push('| `periodic_trends` | `periodic_trend` |');
out.push('| `phase_change` | `melting_freezing` |');
out.push('| `bond_types_organic` | `alkane_alkene_alkyne` |');
out.push('');
out.push('Renderer changes made in Step 3:');
out.push('- `renderGroupProperties`: added `"d"` variant (d-block, members Fe/Cu/Zn/Ag/Au) for Ch 9.6 Transition Elements. Group 2 was already supported.');
out.push('- `renderFlameTest`: added Sr, Ba, Fe (now 8 metals total).');
out.push('- `renderStatesParticles`: T slider now drives panel emphasis (<0 °C solid, 0–99 liquid, ≥100 gas).');
out.push('');

fs.writeFileSync('./docs/chem_mapping.md', out.join('\n'));
console.log('Wrote docs/chem_mapping.md');
console.log('Typed:', typed, '| NO_FIT:', noFit, '| Total:', topics.length);
