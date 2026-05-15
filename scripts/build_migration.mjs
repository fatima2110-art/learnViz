// Generates db/04_chem_animations.sql from topics_raw.json + PAYLOADS.
// Each topic's payload is authored from the actual `explanation` content
// (see explanations_dump.txt for the source text). Re-run after editing PAYLOADS.

import fs from 'node:fs';

const topics = JSON.parse(fs.readFileSync('./topics_raw.json', 'utf8'));

// Helpful constants for step duration defaults — varied so playback feels less
// metronomic, but always within the 3000–4500 ms band the player handles well.
const D = { short: 3000, med: 3500, long: 4000, xlong: 4500 };

// ---------------------------------------------------------------------------
// PAYLOADS — one per topic, keyed by exact title. Content is sourced from the
// real explanations; do not invent facts.
// ---------------------------------------------------------------------------
const P = {

  // ── Ch 1. States of Matter ─────────────────────────────────────────────────
  'Introduction to Chemistry and its Branches': {
    type: 'concept_map',
    key_points: [
      'Chemistry studies the properties, composition and structure of substances.',
      'Physical chemistry investigates behavior at atomic and molecular levels.',
      'Organic chemistry focuses on carbon-containing compounds.',
      'Inorganic chemistry covers everything else: metals, minerals, salts.',
      'Branches collaborate: biochemistry, analytical, industrial chemistry.',
    ],
    real_life_example: 'Manufacturing soap, dyes, medicines and fertilisers all rest on different branches of chemistry working together.',
    steps: [
      { label: 'What is chemistry', text: 'Chemistry deals with the properties, composition and structure of substances and the laws governing their changes.', duration: D.med },
      { label: 'Physical chemistry', text: 'Investigates atomic and molecular behaviour to optimise reactions and predict properties.', duration: D.med },
      { label: 'Organic & inorganic', text: 'Organic chemistry covers carbon compounds; inorganic chemistry covers metals, salts, and minerals.', duration: D.med },
      { label: 'Applied branches', text: 'Biochemistry, analytical, environmental and industrial chemistry each apply the core ideas to real problems.', duration: D.long },
    ],
  },

  'Fundamental States of Matter': {
    type: 'states_particles',
    formula: {
      expression: 'Solid → Liquid → Gas → Plasma',
      symbols: [
        { sym: 'Solid', meaning: 'Particles packed tightly, strong attractions, fixed shape and volume.' },
        { sym: 'Liquid', meaning: 'Particles close but mobile, definite volume, no definite shape.' },
        { sym: 'Gas', meaning: 'Particles far apart, weak forces, fills any container.' },
        { sym: 'Plasma', meaning: 'Ionised gas — particles carry net charge; fourth state.' },
      ],
    },
    key_points: [
      'States differ by particle spacing and the strength of intermolecular forces.',
      'Solids have a definite shape and fixed volume; particles vibrate in place.',
      'Liquids have definite volume but take the shape of their container.',
      'Gases are easily compressible because their particles are widely spaced.',
      'Plasma is highly energetic — found in lightning, welding arcs and fluorescent tubes.',
    ],
    real_life_example: 'Ice cube → water → steam shows the three primary states; fluorescent tube light comes from plasma.',
    interactive: { params: [{ id: 'temperature', label: 'Temperature', min: -50, max: 200, default: 25, step: 5, unit: '°C' }] },
    steps: [
      { label: 'Solid', text: 'Particles closely packed with very strong attractions and a definite shape.', duration: D.med },
      { label: 'Liquid', text: 'Particles closely attached but move randomly; significant intermolecular forces.', duration: D.med },
      { label: 'Gas', text: 'Molecules widely apart with very weak forces; easily compressible.', duration: D.med },
      { label: 'Plasma (4th state)', text: 'High kinetic energy, partially ionised — most matter in the universe is plasma.', duration: D.long },
    ],
  },

  'Intermediate and Exotic States of Matter': {
    type: 'exotic_states',
    key_points: [
      'Supercritical fluids show properties of both gases and liquids when highly compressed.',
      'Liquid crystals sit between liquid and crystalline solid — used in LCD displays.',
      'Graphene is a single 2-D sheet of carbon atoms in a hexagonal pattern.',
      'Bose-Einstein condensates form near absolute zero where atoms behave as one.',
    ],
    real_life_example: 'The LCD screen on a watch or monitor is based on liquid crystals reorienting under electric fields.',
    steps: [
      { label: 'Supercritical fluid', text: 'Highly compressed state with properties of both gas and liquid.', duration: D.med },
      { label: 'Liquid crystal', text: 'Ordered like a solid yet flowing like a liquid; powers LCD displays.', duration: D.med },
      { label: 'Graphene', text: 'Two-dimensional sheet of hexagonally arranged carbon atoms — strong, flexible, light.', duration: D.med },
      { label: 'BEC & beyond', text: 'Bose-Einstein condensates form near 0 K where atoms occupy the same quantum state.', duration: D.long },
    ],
  },

  'Elements, Compounds, and Mixtures': {
    type: 'matter_classification',
    key_points: [
      'An element contains only one kind of atom and cannot be broken down chemically.',
      'A compound has two or more elements combined in a fixed ratio.',
      'Mixtures combine substances in variable proportions without chemical bonding.',
      'Compounds have new properties; mixtures keep the properties of their parts.',
      'Mixtures are separated by physical methods (filtration, distillation).',
    ],
    real_life_example: 'Gold (Au) is an element; common salt (NaCl) is a compound; sea water is a mixture of water, salts and gases.',
    steps: [
      { label: 'Element', text: 'A pure substance containing the same kind of atoms — e.g. Sodium, Potassium, Gold.', duration: D.med },
      { label: 'Compound', text: 'Two or more elements chemically combined in a fixed ratio with new properties.', duration: D.med },
      { label: 'Mixture', text: 'Two or more substances physically blended in any proportion.', duration: D.med },
      { label: 'How to separate', text: 'Mixtures can be separated by filtration, evaporation or distillation; compounds need chemical reactions.', duration: D.long },
    ],
  },

  'The Phenomenon of Allotropy': {
    type: 'allotropes',
    key_points: [
      'Allotropy: same element existing in more than one structural form.',
      'Oxygen exists as O₂ (the air we breathe) and O₃ (ozone).',
      'Carbon forms diamond, graphite and buckminsterfullerene (C₆₀).',
      'Allotropes have different properties because their atoms are arranged differently.',
      'Sulphur also shows allotropy (rhombic and monoclinic forms).',
    ],
    real_life_example: 'A pencil tip (graphite) and a diamond ring are both pure carbon — the structural difference is everything.',
    steps: [
      { label: 'Same element, different forms', text: 'Allotropy is when an element exists in more than one structural form with different properties.', duration: D.med },
      { label: 'Diamond', text: 'Giant 3-D tetrahedral lattice — hardest natural substance.', duration: D.med },
      { label: 'Graphite', text: 'Layered hexagonal sheets that slide over each other — slippery, conductive.', duration: D.med },
      { label: 'Fullerene', text: 'Buckminsterfullerene (C₆₀) is a spherical cage of carbon atoms.', duration: D.long },
    ],
  },

  'Solutions, Suspensions, and Colloids': {
    type: 'particle_size_comparison',
    key_points: [
      'True solutions have the smallest particles; they pass through filter paper.',
      'Suspensions have the largest particles; they settle and can be filtered out.',
      'Colloids sit in between — particles do not settle but scatter light (Tyndall).',
      'Solutions look homogeneous; suspensions look cloudy and separate over time.',
      'Milk is a familiar colloid; muddy water is a suspension.',
    ],
    real_life_example: 'Sugar in tea is a true solution; chalk in water is a suspension; milk is a colloid.',
    steps: [
      { label: 'True solution', text: 'Particles smaller than 1 nm — invisible, pass through filter paper, do not settle.', duration: D.med },
      { label: 'Colloid', text: 'Particles 1–1000 nm — homogeneous to the eye, scatter light, do not settle.', duration: D.med },
      { label: 'Suspension', text: 'Particles larger than 1000 nm — visible, settle under gravity, filtered out.', duration: D.long },
    ],
  },

  'Solubility and Saturation': {
    type: 'solubility',
    formula: {
      expression: 'Solubility = grams of solute per 100 g solvent',
      symbols: [
        { sym: 'Unsaturated', meaning: 'Can dissolve more solute at this temperature.' },
        { sym: 'Saturated', meaning: 'Maximum solute dissolved; excess settles down.' },
      ],
    },
    key_points: [
      'Solubility is the mass of solute that dissolves in 100 g of solvent at a given temperature.',
      'For most solids in liquids, solubility increases with temperature.',
      'For gases in liquids, solubility decreases as temperature increases.',
      'A saturated solution contains the maximum solute at that temperature.',
      'Cooling a saturated solution forces excess solute to crystallise out.',
    ],
    real_life_example: 'Soda bottles are kept cold because CO₂ is more soluble in cold water — warm soda fizzes more.',
    interactive: { params: [{ id: 'temperature', label: 'Temperature', min: 0, max: 100, default: 25, step: 5, unit: '°C' }] },
    steps: [
      { label: 'Unsaturated', text: 'Solution can still dissolve more solute at this temperature.', duration: D.med },
      { label: 'Saturated', text: 'Maximum solute now dissolved — adding more does nothing.', duration: D.med },
      { label: 'Excess settles', text: 'Beyond saturation, additional solute simply settles at the bottom.', duration: D.long },
    ],
  },

  // ── Ch 2. Atomic Structure ────────────────────────────────────────────────
  'Early Atomic Theories': {
    type: 'dalton_model',
    key_points: [
      'Dalton (1808): atoms are indivisible, indestructible solid spheres.',
      'All atoms of one element are identical in mass and properties.',
      'Atoms of different elements differ in mass and behaviour.',
      'Atoms combine in small whole-number ratios to form compounds.',
      'Dalton\'s ideas were later refined as electrons and nuclei were discovered.',
    ],
    real_life_example: 'The "law of definite proportions" — every sample of pure water has 2 H : 1 O — is direct evidence for Dalton\'s atom.',
    steps: [
      { label: 'Indivisible sphere', text: 'Dalton pictured atoms as tiny solid spheres that could not be split.', duration: D.med },
      { label: 'Same element = same atoms', text: 'All atoms of an element are identical in mass and properties.', duration: D.med },
      { label: 'Different elements differ', text: 'Different elements have atoms of different mass and behaviour.', duration: D.med },
      { label: 'Fixed combining ratios', text: 'Atoms combine in fixed whole-number ratios to form compounds.', duration: D.long },
    ],
  },

  'Discovery of Electrons (Cathode Rays)': {
    type: 'thomson_model',
    key_points: [
      'J. J. Thomson (1897) studied cathode-ray tubes and found negative particles.',
      'These particles were the same regardless of the gas used — universal building blocks.',
      'Electrons are about 1/1836 the mass of a hydrogen atom.',
      'Thomson proposed the "plum-pudding" model: electrons stuck in a positive sphere.',
      'This proved that atoms are not indivisible after all.',
    ],
    real_life_example: 'Old CRT TVs and oscilloscopes worked by steering exactly these cathode-ray electrons onto a phosphor screen.',
    steps: [
      { label: 'Cathode-ray tube', text: 'A beam appears between negatively and positively charged electrodes in an evacuated tube.', duration: D.med },
      { label: 'Beam deflects in fields', text: 'The beam bends towards a positive plate — it carries negative charge.', duration: D.med },
      { label: 'Electron identified', text: 'Same particle from every gas — Thomson named it the electron.', duration: D.med },
      { label: 'Plum-pudding atom', text: 'Tiny negative electrons embedded in a diffuse positive sphere.', duration: D.long },
    ],
  },

  'Discovery of Protons (Canal Rays)': {
    type: 'canal_ray_experiment',
    key_points: [
      'Goldstein (1886) used a discharge tube with a perforated cathode.',
      'New rays travelled in the opposite direction to cathode rays — these are canal rays.',
      'Canal rays carry positive charge; their mass depends on the gas used.',
      'With hydrogen, the canal-ray particle was the proton.',
      'Together with electrons, this established a positive + negative atomic picture.',
    ],
    real_life_example: 'The mass spectrometer used to identify drugs and pollutants relies on accelerating positive ions just like canal rays.',
    steps: [
      { label: 'Discharge tube setup', text: 'Goldstein used a discharge tube with holes in the cathode.', duration: D.med },
      { label: 'Rays appear behind cathode', text: 'A new set of rays emerged opposite to the cathode-ray direction.', duration: D.med },
      { label: 'Positive charge', text: 'These canal rays were deflected the opposite way — they are positive.', duration: D.med },
      { label: 'Proton in hydrogen', text: 'With H₂ gas, the canal-ray particle is the proton.', duration: D.long },
    ],
  },

  'Rutherford’s Atomic Model': {
    type: 'rutherford_model',
    key_points: [
      'Rutherford (1911) fired α particles at thin gold foil.',
      'Most α particles passed straight through — atoms are mostly empty space.',
      'A few deflected at large angles — they hit something massive.',
      'Very rare ones bounced back — pointing to a tiny, dense positive nucleus.',
      'Electrons orbit the nucleus, mirroring planets around a sun.',
    ],
    real_life_example: 'The whole atom is the size of a football stadium and the nucleus is a pea at the centre — that\'s the empty space Rutherford revealed.',
    steps: [
      { label: 'α particles aimed at foil', text: 'A stream of α particles is directed at a very thin sheet of gold.', duration: D.med },
      { label: 'Most pass through', text: 'The atom is mostly empty space — most particles go straight through.', duration: D.med },
      { label: 'Some deflect', text: 'A small fraction deflect at noticeable angles.', duration: D.med },
      { label: 'Rare ones bounce back', text: 'Very few rebound — they hit a tiny, dense, positively charged nucleus.', duration: D.long },
    ],
  },

  'Bohr’s Atomic Model': {
    type: 'bohr_model',
    formula: {
      expression: 'E_n = fixed energy levels',
      symbols: [
        { sym: 'Orbit', meaning: 'Fixed path on which an electron revolves with constant energy.' },
        { sym: 'Ground state', meaning: 'Innermost orbit, lowest energy.' },
        { sym: 'Excited state', meaning: 'Electron has jumped to a higher orbit.' },
      ],
    },
    key_points: [
      'Bohr (1913) proposed electrons orbit the nucleus in fixed paths.',
      'While in an orbit, an electron has a fixed energy and does not radiate.',
      'The orbit closest to the nucleus is the ground state — lowest energy.',
      'Electrons absorb energy to jump out, release a photon when falling back.',
      'Electrons can never occupy the space between orbits.',
    ],
    real_life_example: 'Neon signs and sodium street lamps glow because excited electrons drop back to lower orbits, emitting characteristic colours.',
    interactive: { params: [{ id: 'excite_to', label: 'Excite electron to shell', min: 1, max: 2, default: 1, step: 1 }] },
    steps: [
      { label: 'Defined shells', text: 'Electrons revolve in specific orbits called K, L, M, N around the nucleus.', duration: D.med },
      { label: 'Ground state', text: 'In the innermost orbit, the electron has its minimum (ground) energy.', duration: D.med },
      { label: 'Excitation', text: 'Absorbing exactly the right energy lifts the electron to a higher orbit.', duration: D.med },
      { label: 'Emission', text: 'The electron falls back, releasing a photon of light.', duration: D.long },
    ],
  },

  'Shells and Sub-shells': {
    type: 'electron_configuration',
    formula: {
      expression: 'Max electrons per shell = 2n²',
      symbols: [
        { sym: 'K', meaning: 'n=1, holds up to 2 electrons (s).' },
        { sym: 'L', meaning: 'n=2, holds up to 8 electrons (s, p).' },
        { sym: 'M', meaning: 'n=3, holds up to 18 electrons (s, p, d).' },
        { sym: 'N', meaning: 'n=4, holds up to 32 electrons (s, p, d, f).' },
      ],
    },
    key_points: [
      'Shells are labelled K, L, M, N starting from the nucleus.',
      'Maximum electrons per shell follow the 2n² rule.',
      'Each shell is subdivided into sub-shells s, p, d, f.',
      'For Class 9 we fill shells in order: K (2), L (8), M (8 in s and p).',
      'The arrangement explains why noble gases are inert.',
    ],
    real_life_example: 'Sodium (Z = 11) has configuration 2, 8, 1 — that lone outer electron is why it reacts so violently with water.',
    interactive: { params: [{ id: 'atomic_number', label: 'Atomic number Z', min: 1, max: 20, default: 11, step: 1 }] },
    steps: [
      { label: 'K shell fills (2)', text: 'The K shell is closest to the nucleus and holds up to 2 electrons.', duration: D.med },
      { label: 'L shell fills (8)', text: 'L shell is next and holds up to 8 electrons in s and p sub-shells.', duration: D.med },
      { label: 'M shell fills (2,8,8)', text: 'For Class 9 elements (Z ≤ 20), M holds 8 before N starts filling.', duration: D.med },
      { label: 'Build any element', text: 'Use the slider to set Z; electrons fill K, then L, then M.', duration: D.long },
    ],
  },

  'Isotopes and Their Importance': {
    type: 'isotopes',
    formula: {
      expression: 'A = Z + N',
      symbols: [
        { sym: 'A', meaning: 'Mass number (protons + neutrons).' },
        { sym: 'Z', meaning: 'Atomic number — same for isotopes of one element.' },
        { sym: 'N', meaning: 'Neutron count — differs between isotopes.' },
      ],
    },
    key_points: [
      'Isotopes are atoms of the same element with different numbers of neutrons.',
      'Same Z means same chemistry; different N means different mass.',
      'Carbon-12, Carbon-13 and Carbon-14 are the most familiar isotopes.',
      'Some isotopes are radioactive and decay over time.',
      'Isotopes are used in dating, medical imaging and cancer therapy.',
    ],
    real_life_example: 'Carbon-14 dating uses the slow decay of ¹⁴C to estimate the age of ancient wood, bone or fabric.',
    steps: [
      { label: 'Same element', text: 'All three isotopes have 6 protons — that makes them all carbon.', duration: D.med },
      { label: 'Different neutrons', text: 'C-12 has 6 neutrons, C-13 has 7, C-14 has 8.', duration: D.med },
      { label: 'Same chemistry', text: 'Because Z is unchanged, all three behave identically chemically.', duration: D.med },
      { label: 'Different mass', text: 'Different N changes the mass — exploited in dating and medicine.', duration: D.long },
    ],
  },

  // ── Ch 3. Chemical Bonding ─────────────────────────────────────────────────
  'Why Atoms Form Chemical Bonds': {
    type: 'lewis_structure',
    formula: {
      expression: 'Octet rule: 8 valence electrons = stable',
      symbols: [
        { sym: 'Octet rule', meaning: '8 outer electrons → stable noble-gas configuration.' },
        { sym: 'Duplet rule', meaning: 'For H and He, 2 outer electrons are enough.' },
      ],
    },
    key_points: [
      'Atoms (except noble gases) are unstable in isolation.',
      'They bond to achieve a full outer shell — the octet rule.',
      'Hydrogen and helium follow the duplet rule (2 electrons).',
      'Bonding can be ionic (transfer), covalent (share) or metallic.',
      'The driving force is always: get to a noble-gas configuration.',
    ],
    real_life_example: 'Sodium and chlorine are dangerously reactive alone, but combined as NaCl they become harmless table salt.',
    steps: [
      { label: 'Valence electrons matter', text: 'Only the outermost (valence) electrons take part in bonding.', duration: D.med },
      { label: 'Octet rule', text: 'Eight valence electrons match noble-gas stability.', duration: D.med },
      { label: 'Duplet for H/He', text: 'Hydrogen and helium need only 2 electrons to be stable.', duration: D.med },
      { label: 'Share or transfer', text: 'Atoms reach an octet by sharing (covalent) or transferring (ionic) electrons.', duration: D.long },
    ],
  },

  'Ionic Bond': {
    type: 'ionic_bond',
    equation: 'Na + Cl → Na⁺ + Cl⁻ → NaCl',
    formula: {
      expression: 'NaCl (ionic lattice)',
      symbols: [
        { sym: 'Na⁺', meaning: 'Sodium cation — lost 1 electron, now +1.' },
        { sym: 'Cl⁻', meaning: 'Chloride anion — gained 1 electron, now −1.' },
      ],
    },
    key_points: [
      'Ionic bonds form between a metal and a non-metal.',
      'One atom transfers electrons fully to the other.',
      'Oppositely charged ions attract each other strongly.',
      'Ions arrange in a regular 3-D crystal lattice.',
      'Ionic compounds have high melting points and conduct electricity when molten.',
    ],
    real_life_example: 'Table salt (NaCl) on your food is a giant ionic lattice — every Na⁺ is surrounded by 6 Cl⁻ and vice versa.',
    steps: [
      { label: 'Neutral atoms', text: 'Sodium has 1 valence electron; chlorine has 7.', duration: D.med },
      { label: 'Electron transfer', text: 'Na donates its valence electron to Cl. Now Na is +1, Cl is −1.', duration: D.med },
      { label: 'Lattice forms', text: 'Oppositely charged ions attract and arrange in a 3-D crystal lattice.', duration: D.long },
    ],
  },

  'Covalent Bond': {
    type: 'covalent_bond',
    equation: 'H· + ·H → H–H',
    formula: {
      expression: 'A–A, A=A, A≡A',
      symbols: [
        { sym: 'Single bond', meaning: 'One shared pair of electrons (e.g. H₂).' },
        { sym: 'Double bond', meaning: 'Two shared pairs (e.g. O₂).' },
        { sym: 'Triple bond', meaning: 'Three shared pairs (e.g. N₂).' },
      ],
    },
    key_points: [
      'Covalent bonds form between two non-metals by sharing electrons.',
      'Shared pairs are pulled by both nuclei, holding atoms together.',
      'Single, double and triple bonds share 1, 2 and 3 pairs respectively.',
      'Covalent molecules tend to have lower melting points than ionic.',
      'Many gases and organic compounds are held together this way.',
    ],
    real_life_example: 'The oxygen you breathe is O₂ — two oxygen atoms held by a covalent double bond.',
    interactive: { params: [{ id: 'bond_order', label: 'Bond order', min: 1, max: 3, default: 1, step: 1 }] },
    steps: [
      { label: 'Two atoms approach', text: 'Two non-metal atoms come close enough for their outer orbitals to interact.', duration: D.med },
      { label: 'Orbitals overlap', text: 'Outer-shell orbitals overlap and electrons begin to be shared.', duration: D.med },
      { label: 'Shared pair', text: 'The two nuclei share one (or more) pairs of electrons.', duration: D.med },
      { label: 'Single, double, triple', text: 'H₂ shares one pair; O₂ shares two; N₂ shares three.', duration: D.long },
    ],
  },

  'Coordinate Covalent Bond': {
    type: 'covalent_bond',
    equation: 'NH₃ + H⁺ → NH₄⁺',
    formula: {
      expression: 'A: + B → A→B',
      symbols: [
        { sym: 'Donor (A:)', meaning: 'Atom providing the lone pair of electrons.' },
        { sym: 'Acceptor (B)', meaning: 'Atom with an empty orbital that accepts the pair.' },
      ],
    },
    key_points: [
      'A dative bond is a covalent bond where one atom provides both electrons.',
      'The donor has a lone pair available.',
      'The acceptor has an empty orbital ready to receive.',
      'Once formed, it behaves exactly like an ordinary covalent bond.',
      'The classic example is NH₄⁺ from NH₃ and H⁺.',
    ],
    real_life_example: 'Ammonium fertiliser (NH₄NO₃) contains the dative bond from ammonia donating to a proton.',
    steps: [
      { label: 'Donor lone pair', text: 'Ammonia has a lone pair on nitrogen — it is the donor.', duration: D.med },
      { label: 'Acceptor proton', text: 'H⁺ has an empty 1s orbital — it is the acceptor.', duration: D.med },
      { label: 'Bond formed', text: 'NH₃ donates both electrons to H⁺ — the bond is shown as N→H.', duration: D.long },
    ],
  },

  'Polar and Non-polar Covalent Bonds': {
    type: 'covalent_bond',
    equation: 'H–H (non-polar) vs H–Cl (polar)',
    formula: {
      expression: 'Polarity ∝ ΔEN',
      symbols: [
        { sym: 'ΔEN', meaning: 'Difference in electronegativity between bonded atoms.' },
        { sym: 'δ⁺ / δ⁻', meaning: 'Partial charges that appear in polar bonds.' },
      ],
    },
    key_points: [
      'Electronegativity is the power of an atom to attract the shared pair.',
      'When ΔEN ≈ 0, the bond is non-polar (e.g. H₂, O₂).',
      'When ΔEN is moderate, the bond is polar (e.g. H–Cl).',
      'Polar bonds carry small δ⁺ and δ⁻ partial charges.',
      'Polarity drives water\'s ability to dissolve so many substances.',
    ],
    real_life_example: 'Water is polar (H is δ⁺, O is δ⁻) — that\'s why it dissolves salt and sugar so well.',
    interactive: { params: [{ id: 'bond_order', label: 'Bond order', min: 1, max: 2, default: 1, step: 1 }] },
    steps: [
      { label: 'Equal sharing', text: 'In H₂, both atoms pull equally — the bond is non-polar.', duration: D.med },
      { label: 'Unequal sharing', text: 'In HCl, chlorine pulls harder — the shared pair sits closer to Cl.', duration: D.med },
      { label: 'Partial charges', text: 'Hydrogen becomes δ⁺ and chlorine δ⁻ — the bond is polar.', duration: D.long },
    ],
  },

  'Metallic Bond': {
    type: 'metallic_bond',
    formula: {
      expression: 'M⁺ ions in a "sea" of e⁻',
      symbols: [
        { sym: 'M⁺', meaning: 'Positive metal ion fixed in the lattice.' },
        { sym: 'Sea of e⁻', meaning: 'Delocalised electrons flowing freely between ions.' },
      ],
    },
    key_points: [
      'Metals form a lattice of positive ions in a sea of delocalised electrons.',
      'The free electrons account for high electrical and thermal conductivity.',
      'Layers of ions can slide over each other — metals are malleable.',
      'The strong electrostatic attraction gives high melting and boiling points.',
      'Metallic lustre comes from electrons reflecting visible light.',
    ],
    real_life_example: 'Copper electrical wires conduct because the delocalised electron sea can flow freely under a voltage.',
    steps: [
      { label: 'Lattice of M⁺', text: 'Metal atoms lose their outer electrons; the resulting M⁺ ions sit in a regular lattice.', duration: D.med },
      { label: 'Delocalised sea', text: 'The lost electrons form a "sea" that belongs to the whole metal.', duration: D.med },
      { label: 'Properties explained', text: 'The flowing sea explains conduction, malleability and lustre.', duration: D.long },
    ],
  },

  'Intermolecular Forces': {
    type: 'intermolecular_forces',
    key_points: [
      'Intermolecular forces act between separate molecules.',
      'Dipole-dipole attractions occur in polar molecules.',
      'Hydrogen bonds are a strong dipole-dipole subtype involving H–O, H–N, H–F.',
      'London (dispersion) forces operate in all molecules, including non-polar.',
      'These forces are far weaker than covalent or ionic bonds.',
    ],
    real_life_example: 'Water boils at 100 °C (not −90 °C like a similar mass HCl) because of strong hydrogen bonding between H₂O molecules.',
    steps: [
      { label: 'Dipole-dipole', text: 'Polar molecules attract each other end-to-end (δ⁺ to δ⁻).', duration: D.med },
      { label: 'Hydrogen bonding', text: 'A stronger dipole-dipole force when H is bonded to N, O or F.', duration: D.med },
      { label: 'London forces', text: 'Temporary dipoles that exist between all molecules — weak but universal.', duration: D.long },
    ],
  },

  // ── Ch 4. Stoichiometry ────────────────────────────────────────────────────
  'Atomic Mass and Formula Mass': {
    type: 'mole_concept',
    formula: {
      expression: 'Formula mass = Σ (atomic masses)',
      symbols: [
        { sym: 'Atomic mass', meaning: 'Mass of one atom in atomic mass units (amu).' },
        { sym: 'Formula mass', meaning: 'Sum of atomic masses in a formula unit.' },
      ],
    },
    key_points: [
      'Atomic mass is the mass of one atom, measured in amu.',
      'It is referenced to ¹²C, which is defined as exactly 12 amu.',
      'Formula mass = sum of atomic masses of the atoms in a formula.',
      'For molecular compounds, this is also called molecular mass.',
      'Atomic masses are listed in the periodic table.',
    ],
    real_life_example: 'A glass of water (18 g) contains roughly one mole of water — that\'s 6 × 10²³ molecules.',
    steps: [
      { label: 'Atomic mass', text: 'The mass of one atom expressed in amu; H ≈ 1, C ≈ 12, O ≈ 16.', duration: D.med },
      { label: 'Reading the table', text: 'Periodic-table values are average atomic masses for the natural mix of isotopes.', duration: D.med },
      { label: 'Formula mass', text: 'Add the atomic masses in a formula, e.g. H₂O = 2(1) + 16 = 18.', duration: D.long },
    ],
  },

  'Empirical and Molecular Formulas': {
    type: 'formula_derivation',
    key_points: [
      'Empirical formula gives the simplest whole-number ratio of atoms.',
      'Molecular formula gives the actual number of atoms in one molecule.',
      'Derive empirical formula from percent composition by mass.',
      'Multiply the empirical formula by an integer to get the molecular formula.',
      'Example: glucose has empirical CH₂O and molecular C₆H₁₂O₆.',
    ],
    real_life_example: 'Glucose (C₆H₁₂O₆) and formaldehyde (CH₂O) share the empirical formula CH₂O even though they are very different substances.',
    steps: [
      { label: 'Start with % comp', text: 'You know the percentage by mass of each element in the compound.', duration: D.med },
      { label: 'Convert to moles', text: 'Divide each % by the atomic mass to get the moles of each element.', duration: D.med },
      { label: 'Smallest ratio', text: 'Divide every mole value by the smallest one to get a whole-number ratio.', duration: D.med },
      { label: 'Empirical → molecular', text: 'Multiply the empirical formula by an integer to match the molecular mass.', duration: D.long },
    ],
  },

  'The Mole Concept': {
    type: 'mole_concept',
    formula: {
      expression: '1 mole = 6.022 × 10²³ particles',
      symbols: [
        { sym: 'N_A', meaning: 'Avogadro\'s number — 6.022 × 10²³ particles per mole.' },
        { sym: 'Mole', meaning: 'Amount of substance containing N_A particles.' },
      ],
    },
    key_points: [
      'A mole is a counting unit — like a "dozen" but enormous (6.022 × 10²³).',
      'One mole of any substance contains the same number of particles.',
      'The mass of one mole equals the formula mass in grams.',
      'The mole bridges the atomic scale (atoms) and the lab scale (grams).',
      '1 mol of C = 12 g; 1 mol of H₂O = 18 g; 1 mol of CO₂ = 44 g.',
    ],
    real_life_example: 'A teaspoon (about 5 g) of sugar is roughly 0.015 mol — already nearly 10²² molecules.',
    interactive: { params: [{ id: 'moles', label: 'Moles', min: 0.5, max: 3, default: 1, step: 0.5, unit: 'mol' }] },
    steps: [
      { label: '1 mole = N_A particles', text: 'A mole is defined as the amount containing exactly Avogadro\'s number of particles.', duration: D.med },
      { label: 'Same count, different masses', text: '1 mol of C weighs 12 g; 1 mol of H₂O weighs 18 g; 1 mol of CO₂ weighs 44 g.', duration: D.med },
      { label: 'Scaling with moles', text: 'Double the moles → double the mass and double the particle count.', duration: D.long },
    ],
  },

  'Avogadro’s Number': {
    type: 'mole_concept',
    formula: {
      expression: 'N_A = 6.022 × 10²³ mol⁻¹',
      symbols: [
        { sym: 'N_A', meaning: 'Avogadro\'s constant — particles per mole.' },
      ],
    },
    key_points: [
      'Avogadro\'s number is 6.022 × 10²³.',
      'It is the number of particles in exactly 1 mole.',
      'It applies to atoms, molecules, ions or any countable particle.',
      'Mass varies by substance — the count does not.',
      'It was originally derived from gas measurements.',
    ],
    real_life_example: 'A 12 g lump of carbon contains 6.022 × 10²³ atoms — more than the number of stars in the observable universe.',
    interactive: { params: [{ id: 'moles', label: 'Moles', min: 0.5, max: 3, default: 1, step: 0.5, unit: 'mol' }] },
    steps: [
      { label: 'The number', text: 'Avogadro\'s number = 6.022 × 10²³ — a constant of nature.', duration: D.med },
      { label: 'Same per mole', text: 'Every mole contains exactly this many particles, regardless of substance.', duration: D.med },
      { label: 'Mass varies', text: 'A mole of carbon is 12 g, of water 18 g, of CO₂ 44 g — count fixed, mass not.', duration: D.long },
    ],
  },

  'Molar Mass': {
    type: 'mole_concept',
    formula: {
      expression: 'M = mass / moles  (g mol⁻¹)',
      symbols: [
        { sym: 'M', meaning: 'Molar mass — mass of one mole, in g/mol.' },
        { sym: 'n', meaning: 'Number of moles.' },
      ],
    },
    key_points: [
      'Molar mass is the mass of one mole of a substance, in g/mol.',
      'Numerically equal to the formula mass — different units.',
      'Lets you convert between mass and moles: n = mass / M.',
      'For H₂O, M = 18 g/mol; for NaCl, M = 58.5 g/mol.',
      'Used in every stoichiometry calculation.',
    ],
    real_life_example: 'A 1 L bottle of water has about 1000 g / 18 g·mol⁻¹ ≈ 55.5 moles of H₂O.',
    interactive: { params: [{ id: 'moles', label: 'Moles', min: 0.5, max: 3, default: 1, step: 0.5, unit: 'mol' }] },
    steps: [
      { label: 'Definition', text: 'Molar mass = mass of one mole of a substance, in g/mol.', duration: D.med },
      { label: 'Same value as formula mass', text: 'A formula mass of 18 amu means a molar mass of 18 g/mol.', duration: D.med },
      { label: 'Calculating mass', text: 'Mass = moles × molar mass — the central formula of stoichiometry.', duration: D.long },
    ],
  },

  'Chemical Equations': {
    type: 'balancing_equation',
    equation: '2H₂ + O₂ → 2H₂O',
    formula: {
      expression: 'Atoms in = atoms out',
      symbols: [
        { sym: 'Coefficient', meaning: 'Number in front of a formula — multiplies all atoms in it.' },
        { sym: 'Subscript', meaning: 'Number inside a formula — counts atoms of that element.' },
      ],
    },
    key_points: [
      'A chemical equation is a shorthand for a reaction.',
      'Mass is conserved — atoms on the left must equal atoms on the right.',
      'You balance by adjusting coefficients, never subscripts.',
      'States like (s), (l), (g), (aq) add context.',
      'A balanced equation is the basis of every stoichiometric calculation.',
    ],
    real_life_example: 'When hydrogen fuel cells run, the balanced reaction 2H₂ + O₂ → 2H₂O tells you exactly how much water each kilogram of H₂ produces.',
    steps: [
      { label: 'Write the equation', text: 'Reactants on the left, products on the right, arrow in between.', duration: D.med },
      { label: 'Count atoms', text: 'Tally each element on both sides; mismatches show what needs balancing.', duration: D.med },
      { label: 'Add coefficients', text: 'Insert numbers in front of formulas so atom counts match.', duration: D.med },
      { label: 'Balanced', text: 'Every element now has equal count on both sides.', duration: D.long },
    ],
  },

  // ── Ch 5. Energetics ──────────────────────────────────────────────────────
  'System, Surroundings, and Enthalpy': {
    type: 'exothermic_endothermic',
    formula: {
      expression: 'ΔH = H_products − H_reactants',
      symbols: [
        { sym: 'System', meaning: 'The reaction we are studying (e.g. contents of a beaker).' },
        { sym: 'Surroundings', meaning: 'Everything outside the system.' },
        { sym: 'ΔH', meaning: 'Enthalpy change — heat exchanged at constant pressure.' },
      ],
    },
    key_points: [
      'System = what we study; surroundings = everything else.',
      'Closed systems exchange energy but not matter; open systems exchange both.',
      'Enthalpy change ΔH tracks heat flow at constant pressure.',
      'ΔH < 0 means heat leaves the system (exothermic).',
      'ΔH > 0 means heat is absorbed by the system (endothermic).',
    ],
    real_life_example: 'A hot drink in a thermos is a closed system: it exchanges heat with the surroundings slowly through the walls.',
    steps: [
      { label: 'Define the system', text: 'Choose what you are watching — usually the contents of your reaction vessel.', duration: D.med },
      { label: 'Surroundings', text: 'The rest of the universe — where heat goes to or comes from.', duration: D.med },
      { label: 'Enthalpy change ΔH', text: 'The heat exchanged at constant pressure; sign tells you direction.', duration: D.long },
    ],
  },

  'Exothermic and Endothermic Reactions': {
    type: 'exothermic_endothermic',
    key_points: [
      'Exothermic reactions release heat — surroundings warm up.',
      'Endothermic reactions absorb heat — surroundings cool down.',
      'Combustion, neutralisation and most rusting are exothermic.',
      'Photosynthesis, melting ice and dissolving NH₄NO₃ are endothermic.',
      'The sign of ΔH summarises which kind it is.',
    ],
    real_life_example: 'A cold pack snaps and gets cold because dissolving ammonium nitrate is endothermic — it pulls heat from your skin.',
    steps: [
      { label: 'Exothermic', text: 'Heat flows OUT of the system; ΔH is negative.', duration: D.med },
      { label: 'Surroundings warm', text: 'You feel the beaker get warmer to the touch.', duration: D.med },
      { label: 'Endothermic', text: 'Heat flows INTO the system; ΔH is positive.', duration: D.med },
      { label: 'Surroundings cool', text: 'The beaker now feels cold — surroundings have given up heat.', duration: D.long },
    ],
  },

  'Bond Breaking and Formation': {
    type: 'bond_energy',
    formula: {
      expression: 'ΔH_rxn ≈ Σ(bonds broken) − Σ(bonds formed)',
      symbols: [
        { sym: 'Bond broken', meaning: 'Requires energy input — endothermic step.' },
        { sym: 'Bond formed', meaning: 'Releases energy — exothermic step.' },
      ],
    },
    key_points: [
      'Breaking bonds always requires energy (endothermic).',
      'Forming bonds always releases energy (exothermic).',
      'The net energy change is the difference between the two.',
      'If more energy is released than absorbed, the reaction is overall exothermic.',
      'Strong bonds need more energy to break.',
    ],
    real_life_example: 'Burning natural gas: breaking C–H and O=O bonds costs energy, but forming the C=O and O–H bonds in CO₂ and H₂O releases far more.',
    steps: [
      { label: 'Break: energy in', text: 'Reactant bonds require energy input to break.', duration: D.med },
      { label: 'Atoms separated', text: 'Atoms are now free to recombine in new arrangements.', duration: D.med },
      { label: 'Form: energy out', text: 'When new bonds form, energy is released.', duration: D.long },
    ],
  },

  'Activation Energy and Transition State': {
    type: 'energy_diagram',
    formula: {
      expression: 'Reactants → [TS]‡ → Products',
      symbols: [
        { sym: 'E_a', meaning: 'Activation energy — minimum energy to react.' },
        { sym: '[TS]‡', meaning: 'Transition state — high-energy intermediate.' },
        { sym: 'ΔH', meaning: 'Enthalpy change — energy difference between reactants and products.' },
      ],
    },
    key_points: [
      'Reactions need a minimum energy — the activation energy E_a — to start.',
      'At the top of the hump sits the transition state, an unstable high-energy species.',
      'If the energy barrier is high, the reaction is slow at room temperature.',
      'Heating supplies enough energy to climb the hump faster.',
      'ΔH is the height difference between reactants and products, not E_a.',
    ],
    real_life_example: 'A match has to be struck (extra energy) to light — striking provides the activation energy for combustion.',
    interactive: { params: [{ id: 'activation_energy', label: 'Activation energy', min: 40, max: 200, default: 100, step: 10, unit: 'kJ' }] },
    steps: [
      { label: 'Reactants line', text: 'Reactants sit at a defined energy level.', duration: D.med },
      { label: 'Climb to transition state', text: 'Energy is needed to reach the unstable peak — this is E_a.', duration: D.med },
      { label: 'Transition state', text: 'At the top, partial bonds — neither reactant nor product.', duration: D.med },
      { label: 'Drop to products', text: 'Products settle at their own energy level; ΔH = E_products − E_reactants.', duration: D.long },
    ],
  },

  'The Role of Catalysts': {
    type: 'energy_diagram',
    formula: {
      expression: 'Catalyst lowers E_a (ΔH unchanged)',
      symbols: [
        { sym: 'Catalyst', meaning: 'Substance that speeds up a reaction without being consumed.' },
        { sym: 'E_a', meaning: 'Activation energy — the barrier the catalyst lowers.' },
      ],
    },
    key_points: [
      'A catalyst speeds up a reaction without being consumed.',
      'It lowers the activation energy by offering an alternative path.',
      'ΔH is unchanged — only the route is different.',
      'Nickel catalyses the hydrogenation of oil → vegetable ghee.',
      'Platinum catalyses sulphuric acid production.',
    ],
    real_life_example: 'A car\'s catalytic converter contains platinum that turns toxic CO and NOx into less harmful gases.',
    interactive: { params: [{ id: 'catalyst', label: 'Catalyst present', min: 0, max: 1, default: 0, step: 1 }] },
    steps: [
      { label: 'Uncatalysed', text: 'Reaction must climb the full activation-energy hump.', duration: D.med },
      { label: 'Add catalyst', text: 'A catalyst provides an alternative pathway.', duration: D.med },
      { label: 'Lower hump', text: 'The new pathway has a smaller activation-energy peak.', duration: D.med },
      { label: 'Faster reaction', text: 'More molecules cross the lower barrier per second — rate jumps.', duration: D.long },
    ],
  },

  'Energetics in Living Organisms': {
    type: 'exothermic_endothermic',
    key_points: [
      'Photosynthesis is endothermic: plants absorb light energy to build glucose.',
      'Cellular respiration is exothermic: glucose + O₂ release energy for the cell.',
      'The body stores energy as ATP — the universal currency.',
      'Muscles, brain and heart all run on the energy of these reactions.',
      'Together they balance the carbon and energy cycles.',
    ],
    real_life_example: 'When you sprint, your muscles burn glucose with oxygen — the same exothermic reaction that warms your whole body afterwards.',
    steps: [
      { label: 'Photosynthesis (endo)', text: 'Plants absorb sunlight: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂.', duration: D.med },
      { label: 'Energy stored', text: 'The energy is stored in the chemical bonds of glucose.', duration: D.med },
      { label: 'Respiration (exo)', text: 'Cells reverse the reaction: glucose + O₂ → CO₂ + H₂O + energy.', duration: D.long },
    ],
  },

  // ── Ch 6. Equilibria ──────────────────────────────────────────────────────
  'Reversible and Irreversible Reactions': {
    type: 'reversible_reaction',
    equation: 'A ⇌ B',
    key_points: [
      'Irreversible reactions go only in one direction; products are stable.',
      'Reversible reactions can run both forwards and backwards.',
      'The ⇌ symbol marks a reversible reaction.',
      'Many natural processes (e.g. dissolving) are reversible.',
      'Combustion is essentially irreversible — you can\'t un-burn wood.',
    ],
    real_life_example: 'Salt dissolving in water is reversible (you can evaporate it back). Burning a candle is not.',
    steps: [
      { label: 'Irreversible', text: 'Reaction goes only one way — represented by →.', duration: D.med },
      { label: 'Reversible', text: 'Reaction can go both ways — represented by ⇌.', duration: D.med },
      { label: 'Forward direction', text: 'Reactants become products.', duration: D.med },
      { label: 'Reverse direction', text: 'Products turn back into reactants.', duration: D.long },
    ],
  },

  'Chemical and Dynamic Equilibrium': {
    type: 'dynamic_equilibrium',
    equation: 'forward rate = reverse rate',
    key_points: [
      'In a closed reversible reaction, both directions run continuously.',
      'Equilibrium is when forward and reverse rates are equal.',
      'Concentrations stop changing — but the reactions never actually stop.',
      'It is dynamic: particles still convert in both directions.',
      'Both reactants and products are present at equilibrium.',
    ],
    real_life_example: 'A sealed bottle of soda is at equilibrium — CO₂ is constantly dissolving and escaping at the same rate.',
    steps: [
      { label: 'Forward dominates', text: 'Initially the forward rate is high; reverse rate is tiny.', duration: D.med },
      { label: 'Reverse rate climbs', text: 'As products build up, the reverse reaction speeds up.', duration: D.med },
      { label: 'Rates equal', text: 'Eventually both rates match — equilibrium is reached.', duration: D.med },
      { label: 'Dynamic, not static', text: 'Concentrations stay constant but particles keep converting both ways.', duration: D.long },
    ],
  },

  'Reversible Physical Changes': {
    type: 'melting_freezing',
    key_points: [
      'Phase changes are reversible physical changes.',
      'Melting (solid → liquid) and freezing (liquid → solid) are opposites.',
      'Evaporation (liquid → gas) and condensation (gas → liquid) are opposites.',
      'Sublimation (solid → gas) and deposition reverse each other.',
      'No new substance forms — only the arrangement changes.',
    ],
    real_life_example: 'Ice cubes in a glass slowly melt; if you put the water back in the freezer, you get the ice back — same H₂O throughout.',
    interactive: { params: [{ id: 'temperature', label: 'Temperature', min: -30, max: 30, default: 0, step: 5, unit: '°C' }] },
    steps: [
      { label: 'Solid lattice', text: 'Particles vibrate in a rigid lattice — definite shape and volume.', duration: D.med },
      { label: 'Heat added → melts', text: 'Lattice loosens, particles begin to flow.', duration: D.med },
      { label: 'Cool back → refreezes', text: 'Particles slow down and lock back into the lattice.', duration: D.med },
      { label: 'Reversible cycle', text: 'The same particles oscillate between phases — no new substance is created.', duration: D.long },
    ],
  },

  'Factors Affecting Equilibrium': {
    type: 'le_chatelier',
    formula: {
      expression: "Le Chatelier's principle",
      symbols: [
        { sym: 'Concentration', meaning: 'Adding reactant shifts right; adding product shifts left.' },
        { sym: 'Temperature', meaning: 'Depends on exo/endo direction of the forward reaction.' },
        { sym: 'Pressure', meaning: 'For gases — favours the side with fewer moles.' },
        { sym: 'Catalyst', meaning: 'Speeds both directions equally; does not shift equilibrium.' },
      ],
    },
    key_points: [
      'A system at equilibrium resists disturbance — Le Chatelier\'s principle.',
      'Adding reactant pushes equilibrium toward products.',
      'Removing product also pushes equilibrium toward more products.',
      'Higher temperature favours the endothermic direction.',
      'Catalysts change rate but never the equilibrium position.',
    ],
    real_life_example: 'In your blood, CO₂ + H₂O ⇌ H₂CO₃ — when you breathe out, removing CO₂ shifts the equilibrium and keeps blood pH stable.',
    interactive: { params: [{ id: 'shift', label: 'Disturbance', min: -1, max: 1, default: 0, step: 0.1 }] },
    steps: [
      { label: 'Add reactant', text: 'Forward rate increases; equilibrium shifts right.', duration: D.med },
      { label: 'Remove product', text: 'Reverse rate drops; equilibrium also shifts right.', duration: D.med },
      { label: 'Change T or P', text: 'Temperature and pressure each tilt the balance, depending on the reaction.', duration: D.med },
      { label: 'Catalyst', text: 'Does NOT shift the position — only speeds up reaching it.', duration: D.long },
    ],
  },

  'Industrial Application: The Haber Process': {
    type: 'le_chatelier',
    equation: 'N₂ + 3H₂ ⇌ 2NH₃',
    formula: {
      expression: 'N₂ + 3H₂ ⇌ 2NH₃ (Fe catalyst)',
      symbols: [
        { sym: 'Fe', meaning: 'Iron catalyst — speeds the reaction.' },
        { sym: '~400 °C', meaning: 'Temperature compromise (lower T favours yield, raises rate too slow).' },
        { sym: '~200 atm', meaning: 'High pressure favours NH₃ side (fewer moles of gas).' },
      ],
    },
    key_points: [
      'The Haber Process makes ammonia (NH₃) — the basis of fertilisers.',
      'N₂ + 3H₂ ⇌ 2NH₃: 4 moles of gas become 2.',
      'High pressure favours the 2-mole NH₃ side.',
      'Iron is used as a catalyst to reach equilibrium faster.',
      'Removing ammonia as a liquid drives the reaction nearly to completion.',
    ],
    real_life_example: 'Half the food eaten in the world is grown using nitrogen fertilisers produced by the Haber Process.',
    interactive: { params: [{ id: 'shift', label: 'Conditions', min: -1, max: 1, default: 0.5, step: 0.1 }] },
    steps: [
      { label: 'The equation', text: 'N₂ + 3H₂ ⇌ 2NH₃ — 4 moles of gas combine into 2 moles of NH₃.', duration: D.med },
      { label: 'High pressure', text: 'Pressure favours the side with fewer moles of gas — more NH₃.', duration: D.med },
      { label: 'Compromise T', text: 'Around 400 °C balances yield with rate; iron catalyst speeds it.', duration: D.med },
      { label: 'Remove ammonia', text: 'Liquefying and removing NH₃ shifts equilibrium forward continuously.', duration: D.long },
    ],
  },

  'Chapter Summary: Equilibria': {
    type: 'dynamic_equilibrium',
    key_points: [
      'Many reactions are reversible and reach a dynamic equilibrium.',
      'At equilibrium, forward and reverse rates are equal.',
      'Le Chatelier\'s principle predicts how disturbances shift equilibrium.',
      'Concentration, temperature and pressure all affect position.',
      'Catalysts speed both directions equally and never shift equilibrium.',
    ],
    real_life_example: 'Industrial production of ammonia, sulphuric acid and methanol all rely on equilibrium chemistry.',
    steps: [
      { label: 'Reversibility', text: 'Many reactions can run forward and backward.', duration: D.med },
      { label: 'Dynamic equilibrium', text: 'When rates match, concentrations stop changing but particles keep converting.', duration: D.med },
      { label: 'Le Chatelier', text: 'Disturb the system and equilibrium shifts to oppose the disturbance.', duration: D.med },
      { label: 'Industry', text: 'Engineers exploit these rules to get high yields of NH₃, H₂SO₄ and more.', duration: D.long },
    ],
  },

  // ── Ch 7. Acid Base ───────────────────────────────────────────────────────
  'Introduction to Acids and Bases': {
    type: 'ph_scale',
    formula: {
      expression: 'pH = −log [H⁺]',
      symbols: [
        { sym: 'Acid', meaning: 'Sour taste; turns blue litmus red; pH < 7.' },
        { sym: 'Base', meaning: 'Bitter taste; turns red litmus blue; pH > 7.' },
        { sym: 'pH', meaning: 'Logarithmic measure of [H⁺] from 0 to 14.' },
      ],
    },
    key_points: [
      'Acids taste sour and turn blue litmus red.',
      'Bases taste bitter, feel soapy and turn red litmus blue.',
      'pH measures how acidic or basic a solution is.',
      'pH < 7 is acidic, pH = 7 is neutral, pH > 7 is basic.',
      'Strong acids and bases are corrosive — handle with care.',
    ],
    real_life_example: 'Lemon juice (pH ≈ 2) is acidic, water (7) is neutral, baking soda solution (≈ 9) is basic.',
    interactive: { params: [{ id: 'ph', label: 'pH', min: 0, max: 14, default: 7, step: 0.5 }] },
    steps: [
      { label: 'Acidic', text: 'Sour taste, blue litmus → red, pH below 7.', duration: D.med },
      { label: 'Basic', text: 'Bitter taste, red litmus → blue, pH above 7.', duration: D.med },
      { label: 'pH scale', text: 'Runs from 0 (very acidic) to 14 (very basic); 7 is neutral.', duration: D.long },
    ],
  },

  'Classification and Sources of Acids': {
    type: 'acid_strength',
    key_points: [
      'Acids are classified by source: mineral (inorganic) and organic.',
      'Mineral acids include HCl, H₂SO₄, HNO₃.',
      'Organic acids come from living things — acetic acid (vinegar), citric acid.',
      'Strong acids dissociate completely in water.',
      'Weak acids dissociate only partially.',
    ],
    real_life_example: 'Vinegar (acetic acid) is a weak organic acid; battery fluid (sulphuric acid) is a strong mineral acid.',
    steps: [
      { label: 'Mineral acids', text: 'HCl, H₂SO₄, HNO₃ — strong, industrially important.', duration: D.med },
      { label: 'Organic acids', text: 'Acetic, citric, formic — found in food and living things.', duration: D.med },
      { label: 'Strong vs weak', text: 'Strong acids dissociate fully; weak acids only partially.', duration: D.long },
    ],
  },

  'Understanding Bases and Alkalis': {
    type: 'ph_scale',
    key_points: [
      'A base reacts with an acid to form salt and water.',
      'An alkali is a soluble base — releases OH⁻ in water.',
      'NaOH, KOH and Ca(OH)₂ are common alkalis.',
      'Mg(OH)₂ is a base but only slightly soluble.',
      'Bases turn red litmus blue and feel slippery.',
    ],
    real_life_example: 'Milk of magnesia (Mg(OH)₂) is taken to neutralise stomach acid; soap is alkaline.',
    interactive: { params: [{ id: 'ph', label: 'pH', min: 7, max: 14, default: 11, step: 0.5 }] },
    steps: [
      { label: 'Base defined', text: 'A base accepts H⁺ and reacts with acids to give salt + water.', duration: D.med },
      { label: 'Alkali = soluble base', text: 'NaOH, KOH dissolve fully — they are alkalis.', duration: D.med },
      { label: 'pH 8–14 region', text: 'Bases sit on the upper half of the pH scale.', duration: D.long },
    ],
  },

  'The Arrhenius Concept of Acids and Bases': {
    type: 'proton_transfer',
    formula: {
      expression: 'Acid → H⁺(aq); Base → OH⁻(aq)',
      symbols: [
        { sym: 'Acid (Arrhenius)', meaning: 'Substance that releases H⁺ in water.' },
        { sym: 'Base (Arrhenius)', meaning: 'Substance that releases OH⁻ in water.' },
      ],
    },
    key_points: [
      'Arrhenius defined acids as H⁺ donors in water.',
      'Bases were defined as OH⁻ donors in water.',
      'The theory only applies to aqueous solutions.',
      'HCl → H⁺ + Cl⁻ in water — Arrhenius acid.',
      'NaOH → Na⁺ + OH⁻ in water — Arrhenius base.',
    ],
    real_life_example: 'Stomach acid is HCl dissolved in water — an Arrhenius acid that ionises to release H⁺.',
    steps: [
      { label: 'Acid releases H⁺', text: 'In water, an Arrhenius acid splits to give H⁺ ions.', duration: D.med },
      { label: 'Base releases OH⁻', text: 'In water, an Arrhenius base splits to give OH⁻ ions.', duration: D.med },
      { label: 'Limitation', text: 'Only works in aqueous solutions — does not cover NH₃ as a base.', duration: D.long },
    ],
  },

  'Role of Water and Hydronium Ions': {
    type: 'proton_transfer',
    equation: 'HCl + H₂O → H₃O⁺ + Cl⁻',
    formula: {
      expression: 'H⁺ + H₂O → H₃O⁺',
      symbols: [
        { sym: 'H⁺', meaning: 'Bare proton — never travels alone in water.' },
        { sym: 'H₃O⁺', meaning: 'Hydronium ion — H⁺ attached to a water molecule.' },
      ],
    },
    key_points: [
      'A bare proton (H⁺) is too reactive to exist alone in water.',
      'Water accepts the proton via a lone pair: H₂O + H⁺ → H₃O⁺.',
      'H₃O⁺ is called the hydronium ion.',
      'Strong acids fully convert to H₃O⁺; weak acids only partially.',
      '[H₃O⁺] is what pH actually measures.',
    ],
    real_life_example: 'Adding HCl to water creates hydronium ions — the acidic species responsible for the sour taste of vinegar too.',
    steps: [
      { label: 'Bare H⁺', text: 'A proton on its own is far too reactive — it cannot float in water.', duration: D.med },
      { label: 'Water accepts', text: 'A lone pair on H₂O grabs the proton.', duration: D.med },
      { label: 'Hydronium formed', text: 'The result is the hydronium ion H₃O⁺.', duration: D.long },
    ],
  },

  'Neutralization Reactions': {
    type: 'neutralization',
    equation: 'HCl + NaOH → NaCl + H₂O',
    formula: {
      expression: 'H⁺ + OH⁻ → H₂O',
      symbols: [
        { sym: 'H⁺', meaning: 'From the acid.' },
        { sym: 'OH⁻', meaning: 'From the base.' },
        { sym: 'Spectator ions', meaning: 'Na⁺, Cl⁻ — present but unchanged; form the salt.' },
      ],
    },
    key_points: [
      'Acid + base → salt + water.',
      'The actual reaction is H⁺ + OH⁻ → H₂O.',
      'The remaining ions (Na⁺, Cl⁻) are called spectator ions.',
      'When they crystallise, they form the salt of the reaction.',
      'Neutralisation is exothermic — releases heat.',
    ],
    real_life_example: 'Antacid tablets neutralise stomach acid: HCl + base → salt + water — that\'s why they relieve heartburn.',
    steps: [
      { label: 'H⁺ and OH⁻', text: 'Acid contributes H⁺; base contributes OH⁻.', duration: D.med },
      { label: 'Pairing', text: 'H⁺ and OH⁻ pair up to form water.', duration: D.med },
      { label: 'Spectators left', text: 'Na⁺ and Cl⁻ remain in solution — they crystallise as NaCl.', duration: D.long },
    ],
  },

  'Indicators and Uses of Acids': {
    type: 'indicator_change',
    key_points: [
      'Indicators change colour depending on pH.',
      'Litmus: red in acid, blue in base.',
      'Phenolphthalein: colourless in acid, pink in base.',
      'Methyl orange: red in acid, yellow in base.',
      'Oxalic acid removes rust and ink; sulphuric acid powers car batteries.',
    ],
    real_life_example: 'A drop of phenolphthalein in colourless soap solution turns pink — proving soap is basic.',
    interactive: { params: [{ id: 'ph', label: 'pH', min: 0, max: 14, default: 7, step: 0.5 }] },
    steps: [
      { label: 'Litmus', text: 'Red in acid, blue in base — the most common school indicator.', duration: D.med },
      { label: 'Phenolphthalein', text: 'Colourless below pH 8.3, bright pink above.', duration: D.med },
      { label: 'Methyl orange', text: 'Red below pH 3.1, yellow above pH 4.4.', duration: D.long },
    ],
  },

  // ── Ch 8. Periodic Table ──────────────────────────────────────────────────
  'Historical Development of the Periodic Table': {
    type: 'periodic_table_interactive',
    key_points: [
      'Newlands (1864) proposed the Law of Octaves — every 8th element repeats properties.',
      'Mendeleev (1869) arranged elements by atomic mass and left gaps for unknowns.',
      'The gaps were filled in later with elements whose properties he had predicted.',
      'Moseley (1913) reordered by atomic number Z, removing inconsistencies.',
      'The modern table is the descendant of all three insights.',
    ],
    real_life_example: 'Mendeleev predicted gallium and germanium from gaps — both were later discovered with the predicted properties.',
    steps: [
      { label: 'Newlands\' octaves', text: 'Every 8th element seemed to share properties — a hint of periodicity.', duration: D.med },
      { label: 'Mendeleev\'s table (1869)', text: 'Arranged by atomic mass, with gaps for undiscovered elements.', duration: D.med },
      { label: 'Predictions filled in', text: 'Gallium and germanium were later discovered as Mendeleev had described.', duration: D.med },
      { label: 'Modern arrangement', text: 'Today we order by atomic number Z — Moseley\'s correction.', duration: D.long },
    ],
  },

  'The Modern Periodic Law': {
    type: 'periodic_table_interactive',
    formula: {
      expression: 'Properties are periodic functions of Z',
      symbols: [
        { sym: 'Z', meaning: 'Atomic number — the number of protons.' },
        { sym: 'Period', meaning: 'A row in the table; properties change gradually across.' },
        { sym: 'Group', meaning: 'A column; elements share similar properties.' },
      ],
    },
    key_points: [
      'Properties of elements are periodic functions of their atomic number.',
      'Periods are rows; groups are columns.',
      'Elements in the same group share valence electrons → similar chemistry.',
      'Trends in size, energy and electronegativity repeat across each period.',
      'There are 7 periods and 18 groups in the modern table.',
    ],
    real_life_example: 'All Group 1 metals (Li, Na, K) react vigorously with water — they share one valence electron.',
    steps: [
      { label: 'Order by Z', text: 'Elements are listed by their atomic number, not mass.', duration: D.med },
      { label: 'Rows = periods', text: 'Each row fills a new electron shell.', duration: D.med },
      { label: 'Columns = groups', text: 'Same column → same valence electrons → similar chemistry.', duration: D.long },
    ],
  },

  'Structure of the Modern Periodic Table': {
    type: 'periodic_table_interactive',
    key_points: [
      'The table has 7 periods and 18 groups.',
      'Elements divide into s-, p-, d- and f-blocks by which orbital fills last.',
      'Metals dominate the left, non-metals the right, metalloids the diagonal.',
      'Lanthanides and actinides sit below as the f-block.',
      'Colour coding by category helps reveal patterns at a glance.',
    ],
    real_life_example: 'Silicon — used in every microchip — sits on the metalloid diagonal between metals and non-metals.',
    steps: [
      { label: '7 periods, 18 groups', text: 'The grid structure organises all 118 known elements.', duration: D.med },
      { label: 'Blocks: s, p, d, f', text: 'Each block matches the last orbital being filled.', duration: D.med },
      { label: 'Metals → non-metals', text: 'Left side is metallic, right side non-metallic, diagonal is metalloid.', duration: D.med },
      { label: 'Lanthanides & actinides', text: 'The f-block is placed below for layout.', duration: D.long },
    ],
  },

  'Atomic Size and Radius': {
    type: 'periodic_trend',
    formula: {
      expression: 'r = ½ distance between bonded nuclei',
      symbols: [
        { sym: 'Across period', meaning: 'Radius decreases — more nuclear pull, no new shell.' },
        { sym: 'Down group', meaning: 'Radius increases — new shells added.' },
      ],
    },
    key_points: [
      'Atomic radius = half the distance between two bonded nuclei of the same element.',
      'Across a period, radius decreases — nuclear charge pulls electrons closer.',
      'Down a group, radius increases — new shells are added.',
      'The shielding effect reduces the pull on outer electrons.',
      'Li (152 pm) → Na (186 pm) → K (227 pm) is a clear group trend.',
    ],
    real_life_example: 'A potassium atom is noticeably bigger than a lithium atom — that\'s why K reacts even more violently with water than Li.',
    interactive: { params: [{ id: 'view', label: 'Period (0) / Group (1)', min: 0, max: 1, default: 1, step: 1 }] },
    steps: [
      { label: 'Definition', text: 'Atomic radius is half the distance between two bonded nuclei.', duration: D.med },
      { label: 'Across a period', text: 'Radius decreases — same shell, stronger nuclear pull.', duration: D.med },
      { label: 'Down a group', text: 'Radius increases — extra shells outweigh the extra nuclear charge.', duration: D.long },
    ],
  },

  'Ionization Energy': {
    type: 'periodic_trend',
    formula: {
      expression: 'IE: energy to remove an outer electron',
      symbols: [
        { sym: '1st IE', meaning: 'Energy to remove the first (outermost) electron.' },
        { sym: '2nd IE', meaning: 'Energy to remove the next electron — always higher.' },
      ],
    },
    key_points: [
      'Ionisation energy is the energy needed to remove an outer electron.',
      'IE increases across a period — atoms get smaller and grip electrons tighter.',
      'IE decreases down a group — outer electrons sit further from the nucleus.',
      '1st IE < 2nd IE < 3rd IE — each removal pulls from a tighter system.',
      'Noble gases have the highest IE in their period.',
    ],
    real_life_example: 'Caesium (Cs) loses its outermost electron so easily that it ignites in air — its IE is among the lowest known.',
    interactive: { params: [{ id: 'view', label: 'Period (0) / Group (1)', min: 0, max: 1, default: 0, step: 1 }] },
    steps: [
      { label: 'Definition', text: 'IE = energy to remove the outermost electron from a gaseous atom.', duration: D.med },
      { label: 'Across period', text: 'IE rises — tighter nuclear hold on outer electrons.', duration: D.med },
      { label: 'Down group', text: 'IE falls — outer electron is further from the nucleus, easier to remove.', duration: D.long },
    ],
  },

  'Electron Affinity and Electronegativity': {
    type: 'periodic_trend',
    formula: {
      expression: 'EA: energy released gaining an e⁻; EN: pull on shared e⁻',
      symbols: [
        { sym: 'EA', meaning: 'Electron affinity — energy released when an atom gains an electron.' },
        { sym: 'EN', meaning: 'Electronegativity — power to attract a shared pair (Pauling scale).' },
      ],
    },
    key_points: [
      'Electron affinity = energy released when an atom gains an electron.',
      'Electronegativity = ability to attract shared electrons in a bond.',
      'Both increase across a period and decrease down a group.',
      'Fluorine is the most electronegative element (≈ 4.0 on Pauling scale).',
      'Halogens have high EA — they crave one more electron.',
    ],
    real_life_example: 'Fluorine\'s extreme electronegativity is why hydrofluoric acid etches glass while plain water cannot.',
    interactive: { params: [{ id: 'view', label: 'Period (0) / Group (1)', min: 0, max: 1, default: 0, step: 1 }] },
    steps: [
      { label: 'Electron affinity', text: 'Energy released when a neutral atom gains an electron.', duration: D.med },
      { label: 'Electronegativity', text: 'How strongly an atom pulls the shared pair in a covalent bond.', duration: D.med },
      { label: 'Trends', text: 'Both rise across a period and fall down a group; F sits at the top.', duration: D.long },
    ],
  },

  // ── Ch 9. Group Properties ────────────────────────────────────────────────
  'Introduction to Group Trends': {
    type: 'periodic_trend',
    key_points: [
      'Elements in the same group share the same number of valence electrons.',
      'That common valence shell drives similar chemistry.',
      'Reactivity changes predictably down each group.',
      'Group 1 reactivity rises down; Group 17 reactivity falls down.',
      'Group properties give a powerful organising principle for chemistry.',
    ],
    real_life_example: 'Why do potassium and sodium both react violently with water? Both are Group 1 with one valence electron to lose.',
    interactive: { params: [{ id: 'view', label: 'Period (0) / Group (1)', min: 0, max: 1, default: 1, step: 1 }] },
    steps: [
      { label: 'Shared valence', text: 'Same column means same valence electron count.', duration: D.med },
      { label: 'Similar chemistry', text: 'Common reactions follow from common valence configuration.', duration: D.med },
      { label: 'Reactivity gradient', text: 'Reactivity changes systematically down each group.', duration: D.long },
    ],
  },

  'Group 1: The Alkali Metals': {
    type: 'group_properties',
    equation: '2Na + 2H₂O → 2NaOH + H₂↑',
    formula: {
      expression: 'Reactivity ↑ down the group',
      symbols: [
        { sym: 'Valence e⁻', meaning: 'Exactly one — easily lost.' },
        { sym: 'Li, Na, K, Rb, Cs', meaning: 'Reactivity increases moving down.' },
      ],
    },
    key_points: [
      'Group 1 are the alkali metals (excluding hydrogen).',
      'They all have one outer electron — easily lost to form +1 ions.',
      'Soft enough to be cut with a knife; low density.',
      'They react vigorously with water giving an alkali and hydrogen gas.',
      'Reactivity increases down the group: Li < Na < K < Rb < Cs.',
    ],
    real_life_example: 'A pea-sized piece of potassium dropped in water bursts into a lilac flame — Group 1 reactivity in action.',
    interactive: { params: [{ id: 'group', label: 'Group #', min: 1, max: 1, default: 1, step: 1 }] },
    steps: [
      { label: 'One valence electron', text: 'Each Group 1 atom has a single outer electron — easily lost.', duration: D.med },
      { label: 'Form +1 ions', text: 'They give up that electron to non-metals to form stable +1 ions.', duration: D.med },
      { label: 'React with water', text: 'Vigorous reaction with water releases H₂ and an alkaline hydroxide.', duration: D.med },
      { label: 'Reactivity grows', text: 'Larger atoms (Rb, Cs) lose the outer electron more easily — react harder.', duration: D.long },
    ],
  },

  'Group 2: The Alkaline Earth Metals': {
    type: 'group_properties',
    key_points: [
      'Group 2 metals are Be, Mg, Ca, Sr, Ba.',
      'They have two outer electrons — lose both to form +2 ions.',
      'Less reactive than Group 1 because they need to lose two electrons.',
      'Magnesium burns with a bright white flame to give MgO.',
      'Reactivity also increases down the group.',
    ],
    real_life_example: 'Calcium in bones and teeth, magnesium in chlorophyll — Group 2 metals are essential to life.',
    interactive: { params: [{ id: 'group', label: 'Group #', min: 2, max: 2, default: 2, step: 1 }] },
    steps: [
      { label: 'Two valence electrons', text: 'Each Group 2 atom holds two electrons in its outer shell.', duration: D.med },
      { label: 'Form +2 ions', text: 'Loss of both electrons gives stable +2 cations.', duration: D.med },
      { label: 'React with acids', text: 'Mg + 2HCl → MgCl₂ + H₂↑ — Mg burns brightly in oxygen.', duration: D.long },
    ],
  },

  'Group 17: The Halogens': {
    type: 'group_properties',
    formula: {
      expression: 'Reactivity ↓ down the group',
      symbols: [
        { sym: 'Diatomic', meaning: 'Exist as F₂, Cl₂, Br₂, I₂ molecules.' },
        { sym: '7 valence e⁻', meaning: 'Need one more to complete octet — strong oxidisers.' },
      ],
    },
    key_points: [
      'Halogens have 7 valence electrons — one short of an octet.',
      'They form −1 ions by gaining one electron.',
      'States at room temperature: F₂ and Cl₂ gases, Br₂ liquid, I₂ solid.',
      'Reactivity DECREASES down the group: F > Cl > Br > I.',
      'Used as disinfectants and bleaching agents.',
    ],
    real_life_example: 'Chlorine added to swimming pools kills bacteria by oxidising them — classic halogen reactivity.',
    interactive: { params: [{ id: 'group', label: 'Group #', min: 17, max: 17, default: 17, step: 1 }] },
    steps: [
      { label: 'F, Cl, Br, I', text: 'Halogens range from gases (F, Cl) through liquid (Br) to solid (I).', duration: D.med },
      { label: '7 valence electrons', text: 'They are one electron short of an octet — strong electron pullers.', duration: D.med },
      { label: 'Form −1 ions', text: 'Gaining one electron gives the stable halide ion.', duration: D.med },
      { label: 'Reactivity drops down', text: 'F is the most reactive; I the least — opposite of Group 1.', duration: D.long },
    ],
  },

  'Group 18: The Noble Gases': {
    type: 'group_properties',
    key_points: [
      'Noble gases are He, Ne, Ar, Kr, Xe and Rn.',
      'They have a complete outer shell — chemically inert.',
      'They exist as monatomic gases.',
      'Used in lighting: neon signs, argon in light bulbs, helium for balloons.',
      'Their full octet inspired the octet rule itself.',
    ],
    real_life_example: 'The red glow of a neon sign and the yellow of a sodium street lamp both rely on noble-gas chemistry.',
    interactive: { params: [{ id: 'group', label: 'Group #', min: 18, max: 18, default: 18, step: 1 }] },
    steps: [
      { label: 'Full outer shell', text: 'All noble gases already have a complete octet (or duplet for He).', duration: D.med },
      { label: 'Chemically inert', text: 'They form virtually no compounds under normal conditions.', duration: D.med },
      { label: 'Applications', text: 'Lighting, balloons, MRI cooling, deep-sea diving mixes.', duration: D.long },
    ],
  },

  'Transition Elements': {
    type: 'group_properties',
    // Tell renderGroupProperties to render the d-block variant (Fe, Cu, Zn, Ag, Au).
    extra: { group: 'd' },
    key_points: [
      'Transition metals occupy the central d-block of the periodic table.',
      'They show multiple oxidation states (e.g. Fe²⁺ and Fe³⁺).',
      'Many of their compounds are coloured (CuSO₄ is blue, KMnO₄ purple).',
      'They make excellent catalysts (Fe in Haber, Ni in hydrogenation).',
      'Form alloys easily — steel, brass, bronze are transition-metal alloys.',
    ],
    real_life_example: 'The colour change from blue Cu²⁺ to green-blue when copper rusts shows transition-metal chemistry in action.',
    steps: [
      { label: 'd-block', text: 'Transition elements fill d-orbitals, sitting between Groups 2 and 13.', duration: D.med },
      { label: 'Variable oxidation states', text: 'Multiple stable charges — Fe²⁺/Fe³⁺, Cu⁺/Cu²⁺.', duration: D.med },
      { label: 'Coloured compounds', text: 'd-d electronic transitions absorb visible light.', duration: D.med },
      { label: 'Catalysts and alloys', text: 'Used industrially as catalysts and combined into useful alloys.', duration: D.long },
    ],
  },

  // ── Ch 10. Environmental ──────────────────────────────────────────────────
  'Introduction to Environmental Chemistry': {
    type: 'concept_map',
    key_points: [
      'Environmental chemistry studies chemical processes in the natural environment.',
      'It spans the atmosphere, hydrosphere and lithosphere.',
      'Pollutants enter air, water and soil from human activity.',
      'Effects include climate change, acid rain and habitat damage.',
      'Mitigation needs both technology and policy.',
    ],
    real_life_example: 'Smoke from burning fossil fuels, runoff from agriculture and plastic in the ocean are all environmental-chemistry problems.',
    steps: [
      { label: 'Scope', text: 'Studies chemistry in atmosphere, hydrosphere and lithosphere.', duration: D.med },
      { label: 'Pollutants enter', text: 'Industrial and human activity adds pollutants to the environment.', duration: D.med },
      { label: 'Impacts', text: 'Climate change, acid rain, ozone depletion, water pollution.', duration: D.long },
    ],
  },

  'Segments of the Atmosphere': {
    type: 'atmosphere_layers',
    key_points: [
      'Troposphere (0–12 km): weather happens; we live here.',
      'Stratosphere (12–50 km): contains the ozone layer.',
      'Mesosphere (50–85 km): coldest layer; meteors burn up.',
      'Thermosphere (85–700 km): aurora glow; very thin air.',
      'Exosphere (700+ km): merges with outer space.',
    ],
    real_life_example: 'Commercial planes cruise at the bottom of the stratosphere — above weather and just below the ozone layer.',
    steps: [
      { label: 'Troposphere', text: 'Weather, clouds, and most of the air mass are here.', duration: D.med },
      { label: 'Stratosphere', text: 'Home to the protective ozone layer.', duration: D.med },
      { label: 'Higher layers', text: 'Mesosphere → thermosphere → exosphere as you climb.', duration: D.long },
    ],
  },

  'Air Pollutants: CO and CO2': {
    type: 'greenhouse_effect',
    key_points: [
      'CO is produced by incomplete combustion of fuels.',
      'CO binds haemoglobin and prevents oxygen transport — highly toxic.',
      'CO₂ is the product of complete combustion.',
      'CO₂ is the dominant greenhouse gas driving global warming.',
      'Cleaner engines and renewable energy reduce both pollutants.',
    ],
    real_life_example: 'A car engine produces CO (toxic) and CO₂ (greenhouse) — catalytic converters reduce both.',
    interactive: { params: [{ id: 'ghg_concentration', label: 'CO₂ level', min: 0.5, max: 2, default: 1, step: 0.1 }] },
    steps: [
      { label: 'Incomplete combustion', text: 'Insufficient O₂ produces CO instead of CO₂.', duration: D.med },
      { label: 'CO toxicity', text: 'CO binds haemoglobin and blocks oxygen transport.', duration: D.med },
      { label: 'CO₂ and warming', text: 'CO₂ traps IR radiation, intensifying the greenhouse effect.', duration: D.long },
    ],
  },

  'Greenhouse Effect and Global Warming': {
    type: 'greenhouse_effect',
    formula: {
      expression: 'Sunlight in → IR trapped → warming',
      symbols: [
        { sym: 'Sunlight', meaning: 'Visible solar radiation passes through atmosphere freely.' },
        { sym: 'IR', meaning: 'Infrared re-emitted from Earth, trapped by greenhouse gases.' },
        { sym: 'GHGs', meaning: 'CO₂, CH₄, H₂O vapour absorb the IR.' },
      ],
    },
    key_points: [
      'Sunlight (visible) passes through the atmosphere and warms the Earth.',
      'Earth radiates the energy back as infrared (IR).',
      'Greenhouse gases (CO₂, CH₄, H₂O) absorb the IR and re-emit it.',
      'This natural effect keeps Earth livable.',
      'Excess CO₂ from fossil fuels intensifies the effect → global warming.',
    ],
    real_life_example: 'A car parked in the sun gets hotter than the outside air — the same effect, on a small scale, as Earth\'s atmosphere.',
    interactive: { params: [{ id: 'ghg_concentration', label: 'GHG level', min: 0.5, max: 2.5, default: 1, step: 0.1 }] },
    steps: [
      { label: 'Sunlight enters', text: 'Visible radiation passes through the atmosphere unobstructed.', duration: D.med },
      { label: 'Earth re-emits IR', text: 'Warmed surface radiates infrared energy back upward.', duration: D.med },
      { label: 'GHGs trap IR', text: 'CO₂, CH₄ and H₂O absorb the IR and re-emit it — keeping heat near Earth.', duration: D.med },
      { label: 'More GHGs → warming', text: 'Burning fossil fuels raises CO₂, intensifying the natural effect.', duration: D.long },
    ],
  },

  'Acid Rain and its Effects': {
    type: 'acid_rain',
    equation: 'SO₂ + H₂O → H₂SO₄',
    formula: {
      expression: 'SO₂ + H₂O → H₂SO₄ ;  NOx + H₂O → HNO₃',
      symbols: [
        { sym: 'SO₂', meaning: 'Sulphur dioxide from fossil-fuel combustion.' },
        { sym: 'NOx', meaning: 'Nitrogen oxides from car exhaust and lightning.' },
        { sym: 'H₂SO₄ / HNO₃', meaning: 'Strong acids that form in rain droplets.' },
      ],
    },
    key_points: [
      'Acid rain forms when SO₂ and NOx react with water vapour in clouds.',
      'The resulting H₂SO₄ and HNO₃ acidify rain.',
      'Acid rain dissolves CaCO₃ in marble buildings — damaging monuments.',
      'It strips nutrients from soil, harming forests.',
      'Lakes acidified by it become uninhabitable for fish.',
    ],
    real_life_example: 'The Taj Mahal\'s marble surface has been eroded over decades by acid rain from nearby industry.',
    interactive: { params: [{ id: 'emission', label: 'Emissions', min: 0.5, max: 2, default: 1, step: 0.1 }] },
    steps: [
      { label: 'Pollutants emitted', text: 'Factories and cars release SO₂ and NOx.', duration: D.med },
      { label: 'React in atmosphere', text: 'In clouds, SO₂ + H₂O → H₂SO₄ and NOx + H₂O → HNO₃.', duration: D.med },
      { label: 'Acid falls', text: 'Acid rain drops onto land, water and buildings.', duration: D.med },
      { label: 'Damage spreads', text: 'Marble erodes, soils lose nutrients, lakes acidify.', duration: D.long },
    ],
  },

  'Ozone Depletion': {
    type: 'ozone_layer',
    equation: 'O₃ + Cl· → ClO· + O₂',
    formula: {
      expression: 'CFC → Cl· (catalyst destroys O₃)',
      symbols: [
        { sym: 'CFC', meaning: 'Chlorofluorocarbon from refrigerators and aerosols.' },
        { sym: 'Cl·', meaning: 'Chlorine radical — catalyses O₃ destruction.' },
        { sym: 'O₃', meaning: 'Ozone — absorbs UV in the stratosphere.' },
      ],
    },
    key_points: [
      'Stratospheric ozone shields Earth from harmful UV radiation.',
      'CFCs from old refrigerators and aerosols rise to the stratosphere.',
      'UV breaks CFCs to release Cl radicals.',
      'Each Cl radical can destroy thousands of ozone molecules.',
      'Less ozone → more UV reaching the surface → skin cancer, cataracts.',
    ],
    real_life_example: 'The Antarctic ozone hole, discovered in 1985, led to the Montreal Protocol banning CFCs worldwide.',
    interactive: { params: [{ id: 'cfc_concentration', label: 'CFC level', min: 0, max: 2, default: 1, step: 0.1 }] },
    steps: [
      { label: 'Ozone absorbs UV', text: 'O₃ in the stratosphere protects life by absorbing UV-B and UV-C.', duration: D.med },
      { label: 'CFCs rise', text: 'CFCs released at the surface drift slowly upward into the stratosphere.', duration: D.med },
      { label: 'Cl radical formed', text: 'UV breaks the CFC, releasing a Cl atom.', duration: D.med },
      { label: 'Chain destruction', text: 'A single Cl· destroys thousands of O₃ molecules in a catalytic cycle.', duration: D.long },
    ],
  },

  // ── Ch 11. Hydrocarbons ──────────────────────────────────────────────────
  'Introduction to Organic Chemistry and Hydrocarbons': {
    type: 'hydrocarbon_chain',
    key_points: [
      'Organic chemistry is the chemistry of carbon-containing compounds.',
      'Hydrocarbons contain only carbon and hydrogen.',
      'Carbon\'s four valencies let it form long chains, rings and branches.',
      'Methane, propane and petrol are familiar hydrocarbons.',
      'They are the basis of most fuels and many plastics.',
    ],
    real_life_example: 'The natural gas in your kitchen stove is mostly methane (CH₄) — the simplest hydrocarbon.',
    interactive: { params: [{ id: 'carbons', label: '# carbons', min: 1, max: 4, default: 1, step: 1 }] },
    steps: [
      { label: 'Carbon\'s 4 bonds', text: 'Carbon can form four bonds, leading to enormous variety.', duration: D.med },
      { label: 'Just C and H', text: 'Hydrocarbons contain only carbon and hydrogen atoms.', duration: D.med },
      { label: 'Chains and branches', text: 'Methane (1 C), ethane (2 C), propane (3 C), butane (4 C).', duration: D.long },
    ],
  },

  'Classification of Hydrocarbons': {
    type: 'alkane_alkene_alkyne',
    formula: {
      expression: 'CₙH₂ₙ₊₂  /  CₙH₂ₙ  /  CₙH₂ₙ₋₂',
      symbols: [
        { sym: 'Alkanes (CₙH₂ₙ₊₂)', meaning: 'Saturated — only single bonds.' },
        { sym: 'Alkenes (CₙH₂ₙ)', meaning: 'One C=C double bond.' },
        { sym: 'Alkynes (CₙH₂ₙ₋₂)', meaning: 'One C≡C triple bond.' },
      ],
    },
    key_points: [
      'Saturated hydrocarbons (alkanes) have only single C–C bonds.',
      'Unsaturated hydrocarbons have at least one double or triple bond.',
      'Aliphatic compounds are open chains; aromatic compounds contain rings like benzene.',
      'Unsaturated hydrocarbons are generally more reactive.',
      'The general formulas help predict the family at a glance.',
    ],
    real_life_example: 'LPG cylinders contain butane (alkane); ethene is used industrially to ripen fruit; acetylene fuels welding torches.',
    interactive: { params: [{ id: 'bond_order', label: 'Bond order', min: 1, max: 3, default: 1, step: 1 }] },
    steps: [
      { label: 'Saturated alkanes', text: 'Only single bonds; general formula CₙH₂ₙ₊₂.', duration: D.med },
      { label: 'Alkenes (C=C)', text: 'One double bond; general formula CₙH₂ₙ.', duration: D.med },
      { label: 'Alkynes (C≡C)', text: 'One triple bond; general formula CₙH₂ₙ₋₂.', duration: D.med },
      { label: 'Aromatic ring', text: 'Benzene-based compounds form a distinct aromatic class.', duration: D.long },
    ],
  },

  'Alkanes: Saturated Hydrocarbons': {
    type: 'hydrocarbon_chain',
    equation: 'CH₄ + 2O₂ → CO₂ + 2H₂O',
    formula: {
      expression: 'CₙH₂ₙ₊₂',
      symbols: [
        { sym: 'Methane (CH₄)', meaning: 'Simplest alkane; main component of natural gas.' },
        { sym: 'Ethane (C₂H₆)', meaning: 'Two-carbon alkane.' },
        { sym: 'Propane (C₃H₈)', meaning: 'Three-carbon alkane; LPG.' },
      ],
    },
    key_points: [
      'Alkanes contain only single C–C and C–H bonds.',
      'They are relatively unreactive — valency fully satisfied.',
      'Methane (CH₄) is the simplest and the main component of natural gas.',
      'Combustion is the main reaction: CH₄ + 2O₂ → CO₂ + 2H₂O + heat.',
      'They are excellent fuels because combustion releases large amounts of energy.',
    ],
    real_life_example: 'When you light a stove burner, methane reacts with oxygen to give CO₂, water vapour and heat.',
    interactive: { params: [{ id: 'carbons', label: '# carbons', min: 1, max: 4, default: 1, step: 1 }] },
    steps: [
      { label: 'Single bonds only', text: 'Every C–C and C–H bond is single — fully saturated.', duration: D.med },
      { label: 'Methane to butane', text: 'CH₄, C₂H₆, C₃H₈, C₄H₁₀ form the start of the homologous series.', duration: D.med },
      { label: 'Stable but flammable', text: 'Unreactive otherwise — but combustion is highly exothermic.', duration: D.long },
    ],
  },

  'Alkenes and Alkynes: Unsaturated Hydrocarbons': {
    type: 'alkane_alkene_alkyne',
    key_points: [
      'Alkenes have at least one C=C double bond (general formula CₙH₂ₙ).',
      'Alkynes have at least one C≡C triple bond (general formula CₙH₂ₙ₋₂).',
      'Both are more reactive than alkanes due to the multiple bond.',
      'Addition reactions are characteristic — H₂, Br₂, HCl add across the bond.',
      'Ethene is used to make polyethylene plastic; acetylene fuels oxy-acetylene torches.',
    ],
    real_life_example: 'Ethene (C₂H₄) is the building block of polyethylene — the most common plastic on the planet.',
    interactive: { params: [{ id: 'bond_order', label: 'Bond order', min: 2, max: 3, default: 2, step: 1 }] },
    steps: [
      { label: 'Ethane (single)', text: 'Reference: ethane has a single C–C bond.', duration: D.med },
      { label: 'Ethene (double)', text: 'A C=C double bond makes ethene unsaturated and reactive.', duration: D.med },
      { label: 'Ethyne (triple)', text: 'A C≡C triple bond makes ethyne even more reactive.', duration: D.long },
    ],
  },

  'Sources of Hydrocarbons: Coal and Natural Gas': {
    type: 'fossil_fuels',
    key_points: [
      'Hydrocarbons are extracted from coal, petroleum and natural gas.',
      'Coal formed over millions of years from compressed plant matter.',
      'Natural gas is mostly methane found in underground reservoirs.',
      'Petroleum is a liquid mixture refined by fractional distillation.',
      'All three are non-renewable — using them releases stored carbon as CO₂.',
    ],
    real_life_example: 'The petrol that powers cars comes from petroleum that took millions of years to form — and gets burned in seconds.',
    steps: [
      { label: 'Coal', text: 'Forms from ancient plant material compressed over millions of years.', duration: D.med },
      { label: 'Petroleum', text: 'Liquid hydrocarbons trapped underground; separated by distillation.', duration: D.med },
      { label: 'Natural gas', text: 'Mostly methane (CH₄), often found above oil reservoirs.', duration: D.med },
      { label: 'Non-renewable', text: 'Burning releases stored CO₂ — driving climate change.', duration: D.long },
    ],
  },

  'Industrial Importance and Catalysis': {
    type: 'energy_diagram',
    key_points: [
      'Hydrocarbons feed industries: fuels, plastics, fibres, solvents.',
      'Cracking uses heat and catalysts to break long chains into shorter ones.',
      'Catalysts (e.g. Ni, Pt) lower activation energy and increase throughput.',
      'Hydrogenation turns vegetable oil into ghee using a Ni catalyst.',
      'Without catalysts, many industrial reactions would be too slow to be useful.',
    ],
    real_life_example: 'The plastic shopping bag in your kitchen was made by cracking petroleum hydrocarbons into ethene, then polymerising.',
    interactive: { params: [{ id: 'catalyst', label: 'Catalyst', min: 0, max: 1, default: 0, step: 1 }] },
    steps: [
      { label: 'Uncatalysed', text: 'Without a catalyst, industrial reactions face a high activation hump.', duration: D.med },
      { label: 'Add catalyst', text: 'Ni or Pt offers an alternative pathway with a lower barrier.', duration: D.med },
      { label: 'Faster, cheaper', text: 'More product per second at lower temperatures — economic gain.', duration: D.long },
    ],
  },

  // ── Ch 12. Empirical Data ────────────────────────────────────────────────
  'The Scientific Method': {
    type: 'scientific_method_flow',
    key_points: [
      'Observation — notice something interesting in nature.',
      'Hypothesis — a testable proposed explanation.',
      'Experiment — design a test that could falsify the hypothesis.',
      'Analysis — interpret the data with statistics.',
      'Conclusion — accept, refine or reject the hypothesis.',
    ],
    real_life_example: "A baker noticing the bread didn't rise might hypothesise 'old yeast'. Testing with fresh yeast confirms or refutes the idea.",
    steps: [
      { label: 'Observe', text: 'Notice a pattern, anomaly or open question.', duration: D.med },
      { label: 'Hypothesise', text: 'State a testable, specific explanation.', duration: D.med },
      { label: 'Experiment', text: 'Design and run a controlled test.', duration: D.med },
      { label: 'Analyse & conclude', text: 'Interpret data; refine, reject or extend the hypothesis.', duration: D.long },
    ],
  },

  'Qualitative and Quantitative Observations': {
    // No animation — but still seed key_points and real_life_example.
    type: null,
    key_points: [
      'Qualitative observations describe a quality (colour, smell, texture).',
      'Quantitative observations record a number with a unit (mass in g, volume in mL).',
      'Quantitative data supports statistical analysis.',
      'Many investigations need both kinds of observation.',
      'Always include units when recording quantitative data.',
    ],
    real_life_example: '"The solution is blue" is qualitative; "the solution\'s pH is 8.4" is quantitative.',
  },

  'Experimental Variables': {
    type: 'data_plotting',
    formula: {
      expression: 'IV → DV (controls held constant)',
      symbols: [
        { sym: 'Independent var', meaning: 'What you change deliberately (x-axis).' },
        { sym: 'Dependent var', meaning: 'What you measure (y-axis).' },
        { sym: 'Controlled vars', meaning: 'Everything else, held constant.' },
      ],
    },
    key_points: [
      'Independent variable is what you change deliberately.',
      'Dependent variable is what you measure as a result.',
      'Controlled variables are held constant to isolate cause.',
      'Plot IV on the x-axis and DV on the y-axis.',
      'A clean experiment changes one IV at a time.',
    ],
    real_life_example: 'Testing if temperature affects sugar dissolving: T is IV, time-to-dissolve is DV, stirring speed and water volume are controls.',
    steps: [
      { label: 'Identify variables', text: 'List the IV, DV and controlled variables before starting.', duration: D.med },
      { label: 'Plot points', text: 'Each measurement gives a (IV, DV) pair on the graph.', duration: D.med },
      { label: 'Look for trend', text: 'A clear pattern suggests the IV affects the DV.', duration: D.long },
    ],
  },

  'Organizing Data into Tables': {
    type: null,
    key_points: [
      'Tables present data clearly with header rows naming each column.',
      'Each row is one measurement or trial.',
      'Units belong in the header, not in every cell.',
      'Columns should align so values are easy to compare.',
      'Well-organised data makes plotting and analysis straightforward.',
    ],
    real_life_example: 'Recording each titration trial in a row — volume, concentration, pH — makes it easy to spot outliers.',
  },

  'Graphing Scientific Data': {
    type: 'data_plotting',
    key_points: [
      'A graph shows the relationship between two variables visually.',
      'Always label axes and include units.',
      'Plot every data point — do not pre-average.',
      'Draw a best-fit line that captures the trend, not every point.',
      'Outliers should be examined before being included or excluded.',
    ],
    real_life_example: 'Plotting time vs distance in a sprint reveals whether you are accelerating, holding pace, or slowing.',
    steps: [
      { label: 'Plot points', text: 'Every measurement appears as a (x, y) point.', duration: D.med },
      { label: 'Best-fit line', text: 'Draw a smooth line that captures the overall trend.', duration: D.med },
      { label: 'Read the relationship', text: 'Slope and shape reveal how the variables connect.', duration: D.long },
    ],
  },

  'Analyzing Trends and Drawing Conclusions': {
    type: 'data_plotting',
    key_points: [
      'A trend is a consistent pattern in the data — linear, exponential, etc.',
      'Best-fit lines summarise the trend graphically.',
      'Slope tells you how the DV changes per unit of IV.',
      'Outliers either reveal a real effect or signal a measurement error.',
      'Conclusions must be supported by data — not by hopes.',
    ],
    real_life_example: 'In a solubility experiment, an upward trend in dissolved mass vs temperature confirms that heat helps dissolve sugar.',
    steps: [
      { label: 'Inspect points', text: 'Look at the spread before fitting a line.', duration: D.med },
      { label: 'Fit a line', text: 'A best-fit line reveals the underlying trend.', duration: D.med },
      { label: 'Interpret slope', text: 'Steepness shows how strongly the variables are linked.', duration: D.med },
      { label: 'Conclude', text: 'State only what the data supports — no more.', duration: D.long },
    ],
  },

  // ── Ch 13. Laboratory ────────────────────────────────────────────────────
  'Introduction to the Chemistry Laboratory': {
    type: 'apparatus_setup',
    key_points: [
      'Safety first: goggles, lab coat and closed shoes are mandatory.',
      'Never taste or smell directly — waft gently if instructed.',
      'Know where the eyewash, fire blanket and emergency exits are.',
      'Common apparatus includes beakers, flasks, test tubes and Bunsen burners.',
      'Clean up spills immediately and dispose of chemicals properly.',
    ],
    real_life_example: 'The same safety habits used in a school lab — goggles, fume hoods, glove use — are standard in pharmaceutical research too.',
    steps: [
      { label: 'Safety gear', text: 'Goggles and coat go on before any chemical is opened.', duration: D.med },
      { label: 'Basic apparatus', text: 'Beakers, flasks, test tubes, tripods and Bunsen burners.', duration: D.med },
      { label: 'Procedure habits', text: 'Read instructions, work neatly, clean up after.', duration: D.long },
    ],
  },

  'Common Laboratory Apparatus': {
    type: 'apparatus_setup',
    key_points: [
      'Tripod and gauze hold a beaker steady above a burner.',
      'Bunsen burner provides controllable flames (luminous or non-luminous).',
      'Burette and pipette measure precise volumes of liquid.',
      'Beakers and conical flasks hold and mix solutions.',
      'Tongs and crucibles handle hot or solid samples safely.',
    ],
    real_life_example: 'The titration setup you assemble in school is essentially the same equipment used in commercial water-quality testing.',
    steps: [
      { label: 'Stand & clamp', text: 'A retort stand holds glassware steady at the right height.', duration: D.med },
      { label: 'Burner & tripod', text: 'Bunsen burner with tripod supports heating a beaker.', duration: D.med },
      { label: 'Volumetric kit', text: 'Burette + pipette measure precise volumes for accurate work.', duration: D.long },
    ],
  },

  'The Process of Filtration': {
    type: 'filtration',
    key_points: [
      'Filtration separates an insoluble solid from a liquid.',
      'Fold filter paper into a cone and place it in a funnel.',
      'Pour the mixture slowly down a glass rod.',
      'The liquid that passes through is the filtrate.',
      'The solid trapped on the paper is the residue.',
    ],
    real_life_example: 'A coffee filter does exactly the same job — letting the brew through while keeping the grounds back.',
    steps: [
      { label: 'Fold filter paper', text: 'Fold into a cone and place inside the funnel.', duration: D.med },
      { label: 'Pour mixture', text: 'Slowly pour through to avoid splashing or overflow.', duration: D.med },
      { label: 'Filtrate & residue', text: 'Liquid passes through (filtrate); solid stays on paper (residue).', duration: D.long },
    ],
  },

  'Technique of Crystallization': {
    type: 'crystallization',
    key_points: [
      'Crystallisation purifies a substance by exploiting its solubility curve.',
      'Step 1: dissolve solute in the minimum amount of hot solvent.',
      'Step 2: filter the hot solution to remove insoluble impurities.',
      'Step 3: cool the filtrate slowly — pure crystals form as solubility drops.',
      'Step 4: filter out the crystals and pat them dry.',
    ],
    real_life_example: 'Table sugar and copper sulphate are both purified industrially by repeated crystallisation.',
    steps: [
      { label: 'Hot saturated solution', text: 'Dissolve solute in hot water until saturated.', duration: D.med },
      { label: 'Cool slowly', text: 'As temperature falls, solubility drops below the dissolved amount.', duration: D.med },
      { label: 'Crystals form', text: 'Pure crystals nucleate and grow out of the solution.', duration: D.long },
    ],
  },

  'Testing Acids and Bases': {
    type: 'indicator_change',
    key_points: [
      'Blue litmus turns red in acid; red litmus turns blue in base.',
      'Phenolphthalein is colourless in acid, pink in base.',
      'Methyl orange is red in strong acid, yellow in weak acid or base.',
      'Universal indicator gives a full pH-colour map.',
      'Always use a fresh dropper and a small sample to avoid contamination.',
    ],
    real_life_example: 'Soil-testing kits use indicator pellets to tell gardeners whether their soil is acidic, neutral or alkaline.',
    interactive: { params: [{ id: 'ph', label: 'pH', min: 0, max: 14, default: 7, step: 0.5 }] },
    steps: [
      { label: 'Dip litmus', text: 'Blue ↔ red tells you broadly acid vs base.', duration: D.med },
      { label: 'Drop phenolphthalein', text: 'Pink reveals a base; colourless means acid or neutral.', duration: D.med },
      { label: 'Drop methyl orange', text: 'Confirms acidity range below pH 4.4.', duration: D.long },
    ],
  },

  'Observation and Data Recording': {
    type: null,
    key_points: [
      'Record date, time and ambient conditions before starting.',
      'Note every observation as it happens — colour, smell, temperature change.',
      'Use units, significant figures and clear column headings.',
      'Lab books are bound and pages signed to avoid back-editing.',
      'Photograph or sketch unusual results for later analysis.',
    ],
    real_life_example: 'A pharmaceutical chemist must keep a signed and dated lab notebook so that years later the same conditions can be reproduced.',
  },
};

