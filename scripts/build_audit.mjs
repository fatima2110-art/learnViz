// Generates docs/chem_class9_audit.md from topics_raw.json + chapters_raw.json.
// One-shot: rerun any time the per-topic mapping below is edited.

import fs from 'node:fs';

const chapters = JSON.parse(fs.readFileSync('./chapters_raw.json', 'utf8'));
const topics = JSON.parse(fs.readFileSync('./topics_raw.json', 'utf8'));

// ---------------------------------------------------------------------------
// Per-topic mapping. Keyed by topic title (exact). For each topic:
//   type:    proposed type from §4, or 'NEEDS_REVIEW'
//   reason:  one sentence
//   steps:   3-5 step labels
//   interactive: { use: bool, reason: string }
// Topics flagged NEEDS_REVIEW also have a `note` explaining the mismatch.
// ---------------------------------------------------------------------------
const MAP = {
  // ── Ch 1 ──────────────────────────────────────────────────────────────────
  'Introduction to Chemistry and its Branches': {
    type: 'NEEDS_REVIEW',
    reason: 'Pure taxonomy/intro content — no animateable mechanism in §4 fits.',
    note: 'Could be served by a new "concept_map" type that fans out chemistry branches; or stretch `periodic_table_interactive` as a "what chemists study" canvas. Recommend skipping animation OR adding a small visualization type.',
    steps: ['What is chemistry', 'Physical chemistry', 'Organic chemistry', 'Biochemistry & applied branches'],
    interactive: { use: false, reason: 'No variable quantity in this content.' },
  },
  'Fundamental States of Matter': {
    type: 'states_particles',
    reason: 'Topic directly describes solid/liquid/gas particle behavior — the canonical fit.',
    steps: ['Solid lattice', 'Liquid flow', 'Gas expansion', 'Compare all three'],
    interactive: { use: true, reason: 'Temperature slider drives the transition between states.' },
  },
  'Intermediate and Exotic States of Matter': {
    type: 'NEEDS_REVIEW',
    reason: 'Content covers supercritical fluids, liquid crystals, graphene — none modeled by `states_particles`.',
    note: 'Best handled by extending `states_particles` with extra panels (supercritical, plasma, BEC), or by adding a new `exotic_states` type. Flagging rather than mis-fitting.',
    steps: ['Plasma', 'Supercritical fluid', 'Liquid crystals', 'Graphene & BEC'],
    interactive: { use: false, reason: 'These states are categorical, not parametric.' },
  },
  'Elements, Compounds, and Mixtures': {
    type: 'NEEDS_REVIEW',
    reason: 'Three-way classification requires a side-by-side comparison view; §4 has no taxonomy renderer.',
    note: 'Could stretch `synthesis` (for elements→compound) but it would miss "mixture". Recommend adding a new `matter_classification` type, or use a generic 3-panel composite.',
    steps: ['Element (one kind of atom)', 'Compound (fixed-ratio combination)', 'Mixture (physical blend)', 'Separation comparison'],
    interactive: { use: false, reason: 'Categorical content, no quantity to vary.' },
  },
  'The Phenomenon of Allotropy': {
    type: 'NEEDS_REVIEW',
    reason: 'Carbon allotropes (diamond/graphite/fullerene) need 3-D lattice structures; §4 has no allotrope renderer.',
    note: 'Would benefit from a new `allotropes` type or a side-by-side lattice viewer. Stretching `metallic_bond` or `covalent_bond` would not capture the structural difference that is the whole point.',
    steps: ['Same element, different forms', 'Diamond (tetrahedral)', 'Graphite (layered hexagons)', 'Buckminster fullerene'],
    interactive: { use: false, reason: 'Categorical visualization, not parametric.' },
  },
  'Solutions, Suspensions, and Colloids': {
    type: 'NEEDS_REVIEW',
    reason: 'Particle-size comparison across three mixture types — no §4 type encodes this scale axis.',
    note: 'Recommend adding a `particle_size_comparison` type that draws solute particles at three scales in three columns.',
    steps: ['True solution (smallest)', 'Colloid (intermediate)', 'Suspension (largest)', 'Filtration test'],
    interactive: { use: false, reason: 'No continuous quantity, the variation is categorical.' },
  },
  'Solubility and Saturation': {
    type: 'NEEDS_REVIEW',
    reason: 'Solute dissolving + saturation curve is close to `diffusion` but adds a saturation cap that §4 does not model.',
    note: 'Could stretch `diffusion` with a temperature slider, but the saturation/excess-settling behavior would be missing. Recommend a new `solubility` type, or accept `diffusion` with caveat.',
    steps: ['Unsaturated solution', 'Adding more solute', 'Saturation point reached', 'Excess settles at bottom'],
    interactive: { use: true, reason: 'Temperature slider would drive how much solute dissolves before saturation.' },
  },

  // ── Ch 2 ──────────────────────────────────────────────────────────────────
  'Early Atomic Theories': {
    type: 'dalton_model',
    reason: 'Explanation centers on Dalton\'s indivisible-sphere postulates.',
    steps: ['Indivisible atom', 'Same element = same atoms', 'Different element = different atoms', 'Atoms combine in fixed ratios'],
    interactive: { use: false, reason: 'Historical theory snapshot, no variable.' },
  },
  'Discovery of Electrons (Cathode Rays)': {
    type: 'thomson_model',
    reason: 'Thomson\'s cathode-ray experiment + plum-pudding atom; `thomson_model` covers electron embedment naturally.',
    steps: ['Cathode-ray tube', 'Beam deflected by field', 'Negative charge identified', 'Plum-pudding atom proposed'],
    interactive: { use: false, reason: 'Discrete historical experiment.' },
  },
  'Discovery of Protons (Canal Rays)': {
    type: 'NEEDS_REVIEW',
    reason: 'Goldstein\'s perforated-cathode canal-ray apparatus has no direct §4 type.',
    note: 'Closest is `thomson_model` (similar discharge-tube setup) but visually wrong direction. Could add a `canal_ray_experiment` type or generalize `thomson_model` to two variants. Flagging for design call.',
    steps: ['Perforated cathode in discharge tube', 'Canal rays emerge behind cathode', 'Rays bear positive charge', 'Mass depends on gas (proton in H₂)'],
    interactive: { use: false, reason: 'Discrete historical experiment.' },
  },
  'Rutherford’s Atomic Model': {
    type: 'rutherford_model',
    reason: 'Exact match — gold-foil α-scattering experiment.',
    steps: ['α particles aimed at gold foil', 'Most pass straight through', 'Some deflect at angles', 'Few bounce back — dense nucleus'],
    interactive: { use: false, reason: 'Historical experiment, no parameter.' },
  },
  'Bohr’s Atomic Model': {
    type: 'bohr_model',
    reason: 'Exact match — quantized shells, excitation, emission.',
    steps: ['Nucleus with defined shells', 'Electrons fixed on K/L/M', 'Excitation: electron jumps out', 'Emission: electron drops, photon released'],
    interactive: { use: true, reason: 'Slider for which shell is excited (n=1→2, n=2→3, etc.) controls emission spectrum line shown.' },
  },
  'Shells and Sub-shells': {
    type: 'electron_configuration',
    reason: 'Shell-filling 2-8-8 progression is exactly what `electron_configuration` renders.',
    steps: ['K shell fills (2)', 'L shell fills (8)', 'M shell fills (8)', 'Build configuration for chosen Z'],
    interactive: { use: true, reason: 'Atomic-number slider (Z = 1–20) drives shell-filling animation.' },
  },
  'Isotopes and Their Importance': {
    type: 'isotopes',
    reason: 'Exact match — same Z, different N.',
    steps: ['Carbon-12 (6p, 6n)', 'Carbon-13 (6p, 7n)', 'Carbon-14 (6p, 8n)', 'Same chemistry, different mass'],
    interactive: { use: true, reason: 'Slider for neutron count shows mass number changing while element stays the same.' },
  },

  // ── Ch 3 ──────────────────────────────────────────────────────────────────
  'Why Atoms Form Chemical Bonds': {
    type: 'lewis_structure',
    reason: 'Topic centers on the octet/duplet rules — Lewis dot visualization makes valence count tangible.',
    steps: ['Valence electrons matter', 'Octet rule: 8 = stable', 'Duplet for H/He', 'Atoms share or transfer to reach octet'],
    interactive: { use: false, reason: 'Concept-level, no continuous parameter.' },
  },
  'Ionic Bond': {
    type: 'ionic_bond',
    reason: 'Exact match — electron transfer + lattice formation.',
    steps: ['Neutral Na and Cl', 'Na donates electron to Cl', 'Na⁺ and Cl⁻ formed', 'Lattice crystallizes'],
    interactive: { use: false, reason: 'Mechanism is fixed; no useful slider.' },
  },
  'Covalent Bond': {
    type: 'covalent_bond',
    reason: 'Exact match — shared-electron pairs (single/double/triple).',
    steps: ['Two atoms approach', 'Outer orbitals overlap', 'Single bond (H₂)', 'Double (O₂), triple (N₂)'],
    interactive: { use: true, reason: 'Slider for number of shared pairs (1–3) shows single → double → triple bonds.' },
  },
  'Coordinate Covalent Bond': {
    type: 'covalent_bond',
    reason: 'Dative bond is a covalent-bond variant — stretch `covalent_bond` by having one atom donate both electrons.',
    steps: ['Donor has lone pair', 'Acceptor has empty orbital', 'Both electrons shared, arrow drawn', 'NH₄⁺ example'],
    interactive: { use: false, reason: 'Variant illustration, no useful parameter.' },
  },
  'Polar and Non-polar Covalent Bonds': {
    type: 'covalent_bond',
    reason: 'Stretch `covalent_bond` to show unequal electron distribution between unlike atoms (electronegativity).',
    steps: ['H₂: equal sharing (non-polar)', 'HCl: Cl pulls harder (polar)', 'Partial charges δ⁺/δ⁻ appear', 'Dipole arrow displayed'],
    interactive: { use: true, reason: 'Slider for electronegativity difference (0–3) shifts the shared-pair position visually.' },
  },
  'Metallic Bond': {
    type: 'metallic_bond',
    reason: 'Exact match — sea of delocalized electrons over fixed positive ions.',
    steps: ['Lattice of positive ions', 'Electrons delocalize', 'Sea flows freely', 'Explains conduction & malleability'],
    interactive: { use: false, reason: 'Mechanism fixed; could add electron-density slider but not essential.' },
  },
  'Intermolecular Forces': {
    type: 'NEEDS_REVIEW',
    reason: 'Dipole-dipole, hydrogen bonding, van der Waals — §4 has no inter-molecular forces renderer.',
    note: 'Recommend adding an `intermolecular_forces` type: multiple molecules with dashed attractive lines that vary in strength. Stretching `covalent_bond` would conflate intra- and inter-molecular forces.',
    steps: ['Dipole-dipole attraction', 'Hydrogen bonding (H₂O)', 'London dispersion', 'Strength comparison'],
    interactive: { use: false, reason: 'Categorical force types.' },
  },

  // ── Ch 4 ──────────────────────────────────────────────────────────────────
  'Atomic Mass and Formula Mass': {
    type: 'mole_concept',
    reason: 'Formula mass is the sum of atomic masses — same scale that `mole_concept` already displays under each substance.',
    steps: ['Atomic mass (amu)', 'Reading from periodic table', 'Sum atoms for formula mass', 'Example: H₂O = 18'],
    interactive: { use: false, reason: 'Lookup-style content, slider not meaningful.' },
  },
  'Empirical and Molecular Formulas': {
    type: 'NEEDS_REVIEW',
    reason: 'Calculation-driven derivation from percent composition — closer to a worked-example panel than any §4 animation.',
    note: 'Could stretch `balancing_equation` (counting atoms on each side) but the workflow is different (ratio calculation, not coefficient adjustment). Recommend a new `formula_derivation` type or accept that this topic ships without animation.',
    steps: ['% composition given', 'Convert to moles', 'Smallest whole-number ratio = empirical', 'Multiply for molecular formula'],
    interactive: { use: false, reason: 'Worked example, not a continuous quantity.' },
  },
  'The Mole Concept': {
    type: 'mole_concept',
    reason: 'Exact match — 1 mole containers of different substances.',
    steps: ['1 mole of carbon = 12 g', '1 mole of water = 18 g', '1 mole of CO₂ = 44 g', 'Each contains 6.022×10²³ particles'],
    interactive: { use: true, reason: 'Slider for number of moles updates particle counts and masses live.' },
  },
  'Avogadro’s Number': {
    type: 'mole_concept',
    reason: 'Avogadro\'s number is the count behind the mole; `mole_concept` already centers on this.',
    steps: ['6.022×10²³ defined', '1 mole = N_A particles', 'Mass varies, count is fixed', 'Demonstration across substances'],
    interactive: { use: true, reason: 'Slider for moles scales the visible particle count.' },
  },
  'Molar Mass': {
    type: 'mole_concept',
    reason: 'Molar mass = grams per mole; identical visualization to `mole_concept`.',
    steps: ['Formula mass in g/mol', 'Mass varies by substance', 'Count stays at N_A', 'Mass = moles × molar mass'],
    interactive: { use: true, reason: 'Moles slider drives the displayed mass.' },
  },
  'Chemical Equations': {
    type: 'balancing_equation',
    reason: 'Exact match — equation balancing & atom counting.',
    steps: ['Unbalanced equation', 'Count atoms each side', 'Add coefficients', 'Balanced — atoms conserved'],
    interactive: { use: false, reason: 'Walkthrough, no parameter.' },
  },

  // ── Ch 5 ──────────────────────────────────────────────────────────────────
  'System, Surroundings, and Enthalpy': {
    type: 'exothermic_endothermic',
    reason: 'Topic defines system vs surroundings and heat flow ΔH — beaker-with-arrows visualization fits.',
    steps: ['System defined (beaker contents)', 'Surroundings everywhere else', 'Heat flow direction = sign of ΔH', 'Closed vs open systems'],
    interactive: { use: false, reason: 'Conceptual, no parameter.' },
  },
  'Exothermic and Endothermic Reactions': {
    type: 'exothermic_endothermic',
    reason: 'Exact match — heat radiates out vs in.',
    steps: ['Exothermic: heat released', 'Surroundings warm up', 'Endothermic: heat absorbed', 'Surroundings cool down'],
    interactive: { use: false, reason: 'Two-mode switch is in the steps, no continuous slider needed.' },
  },
  'Bond Breaking and Formation': {
    type: 'bond_energy',
    reason: 'Exact match — energy in to break, out when forming.',
    steps: ['Bond breaking absorbs energy', 'Atoms separate', 'New bond forms', 'Net = energy released or absorbed'],
    interactive: { use: false, reason: 'Mechanism is fixed.' },
  },
  'Activation Energy and Transition State': {
    type: 'energy_diagram',
    reason: 'Exact match — reaction coordinate hump.',
    steps: ['Reactants line', 'Climb to transition state', 'Activation energy E_a', 'Drop to products (ΔH)'],
    interactive: { use: true, reason: 'Slider for activation energy lets students see how hump height affects rate intuition.' },
  },
  'The Role of Catalysts': {
    type: 'energy_diagram',
    reason: 'Catalyst toggle is built into `energy_diagram` — drops the hump.',
    steps: ['Uncatalysed pathway', 'Catalyst added', 'Lower-energy transition state', 'Faster reaction, ΔH unchanged'],
    interactive: { use: true, reason: 'Toggle parameter switches between uncatalysed and catalysed hump.' },
  },
  'Energetics in Living Organisms': {
    type: 'exothermic_endothermic',
    reason: 'Photosynthesis (endo) vs respiration (exo) — two beakers framing fits.',
    steps: ['Photosynthesis absorbs light energy', 'Glucose stored', 'Respiration releases energy', 'ATP powers the cell'],
    interactive: { use: false, reason: 'Categorical contrast.' },
  },

  // ── Ch 6 ──────────────────────────────────────────────────────────────────
  'Reversible and Irreversible Reactions': {
    type: 'reversible_reaction',
    reason: 'Exact match — forward/reverse alternating.',
    steps: ['Irreversible: one direction only', 'Reversible: ⇌ arrow', 'Forward reaction', 'Reverse reaction'],
    interactive: { use: false, reason: 'Conceptual.' },
  },
  'Chemical and Dynamic Equilibrium': {
    type: 'dynamic_equilibrium',
    reason: 'Exact match — equal forward & reverse rates.',
    steps: ['Forward rate high initially', 'Reverse rate climbs', 'Rates become equal', 'Concentrations now constant'],
    interactive: { use: false, reason: 'Demonstration animation.' },
  },
  'Reversible Physical Changes': {
    type: 'melting_freezing',
    reason: 'Topic is melting/freezing/evaporation/condensation framed as reversible — `melting_freezing` captures the lattice ↔ liquid switch.',
    steps: ['Solid lattice', 'Heat added — melts to liquid', 'Cool back — refreezes', 'Reversible cycle'],
    interactive: { use: true, reason: 'Temperature slider drives between solid and liquid states.' },
  },
  'Factors Affecting Equilibrium': {
    type: 'le_chatelier',
    reason: 'Exact match — Le Chatelier\'s principle.',
    steps: ['Add reactant → shift right', 'Remove product → shift right', 'Increase T → exo/endo dependent', 'Increase P → fewer-mol side'],
    interactive: { use: true, reason: 'Sliders for [reactant], [product], T, P drive the rebalancing arrows.' },
  },
  'Industrial Application: The Haber Process': {
    type: 'le_chatelier',
    reason: 'Classic Haber example is the canonical use of Le Chatelier (T, P, catalyst trade-off).',
    steps: ['N₂ + 3H₂ ⇌ 2NH₃', 'High P favors NH₃ (fewer moles)', 'Lower T favors NH₃ (exo) — but slow', 'Catalyst chosen for balance'],
    interactive: { use: true, reason: 'Sliders for T and P show ammonia yield change.' },
  },
  'Chapter Summary: Equilibria': {
    type: 'dynamic_equilibrium',
    reason: 'Summary topic — the dynamic-equilibrium animation is the most representative single visual.',
    steps: ['Reversible reactions recap', 'Dynamic equilibrium', 'Le Chatelier overview', 'Industrial relevance'],
    interactive: { use: false, reason: 'Recap, no parameter needed.' },
  },

  // ── Ch 7 ──────────────────────────────────────────────────────────────────
  'Introduction to Acids and Bases': {
    type: 'ph_scale',
    reason: 'Pull pH-scale strip with example substances anchors the intro visually.',
    steps: ['Sour taste, blue litmus → red', 'Bitter, red litmus → blue', 'pH scale 0–14', 'Common examples'],
    interactive: { use: true, reason: 'pH slider lets students place common substances on the scale.' },
  },
  'Classification and Sources of Acids': {
    type: 'acid_strength',
    reason: 'Strong vs weak dissociation comparison fits — beaker with full vs partial ionization.',
    steps: ['Mineral acids: HCl, H₂SO₄', 'Organic acids: CH₃COOH', 'Strong = full dissociation', 'Weak = partial dissociation'],
    interactive: { use: false, reason: 'Categorical contrast.' },
  },
  'Understanding Bases and Alkalis': {
    type: 'ph_scale',
    reason: 'Bases live on the 7–14 side of the scale — `ph_scale` strip is the cleanest visual.',
    steps: ['Bases: OH⁻ acceptors of H⁺', 'Alkalis: soluble bases', 'NaOH vs Mg(OH)₂', 'pH 8–14 region'],
    interactive: { use: true, reason: 'pH slider sweeps through the alkaline region.' },
  },
  'The Arrhenius Concept of Acids and Bases': {
    type: 'proton_transfer',
    reason: 'Arrhenius defines acids by H⁺ release in water — proton-transfer animation shows H⁺ leaving the acid.',
    steps: ['Acid → H⁺ in water', 'Base → OH⁻ in water', 'Limitation: only aqueous solutions', 'Examples: HCl, NaOH'],
    interactive: { use: false, reason: 'Definition focused, no parameter.' },
  },
  'Role of Water and Hydronium Ions': {
    type: 'proton_transfer',
    reason: 'H⁺ transferring to H₂O to form H₃O⁺ is exactly the `proton_transfer` mechanism.',
    steps: ['H⁺ alone is bare proton', 'Water lone pair accepts', 'H₃O⁺ hydronium formed', 'Acid strength = H₃O⁺ concentration'],
    interactive: { use: false, reason: 'Mechanism is fixed.' },
  },
  'Neutralization Reactions': {
    type: 'neutralization',
    reason: 'Exact match — H⁺ + OH⁻ → H₂O, spectator ions form salt.',
    steps: ['H⁺ from acid, OH⁻ from base', 'They pair as H₂O', 'Spectator Na⁺, Cl⁻ remain', 'NaCl salt left behind'],
    interactive: { use: false, reason: 'Mechanism is fixed.' },
  },
  'Indicators and Uses of Acids': {
    type: 'indicator_change',
    reason: 'Exact match — litmus, phenolphthalein, methyl orange colour changes.',
    steps: ['Litmus: red ↔ blue', 'Phenolphthalein: colourless ↔ pink', 'Methyl orange: red ↔ yellow', 'Universal indicator strip'],
    interactive: { use: true, reason: 'pH slider drives all three indicator tubes simultaneously.' },
  },

  // ── Ch 8 ──────────────────────────────────────────────────────────────────
  'Historical Development of the Periodic Table': {
    type: 'periodic_table_interactive',
    reason: 'Showing the final modern table anchors the historical narrative.',
    steps: ['Newlands\' octaves', 'Mendeleev\'s periodic table (1869)', 'Gaps predicted, then filled', 'Modern arrangement by Z'],
    interactive: { use: false, reason: 'Historical narrative, no parameter.' },
  },
  'The Modern Periodic Law': {
    type: 'periodic_table_interactive',
    reason: 'Modern law (properties periodic with Z) is best illustrated on the live interactive table.',
    steps: ['Arranged by atomic number Z', 'Periods = rows, groups = columns', 'Periodicity of properties', 'Click element for details'],
    interactive: { use: false, reason: 'Browsing the table itself is the interaction.' },
  },
  'Structure of the Modern Periodic Table': {
    type: 'periodic_table_interactive',
    reason: 'The full 18×7 grid is the topic.',
    steps: ['7 periods, 18 groups', 's, p, d, f blocks', 'Metals vs non-metals vs metalloids', 'Lanthanides & actinides'],
    interactive: { use: false, reason: 'Browsing the table is the interaction.' },
  },
  'Atomic Size and Radius': {
    type: 'periodic_trend',
    reason: 'Exact match — radius decreases across period, increases down group.',
    steps: ['Atomic radius defined', 'Decreases across a period', 'Increases down a group', 'Why: nuclear charge vs shells'],
    interactive: { use: true, reason: 'Slider toggles between period-trend and group-trend; circle sizes scale accordingly.' },
  },
  'Ionization Energy': {
    type: 'periodic_trend',
    reason: 'Exact match — IE increases across, decreases down.',
    steps: ['Energy to remove outermost electron', 'Increases across a period', 'Decreases down a group', 'First, second, third IE'],
    interactive: { use: true, reason: 'Trend-direction slider; chosen element circle shows arrow magnitude.' },
  },
  'Electron Affinity and Electronegativity': {
    type: 'periodic_trend',
    reason: 'Both are periodic properties — `periodic_trend` covers both with a toggle.',
    steps: ['Electron affinity defined', 'Electronegativity defined (Pauling scale)', 'Both increase across, decrease down', 'F most electronegative'],
    interactive: { use: true, reason: 'Slider toggles which property is highlighted.' },
  },

  // ── Ch 9 ──────────────────────────────────────────────────────────────────
  'Introduction to Group Trends': {
    type: 'periodic_trend',
    reason: 'Intro frames the down-group reactivity trend that `periodic_trend` already animates.',
    steps: ['Why groups behave alike', 'Same valence electron count', 'Reactivity changes down the group', 'Setup for Groups 1, 2, 17, 18'],
    interactive: { use: true, reason: 'Trend slider hints at the patterns covered in later topics.' },
  },
  'Group 1: The Alkali Metals': {
    type: 'group_properties',
    reason: 'Exact match — alkali metals\' reactivity with water down the group.',
    steps: ['Li, Na, K, Rb, Cs', 'One valence electron', 'Reactivity increases down group', 'Vigorous reaction with water'],
    interactive: { use: true, reason: 'Slider for which alkali metal is dropped in water tunes the reaction intensity.' },
  },
  'Group 2: The Alkaline Earth Metals': {
    type: 'group_properties',
    reason: 'Exact match — Mg, Ca, Sr, Ba reactivity & properties.',
    steps: ['Be, Mg, Ca, Sr, Ba', 'Two valence electrons', 'Less reactive than Group 1', 'Reactivity grows down group'],
    interactive: { use: true, reason: 'Slider picks which Group 2 metal demos a reaction.' },
  },
  'Group 17: The Halogens': {
    type: 'group_properties',
    reason: 'Exact match — F, Cl, Br, I reactivity & state at room temperature.',
    steps: ['F (gas), Cl (gas), Br (liquid), I (solid)', '7 valence electrons', 'Reactivity decreases down group', 'Diatomic molecules'],
    interactive: { use: true, reason: 'Slider picks halogen and shows physical state + reactivity.' },
  },
  'Group 18: The Noble Gases': {
    type: 'group_properties',
    reason: 'Exact match — noble gas inertness.',
    steps: ['He, Ne, Ar, Kr, Xe, Rn', 'Full outer shell (octet)', 'Chemically inert', 'Uses: lighting, balloons, lasers'],
    interactive: { use: false, reason: 'All members behave similarly inertly.' },
  },
  'Transition Elements': {
    type: 'group_properties',
    reason: 'd-block highlighting fits `group_properties` with the transition block selected.',
    steps: ['d-block in periodic table', 'Variable oxidation states', 'Coloured compounds', 'Catalytic activity (Fe in Haber)'],
    interactive: { use: false, reason: 'Categorical d-block overview.' },
  },

  // ── Ch 10 ─────────────────────────────────────────────────────────────────
  'Introduction to Environmental Chemistry': {
    type: 'NEEDS_REVIEW',
    reason: 'Broad intro across atmosphere/hydrosphere/lithosphere — no §4 type for environmental scope overview.',
    note: 'Could stretch `greenhouse_effect` as a placeholder, but it would mis-cue students into thinking the whole topic is GHGs. Recommend a small new `env_overview` type, or skip animation for this intro.',
    steps: ['What environmental chemistry studies', 'Atmosphere, hydrosphere, lithosphere', 'Pollutants impact each', 'Why it matters'],
    interactive: { use: false, reason: 'Overview content.' },
  },
  'Segments of the Atmosphere': {
    type: 'NEEDS_REVIEW',
    reason: 'Layered atmosphere (troposphere → exosphere) with temperature profile — no §4 layer-stack renderer.',
    note: 'Recommend a new `atmosphere_layers` type (stacked horizontal bands with T profile). Could stretch `heating_curve` to plot temperature vs altitude, but the visual metaphor is wrong (curve vs columns).',
    steps: ['Troposphere (0–12 km)', 'Stratosphere (12–50 km, ozone)', 'Mesosphere (50–80 km)', 'Thermosphere & exosphere'],
    interactive: { use: true, reason: 'Altitude slider could highlight which layer is selected.' },
  },
  'Air Pollutants: CO and CO2': {
    type: 'greenhouse_effect',
    reason: 'CO₂ is the canonical greenhouse gas — `greenhouse_effect` covers it; CO toxicity is a secondary point the explanation text carries.',
    steps: ['CO from incomplete combustion', 'CO binds haemoglobin (toxic)', 'CO₂ from complete combustion', 'CO₂ traps IR (greenhouse)'],
    interactive: { use: true, reason: 'GHG-concentration slider drives how many IR rays escape.' },
  },
  'Greenhouse Effect and Global Warming': {
    type: 'greenhouse_effect',
    reason: 'Exact match.',
    steps: ['Sunlight (visible) enters', 'Earth re-emits as IR', 'GHGs (CO₂, CH₄) trap IR', 'Higher concentration → more warming'],
    interactive: { use: true, reason: 'GHG-concentration slider.' },
  },
  'Acid Rain and its Effects': {
    type: 'acid_rain',
    reason: 'Exact match — SO₂/NO₂ → H₂SO₄/HNO₃ droplets.',
    steps: ['Factories emit SO₂, NO₂', 'React with water in clouds', 'H₂SO₄/HNO₃ droplets', 'Fall on plants/buildings'],
    interactive: { use: true, reason: 'Emission-rate slider drives droplet density.' },
  },
  'Ozone Depletion': {
    type: 'ozone_layer',
    reason: 'Exact match — CFC + O₃ chain.',
    steps: ['Stratospheric ozone absorbs UV', 'CFC enters stratosphere', 'UV breaks CFC → Cl radical', 'Cl destroys O₃ in chain'],
    interactive: { use: true, reason: 'CFC-concentration slider drives ozone destruction rate.' },
  },

  // ── Ch 11 ─────────────────────────────────────────────────────────────────
  'Introduction to Organic Chemistry and Hydrocarbons': {
    type: 'hydrocarbon_chain',
    reason: 'Intro centers on C–C and C–H chains — `hydrocarbon_chain` builds methane → butane progressively.',
    steps: ['Carbon\'s 4 bonds', 'Methane (CH₄)', 'Ethane, propane, butane', 'Hydrocarbons = only C and H'],
    interactive: { use: true, reason: 'Slider for chain length (1–4 carbons).' },
  },
  'Classification of Hydrocarbons': {
    type: 'alkane_alkene_alkyne',
    reason: 'Saturated vs unsaturated is the core classification — exact match.',
    steps: ['Alkanes: single bonds (saturated)', 'Alkenes: one C=C (unsaturated)', 'Alkynes: one C≡C', 'Aromatic: benzene ring (mentioned)'],
    interactive: { use: false, reason: 'Categorical comparison.' },
  },
  'Alkanes: Saturated Hydrocarbons': {
    type: 'hydrocarbon_chain',
    reason: 'Building successive alkanes is exactly what `hydrocarbon_chain` does.',
    steps: ['CₙH₂ₙ₊₂ general formula', 'Methane, ethane, propane', 'All single bonds', 'Combustion is main reaction'],
    interactive: { use: true, reason: 'Chain-length slider grows the molecule.' },
  },
  'Alkenes and Alkynes: Unsaturated Hydrocarbons': {
    type: 'alkane_alkene_alkyne',
    reason: 'Exact match — side-by-side single/double/triple.',
    steps: ['Ethane: single bond', 'Ethene (C₂H₄): double bond', 'Ethyne (C₂H₂): triple bond', 'Reactivity: addition reactions'],
    interactive: { use: true, reason: 'Slider toggles bond order 1/2/3.' },
  },
  'Sources of Hydrocarbons: Coal and Natural Gas': {
    type: 'NEEDS_REVIEW',
    reason: 'Fossil-fuel formation and extraction — §4 has no source/origin renderer.',
    note: 'Could lean on `apparatus_setup` (distillation column for fractional distillation of crude oil if explanation touches it) but explanation is about coal and natural gas specifically. Recommend small new `fossil_fuels` type or skip animation.',
    steps: ['Coal forms from ancient plants', 'Natural gas: methane underground', 'Petroleum fractional distillation', 'Burning releases stored energy'],
    interactive: { use: false, reason: 'Historical/process narrative.' },
  },
  'Industrial Importance and Catalysis': {
    type: 'energy_diagram',
    reason: 'Topic centers on catalysts in industrial hydrocarbon reactions — `energy_diagram` with catalyst toggle is the fit.',
    steps: ['Catalysts in cracking', 'Polymerisation industry', 'Energy diagram with/without catalyst', 'Economic impact'],
    interactive: { use: true, reason: 'Catalyst toggle parameter shows hump-lowering.' },
  },

  // ── Ch 12 ─────────────────────────────────────────────────────────────────
  'The Scientific Method': {
    type: 'NEEDS_REVIEW',
    reason: 'Flowchart of observe → hypothesize → experiment → conclude — §4 has no flowchart renderer.',
    note: 'Recommend a small `scientific_method_flow` type (nodes + arrows). Stretching `data_plotting` would only cover the data step, missing the process.',
    steps: ['Observation', 'Hypothesis', 'Experiment', 'Analysis & conclusion'],
    interactive: { use: false, reason: 'Process diagram.' },
  },
  'Qualitative and Quantitative Observations': {
    type: 'NEEDS_REVIEW',
    reason: 'Two-column comparison of observation types — no §4 visualization fits.',
    note: 'Could be served by a side-by-side text/photo panel; not really an animation. Recommend skipping.',
    steps: ['Qualitative: descriptive', 'Quantitative: numerical', 'Example: "blue" vs "λ = 470 nm"', 'When to use each'],
    interactive: { use: false, reason: 'Categorical contrast.' },
  },
  'Experimental Variables': {
    type: 'data_plotting',
    reason: 'Independent (x) vs dependent (y) variables map directly to plot axes.',
    steps: ['Independent variable on x', 'Dependent on y', 'Controlled variables held constant', 'Plot reveals relationship'],
    interactive: { use: false, reason: 'Demonstration plot.' },
  },
  'Organizing Data into Tables': {
    type: 'NEEDS_REVIEW',
    reason: 'Tabular data layout — no §4 table renderer; an SVG table would feel forced.',
    note: 'Could be served by an HTML table in the topic page rather than the animation player. Recommend skipping animation for this topic.',
    steps: ['Header row labels columns', 'Each row = one measurement', 'Units in headers', 'Read across to compare'],
    interactive: { use: false, reason: 'Static table.' },
  },
  'Graphing Scientific Data': {
    type: 'data_plotting',
    reason: 'Exact match — points appear, best-fit line is drawn.',
    steps: ['Plot points from data', 'Draw best-fit line', 'Identify outliers', 'Read the trend'],
    interactive: { use: false, reason: 'Demonstration plot.' },
  },
  'Analyzing Trends and Drawing Conclusions': {
    type: 'data_plotting',
    reason: 'Trend analysis is exactly what `data_plotting` shows — points + best-fit + interpretation.',
    steps: ['Inspect plotted data', 'Best-fit line shows trend', 'Slope & intercept meaning', 'Conclusion supported by data'],
    interactive: { use: false, reason: 'Demonstration plot.' },
  },

  // ── Ch 13 ─────────────────────────────────────────────────────────────────
  'Introduction to the Chemistry Laboratory': {
    type: 'apparatus_setup',
    reason: 'Intro to lab safety & equipment — `apparatus_setup` assembling common kit is the fit.',
    steps: ['Safety goggles & coat', 'Bunsen burner setup', 'Beakers, flasks, test tubes', 'Tongs, stand & clamp'],
    interactive: { use: false, reason: 'Walkthrough.' },
  },
  'Common Laboratory Apparatus': {
    type: 'apparatus_setup',
    reason: 'Exact match — animated assembly of common pieces.',
    steps: ['Stand, clamp, boss', 'Beaker, flask, test tube', 'Bunsen burner + tripod', 'Burette + pipette'],
    interactive: { use: false, reason: 'Walkthrough.' },
  },
  'The Process of Filtration': {
    type: 'filtration',
    reason: 'Exact match — funnel, filter paper, residue, filtrate.',
    steps: ['Pour mixture into funnel', 'Liquid passes (filtrate)', 'Solid trapped (residue)', 'Funnel + flask setup'],
    interactive: { use: false, reason: 'Procedure walkthrough.' },
  },
  'Technique of Crystallization': {
    type: 'NEEDS_REVIEW',
    reason: 'Saturated solution slowly cooling → crystals forming has no §4 type.',
    note: 'Crystals nucleating + growing in solution is a distinct animation; recommend a new `crystallization` type. Could stretch `melting_freezing` (lattice forms) but the dissolved-solute angle is missing.',
    steps: ['Dissolve solute in hot solvent', 'Saturate the solution', 'Cool slowly', 'Crystals nucleate and grow'],
    interactive: { use: true, reason: 'Temperature slider drives crystal growth speed.' },
  },
  'Testing Acids and Bases': {
    type: 'indicator_change',
    reason: 'Indicator paper colour change is the canonical acid/base test — `indicator_change` covers all three indicators.',
    steps: ['Dip litmus', 'Drop phenolphthalein', 'Drop methyl orange', 'Read combined result'],
    interactive: { use: true, reason: 'pH slider drives all three indicator tubes.' },
  },
  'Observation and Data Recording': {
    type: 'NEEDS_REVIEW',
    reason: 'Note-taking & lab-book practices — no §4 visual fits.',
    note: 'Could be served by a screenshot of a lab book layout; not really an animation. Recommend skipping.',
    steps: ['Record date, conditions', 'Note observations as you go', 'Use units, sig figs', 'Sign and date the page'],
    interactive: { use: false, reason: 'Practice tips, no parameter.' },
  },
};