// ---------------------------------------------------------------------------
// Build SQL
// ---------------------------------------------------------------------------

const out = [];
out.push(`-- ============================================================================`);
out.push(`-- PTB Visual Learning Platform — Class 9 Chemistry animation_json seed`);
out.push(`-- ----------------------------------------------------------------------------`);
out.push(`-- Updates all 82 Class 9 Chemistry topics with a populated animation_json.`);
out.push(`-- Backwards compatible with the 3 existing chemistry types (combustion_reaction,`);
out.push(`-- acid_base, displacement) — those types stay supported by ChemistryTemplate.jsx.`);
out.push(`--`);
out.push(`-- Idempotent: each UPDATE is keyed by topic UUID, so re-running yields identical`);
out.push(`-- state. Safe to re-run.`);
out.push(`--`);
out.push(`-- Prerequisites:`);
out.push(`--   01_schema.sql              — schema applied`);
out.push(`--   02_seed_class9_subjects.sql — Class 9 Chemistry subject + chapters + topics`);
out.push(`-- ============================================================================`);
out.push('');
out.push('DO $BODY$');
out.push('DECLARE');
out.push('  v_subject_id UUID;');
out.push('  v_updated INT;');
out.push('BEGIN');
out.push('  SELECT id INTO v_subject_id FROM public.subjects');
out.push("  WHERE name = 'Chemistry' AND class_level = 9 LIMIT 1;");
out.push('  IF v_subject_id IS NULL THEN');
out.push("    RAISE EXCEPTION 'Class 9 Chemistry subject not found — run 02_seed_class9_subjects.sql first.';");
out.push('  END IF;');
out.push('');