// ---------------------------------------------------------------------------
// Render
// ---------------------------------------------------------------------------
const byChap = new Map();
chapters.sort((a, b) => a.order_index - b.order_index).forEach((c) => byChap.set(c.id, { ch: c, topics: [] }));
topics.forEach((t) => byChap.get(t.chapter_id).topics.push(t));
byChap.forEach((v) => v.topics.sort((a, b) => a.order_index - b.order_index));

const out = [];
out.push('# Class 9 Chemistry — animation_json audit\n');
out.push('Generated by `scripts/build_audit.mjs`. Each table covers one chapter. The "Type" column is the proposed §4 catalog entry; topics that do not cleanly fit any §4 type appear in the **Needs review** section at the bottom.\n');
out.push(`**Totals:** 13 chapters, ${topics.length} topics, 0 currently have \`animation_json\`.\n`);
out.push('---\n');

const needsReview = [];

for (const { ch, topics: tps } of byChap.values()) {
  out.push(`## Ch ${ch.order_index}. ${ch.title}`);
  out.push(`*Urdu:* ${ch.title_ur}`);
  out.push('');
  for (const t of tps) {
    const m = MAP[t.title];
    if (!m) {
      out.push(`### ${t.order_index}. ${t.title}`);
      out.push('> **MAPPING MISSING in build_audit.mjs.** Fix script.');
      out.push('');
      continue;
    }
    out.push(`### ${t.order_index}. ${t.title}`);
    out.push('');
    out.push('| Field | Value |');
    out.push('|---|---|');
    out.push(`| topic_id | \`${t.id}\` |`);
    out.push(`| premium | ${t.is_premium ? 'yes' : 'no'} |`);
    out.push(`| explanation length | ${t.explanation.length} chars |`);
    out.push(`| proposed_type | \`${m.type}\` |`);
    out.push(`| reason | ${m.reason.replace(/\|/g, '\\|')} |`);
    out.push(`| proposed steps | ${m.steps.map((s) => `\`${s}\``).join(' → ')} |`);
    out.push(`| interactive sliders | **${m.interactive.use ? 'YES' : 'no'}** — ${m.interactive.reason.replace(/\|/g, '\\|')} |`);
    if (m.type === 'NEEDS_REVIEW') {
      out.push(`| note | ${m.note.replace(/\|/g, '\\|')} |`);
      needsReview.push({ ch, topic: t, m });
    }
    out.push('');
    out.push('<details><summary>Explanation excerpt (first ~600 chars)</summary>');
    out.push('');
    out.push('```');
    out.push(t.explanation.slice(0, 600).trim());
    if (t.explanation.length > 600) out.push('… [truncated]');
    out.push('```');
    out.push('');
    out.push('</details>');
    out.push('');
  }
  out.push('---');
  out.push('');
}

out.push('## Needs review\n');
out.push(`${needsReview.length} of ${topics.length} topics did not cleanly fit any §4 catalog entry. They are listed here so you can decide: (a) extend the catalog with new types, (b) accept a stretched fit, or (c) ship those topics without an animation.\n`);
out.push('| Ch | # | Topic | Why no §4 fit |');
out.push('|---|---|---|---|');
needsReview.forEach(({ ch, topic, m }) => {
  out.push(`| ${ch.order_index} | ${topic.order_index} | ${topic.title} | ${m.reason.replace(/\|/g, '\\|')} |`);
});
out.push('');
out.push('### Design suggestions per flagged topic\n');
needsReview.forEach(({ ch, topic, m }) => {
  out.push(`- **Ch ${ch.order_index}.${topic.order_index} ${topic.title}** — ${m.note}`);
});
out.push('');

out.push('---');
out.push('');
out.push('## Summary');
out.push('');
out.push(`- Topics with a proposed §4 type: **${topics.length - needsReview.length} / ${topics.length}**`);
out.push(`- Topics in **Needs review**: **${needsReview.length} / ${topics.length}**`);
out.push(`- Topics with proposed interactive sliders: **${Object.values(MAP).filter((m) => m.interactive.use).length} / ${topics.length}**`);
out.push('');
out.push('### Type usage counts');
out.push('');
const counts = {};
for (const m of Object.values(MAP)) counts[m.type] = (counts[m.type] || 0) + 1;
out.push('| Type | Count |');
out.push('|---|---|');
Object.entries(counts).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => out.push(`| \`${k}\` | ${v} |`));
out.push('');

fs.writeFileSync('./docs/chem_class9_audit.md', out.join('\n'));
console.log('Wrote docs/chem_class9_audit.md');
console.log('Topics in Needs review:', needsReview.length);
console.log('Total topics:', topics.length);
console.log('Mapping entries:', Object.keys(MAP).length);