let stats = { withAnim: 0, withoutAnim: 0, total: 0 };
const missing = [];

for (const t of topics) {
  stats.total++;
  const p = P[t.title];
  if (!p) {
    missing.push(t.title);
    continue;
  }
  if (p.type === null) {
    // Skip-animation topics: store only meta fields so the topic-view renders
    // key_points + real_life_example without an animation player.
    stats.withoutAnim++;
    const payload = {};
    if (Array.isArray(p.key_points) && p.key_points.length) payload.key_points = p.key_points;
    if (p.real_life_example) payload.real_life_example = p.real_life_example;
    if (p.formula) payload.formula = p.formula;
    out.push(`  -- ${t.title}`);
    out.push(`  UPDATE public.topics`);
    out.push(`  SET animation_json = $json$${JSON.stringify(payload)}$json$::jsonb,`);
    out.push(`      animation_type = 'chemistry'`);
    out.push(`  WHERE id = '${t.id}';`);
    out.push('');
    continue;
  }
  stats.withAnim++;
  const payload = { type: p.type, steps: p.steps };
  if (p.equation) payload.equation = p.equation;
  if (p.formula) payload.formula = p.formula;
  if (p.key_points) payload.key_points = p.key_points;
  if (p.real_life_example) payload.real_life_example = p.real_life_example;
  if (p.interactive) payload.interactive = p.interactive;
  if (p.extra) Object.assign(payload, p.extra);
  out.push(`  -- ${t.title}`);
  out.push(`  UPDATE public.topics`);
  out.push(`  SET animation_json = $json$${JSON.stringify(payload)}$json$::jsonb,`);
  out.push(`      animation_type = 'chemistry'`);
  out.push(`  WHERE id = '${t.id}';`);
  out.push('');
}

out.push(`  SELECT count(*) INTO v_updated FROM public.topics t`);
out.push(`  JOIN public.chapters c ON c.id = t.chapter_id`);
out.push(`  WHERE c.subject_id = v_subject_id AND t.animation_json IS NOT NULL;`);
out.push(`  RAISE NOTICE 'Updated % chem topics with animation_json', v_updated;`);
out.push(`END $BODY$;`);
out.push('');

fs.writeFileSync('./db/04_chem_animations.sql', out.join('\n'));

console.log('Wrote db/04_chem_animations.sql');
console.log('Topics processed:', stats.total);
console.log('  with animation:', stats.withAnim);
console.log('  no animation (key_points only):', stats.withoutAnim);
console.log('  missing from PAYLOADS map:', missing.length);
if (missing.length) {
  console.log('MISSING:', missing);
  process.exit(1);
}
