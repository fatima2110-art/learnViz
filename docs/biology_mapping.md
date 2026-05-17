# Class 9 Biology — Animation-Type Mapping (Chapters 1–3)

_Generated: 2026-05-16 · Scope: Chapters 1–3 only · Step 2 of the biology animation pipeline_

---

## 1. Summary Table

| Metric | Value |
|--------|-------|
| Session scope | Chapters 1–3 only (Chapters 4–11 are out of scope) |
| Topics in scope — expected (brief) | 23 (Ch 1: 7, Ch 2: 8, Ch 3: 8) |
| Topics in scope — actual DB | **24** (Ch 1: **8**, Ch 2: 8, Ch 3: 8) |
| ⚠ Count discrepancy | Ch 1 has **1 extra topic** ("What is Biology?") not anticipated in the brief |
| Total animation types defined | 23 |
| Confidence — HIGH | 17 |
| Confidence — MEDIUM | 5 |
| Confidence — LOW | 2 |
| Confidence — NO_FIT | 0 |
| Types with 2 topics mapped | 1 (`biology_branches` covers both "What is Biology?" and "Branches of Biology") |
| Types that are orphans (zero topics) | **0** — all 23 types assigned |
| Topics flagged MAY NEED NULL ANIMATION | 2 (Theory and Law · Vacuoles/Centrioles/Cilia/Flagella) |

---

## 2. Main Mapping Table

### Chapter 1 — The Science of Biology (8 DB topics · 7 types defined)

| Ch | Topic Title | Topic UUID | Mapped Type | Confidence | Reasoning |
|----|-------------|------------|-------------|------------|-----------|
| 1 | What is Biology? | `fea3f922-eda9-4e2a-acc0-8e40f0432bcb` | `biology_branches` | MEDIUM | Explanation opens: _"Biology is the science of life… It explores the structures, functions, and interactions of living organisms."_ The mind-map center node ("Biology") with its definition label can serve as the entry step before branches expand — but this topic does not itself list branches, so it shares the type with the next topic at reduced confidence. |
| 1 | Branches of Biology | `8f7ef4a1-2051-4d95-86a4-c50e56cf8870` | `biology_branches` | HIGH | Explanation is a structured table of branches: _"Morphology — Form and structure of organisms · Anatomy — Internal physical structure · Histology · Physiology · Cell Biology · Genetics · Evolutionary Biology · Ecology · Taxonomy · Embryology…"_ — exactly the sub-branch nodes the mind-map type animates outward. |
| 1 | Biology and Other Sciences | `7a04d981-5716-4921-8ee8-ee0bbb91b0bd` | `relation_other_sciences` | HIGH | Explanation states: _"Biology is linked with other natural sciences — Chemistry, Physics, Mathematics, and Earth Sciences… connections help us understand life processes."_ Overlap zones in the Venn diagram (Biophysics, Biochemistry, Biochemical Physics) are explicitly named in the explanation content. |
| 1 | Careers in Biology | `21278a3e-c720-4a6a-a730-4ea79dc75a1d` | `careers_biology` | HIGH | Explanation is a career-grid table: _"Career · Description · Degree Required"_ covering Medicine, Agriculture/Agronomy, Forestry, Environmental Science, Biotechnology, and Teaching — maps directly to the 2×2 card grid (stethoscope, wheat, pine, DNA helix icons). |
| 1 | The Holy Quran and Biology | `f2611193-18af-4381-afc9-93cf3b224b90` | `quranic_instructions` | HIGH | Explanation presents Quranic verses with biology connections: _"Verse 1 — Origin of Life from Water · Surah Al-Anbiya, Verse 30"_ alongside animal/plant creation verses. The two-panel layout (Arabic verse typewriter reveal + water droplet morphing to cell) directly reflects this multi-verse structure. |
| 1 | Scientific Method | `c1356dd7-4abc-4f5a-9eb0-d37c9b10c2c4` | `biological_method_steps` | HIGH | Explanation defines the biological method explicitly: _"Scientists follow specific steps… Observation → Hypothesis → Deduction → Experiment → Results."_ The rejection-loop arrow (Results back to Hypothesis) is explicitly supported: the explanation notes that a hypothesis may be revised if results don't match. |
| 1 | Theory and Law (Principle) | `11e47c12-2f87-4aef-8ab4-6cf0f42a75a0` | `science_collaboration` | LOW | Explanation covers the hypothesis→theory→law progression: _"When experiments prove a hypothesis correct… the original hypothesis becomes a theory… A well-tested theory… becomes a law."_ This topic has no clean match among the 23 types. `science_collaboration` (jigsaw puzzle of Biology + CS + Genetics converging on the Human Genome Project) is structurally mismatched. Assigned as best-available only. **Flag: MAY NEED NULL ANIMATION.** |
| 1 | Biological Method: Malaria Case Study | `677e2ce5-1796-4486-95d8-99ce269cadc3` | `malaria_experiment` | HIGH | Explanation is the canonical Laveran/Ross malaria case: _"Problem 1 → mosquito bite… Plasmodium ring-shaped cells… Experimental group: mosquito flies in, bites sparrow, Plasmodium multiplies in stomach… Control group: no mosquito, sparrow stays healthy."_ The split-screen control vs experimental brief is a direct narrative match. |

---

### Chapter 2 — Biodiversity (8 DB topics · 8 types defined)

| Ch | Topic Title | Topic UUID | Mapped Type | Confidence | Reasoning |
|----|-------------|------------|-------------|------------|-----------|
| 2 | What is Biodiversity? | `2908a967-fc9c-4132-b9df-8a1c4f93b7a3` | `biodiversity_importance` | HIGH | Explanation states: _"Biodiversity means the variety of organisms in a particular area… The number of different kinds of organisms [and] the variation within each kind."_ It then discusses how loss of species destabilizes ecosystems — the balance-scale metaphor in the type brief directly reflects this cause-and-effect chain. |
| 2 | Classification: Definition, Aims and Advantages | `71c9612a-a3cf-4190-b239-3e0a8b96d314` | `aims_classification` | HIGH | Explanation defines classification as: _"the process in which organisms are divided into groups and subgroups on the basis of similarities and differences."_ Aims listed include identification, study of evolutionary relationships, and ecological understanding — the chaotic-scatter-to-sorted-boxes animation encodes exactly this grouping rationale. |
| 2 | Taxonomic Ranks | `906a13eb-8a9d-4521-9621-a5e726d8e987` | `taxonomic_hierarchy` | HIGH | Explanation explicitly lists all 8 Linnaean ranks in order: _"Species → Genus → Family → Order → Class → Phylum → Kingdom → Domain"_ (inverted pyramid, widest at top), attributing the system to Linnaeus (1735). The bottom tier "Homo sapiens" in italics with binomial annotation is confirmed by the explanation's binomial nomenclature discussion at the end. |
| 2 | History of Classification Systems | `484a5f98-12c0-4e00-be44-4360e1791bd8` | `history_classification` | HIGH | Explanation is a timeline table: _"Aristotle (384–322 BC) — 2 groups: plants and animals → Linnaeus (1758) — Binomial system, 7 ranks → Whittaker (1969) — 5 Kingdom system → Woese (1990) — 3 Domain system."_ The four milestone markers in the horizontal timeline type match these four rows exactly. |
| 2 | Three Domains of Life | `beb43acc-221f-402f-8b85-3e1b683ed2bc` | `domains_of_life` | HIGH | Explanation covers all three domains with key discriminating features: _"Domain Archaea — prokaryotes, NO peptidoglycan wall · Domain Bacteria — peptidoglycan cell wall · Domain Eukarya — nucleus, membrane-bound organelles."_ The three-panel side-by-side layout with highlighted structural differences maps directly to these three sections. |
| 2 | Kingdom Protista and Kingdom Fungi | `019cb275-af2b-4c08-af3d-5acea7a08e6f` | `five_kingdoms` | MEDIUM | Explanation covers Protista (unicellular eukaryotes, plant-like / animal-like / fungus-like types) and Fungi (absorptive heterotrophs, chitin walls, saprophytes). These are 2 of the 5 kingdom zones in the pentagon layout. The animation lights up all 5 zones but can highlight Protista and Fungi specifically on their steps; the other 3 kingdoms are addressed in the next topic. Minor scope mismatch (type shows all 5; topic covers only 2). |
| 2 | Kingdom Plantae, Kingdom Animalia and Viruses | `7368c640-82b5-4d4d-bc9d-3c837e5a7968` | `viruses_prions` | MEDIUM | Explanation covers Kingdom Plantae, Kingdom Animalia, and then introduces Viruses: _"Viruses are acellular… capsid protein coat… DNA or RNA inside… obligate intracellular parasites."_ Prions are mentioned briefly as misfolded proteins. The virus-prion type's two-stage zoom (Bacteriophage structure → tail-fiber attachment → DNA injection) is the most appropriate visual for the viral biology section, even though kingdoms are the primary content. No better type exists for this combined topic. |
| 2 | Binomial Nomenclature | `442930fd-0282-436e-a212-36905f7023e0` | `binomial_nomenclature` | HIGH | Explanation states: _"Carl Linnaeus was the founder… binomial nomenclature (bi = two, nomial = name)… Rules: First word = Genus (capital), second word = species (lowercase), both italicised or underlined."_ The text-transformation animation (plain → capitalised → italicised → underlined with 'Carolus Linnaeus, 1758' label) mirrors these three formatting rules step by step. |

---

### Chapter 3 — The Cell (8 DB topics · 8 types defined)

| Ch | Topic Title | Topic UUID | Mapped Type | Confidence | Reasoning |
|----|-------------|------------|-------------|------------|-----------|
| 3 | Introduction to the Cell | `1607d468-2228-46a7-86d9-ac39b657c184` | `cell_theory_history` | HIGH | Explanation states: _"The cell is the basic unit of life… Most cells are microscopic — cannot be seen with the naked eye… Every living organism is made of cells."_ These three statements mirror the three postulates of cell theory (Schleiden/Schwann/Virchow) that appear in step 3 of the animation. The microscope viewport framing is appropriate for an introductory topic that roots cells in their discovery context. |
| 3 | Cell Wall and Cell Membrane | `1ac486ec-fe7a-4ddf-9b30-36cbb810bd83` | `cell_wall_layers` | MEDIUM | Explanation begins with cell wall: _"A rigid, non-living wall around the cell membrane — found in bacteria, fungi, plants, and some protists."_ It then covers composition by organism type (cellulose in plants, chitin in fungi, peptidoglycan in bacteria). The three-layer cross-section animation (Middle Lamella → Primary → Secondary Cell Wall) matches the plant cell wall composition discussed. The cell membrane (fluid mosaic model) is also in this explanation, making it an alternate candidate for `fluid_mosaic_model`; cell wall leads the topic title so `cell_wall_layers` is assigned. |
| 3 | Cytoplasm, Nucleus and Cytoskeleton | `31a2164a-109c-4501-8ae2-501a04e7fae3` | `nucleus_structure` | MEDIUM | Explanation covers cytoplasm (_"jelly-like substance… medium for organelles"_), then nucleus (_"nuclear envelope… nucleolus… chromatin… chromosomes"_), then cytoskeleton (microtubules, microfilaments). The nucleus-zoom animation (double membrane → nuclear pores → nucleolus → chromatin condensing to chromosomes) covers the nucleus section of this three-part topic. Cytoplasm and cytoskeleton are discussed in explanation text but the nucleus is the visually richest and most animation-ready component. |
| 3 | Ribosomes, Endoplasmic Reticulum and Golgi Apparatus | `fd9ad1e9-01bc-4e9c-b9d8-edbaa534c2b3` | `cytoplasm_organelles` | HIGH | Explanation covers: _"Ribosomes — sites of protein synthesis, found on rough ER… vesicle buds off Rough ER… Golgi apparatus — stacks of curved membranes, modifies and packages proteins… vesicles exit as secretory or lysosomal."_ The panning-tour animation (ribosomes on ER → vesicle pinching off → Golgi transit → modified vesicle exit) is a frame-by-frame match to the explanation's organelle sequence. |
| 3 | Lysosomes, Mitochondria and Plastids | `cc2e3153-ac78-4990-8437-643f24d79b6d` | `mitochondria_chloroplasts` | HIGH | Explanation covers: _"Mitochondria — double membrane, cristae, matrix, ATP synthesis (cellular respiration)… Plastids — chloroplasts with grana (thylakoid stacks), site of photosynthesis."_ The side-by-side organelle detail (left: mitochondrion with cristae + ATP glow; right: chloroplast with thylakoid discs + sunlight rays) directly encodes the two energy-organelle sections. Lysosomes (explained as budding from Golgi) are already covered in the preceding topic's animation. |
| 3 | Vacuoles, Centrioles, Cilia and Flagella | `d63b860c-8745-4b8a-bc2d-7252a14c4b1a` | `fluid_mosaic_model` | LOW | Explanation covers vacuoles (_"single membrane-bound sacs… animal cells have small temporary vacuoles; plant cells have one large central vacuole"_), centrioles (_"two barrel-shaped structures… involved in cell division"_), cilia, and flagella. None of these organelles match the `fluid_mosaic_model` brief (phospholipid bilayer, integral proteins, lateral movement, glucose transport). Assigned as best-available because all other Ch 3 types are claimed; vacuoles are at least membrane-bound structures. **Flag: MAY NEED NULL ANIMATION — severe type mismatch; consider shipping this topic without animation_json until a dedicated `vacuoles_cilia_centrioles` type is defined in a future session.** |
| 3 | Plant Cell vs Animal Cell | `4c5c405b-ebd7-46e6-927a-ffc4ab745130` | `plant_vs_animal_cell` | HIGH | Explanation is a comparison table: _"Cell wall — Present (cellulose) in plant · Absent in animal · Cell membrane — Present both · Nucleus — Present both · Chloroplasts — Present plant · Absent animal · Centrioles — Absent plant · Present animal · Vacuoles — Large central in plant · Small temporary in animal."_ Every row in this table corresponds to a morph step in the animation (wall draws in/dissolves; vacuole inflates/shrinks; centrioles appear/disappear; chloroplasts scatter in/out). |
| 3 | Specialized Cells, Division of Labour and Stem Cells | `948c2747-45a4-4c53-9e67-4dff8fe619e1` | `stem_cells_differentiation` | HIGH | Explanation states: _"Stem cells — undifferentiated cells capable of self-renewal and specialization… Nerve cells (neurons) — elongated, with long axons… Red blood cells (erythrocytes) — biconcave disc… Muscle cells — elongated, striated."_ The three-branch morph animation (single stem cell → neuron with axon/dendrites · RBC biconcave shape · striated muscle cell) is a direct visual encoding of these three differentiation pathways named in the explanation. |

---

## 3. Coverage Report

All 23 types are assigned to at least one topic. No orphan types.

### Chapter 1 types

| Type | Status | Assigned Topic(s) |
|------|--------|-------------------|
| `biology_branches` | MAPPED ✓ | "What is Biology?" (MEDIUM) + "Branches of Biology" (HIGH) — shared type |
| `relation_other_sciences` | MAPPED ✓ | "Biology and Other Sciences" (HIGH) |
| `careers_biology` | MAPPED ✓ | "Careers in Biology" (HIGH) |
| `quranic_instructions` | MAPPED ✓ | "The Holy Quran and Biology" (HIGH) |
| `science_collaboration` | MAPPED ✓ | "Theory and Law (Principle)" (LOW) — ⚠ weak fit; consider null animation |
| `biological_method_steps` | MAPPED ✓ | "Scientific Method" (HIGH) |
| `malaria_experiment` | MAPPED ✓ | "Biological Method: Malaria Case Study" (HIGH) |

### Chapter 2 types

| Type | Status | Assigned Topic(s) |
|------|--------|-------------------|
| `biodiversity_importance` | MAPPED ✓ | "What is Biodiversity?" (HIGH) |
| `aims_classification` | MAPPED ✓ | "Classification: Definition, Aims and Advantages" (HIGH) |
| `taxonomic_hierarchy` | MAPPED ✓ | "Taxonomic Ranks" (HIGH) |
| `history_classification` | MAPPED ✓ | "History of Classification Systems" (HIGH) |
| `five_kingdoms` | MAPPED ✓ | "Kingdom Protista and Kingdom Fungi" (MEDIUM) |
| `domains_of_life` | MAPPED ✓ | "Three Domains of Life" (HIGH) |
| `viruses_prions` | MAPPED ✓ | "Kingdom Plantae, Kingdom Animalia and Viruses" (MEDIUM) |
| `binomial_nomenclature` | MAPPED ✓ | "Binomial Nomenclature" (HIGH) |

### Chapter 3 types

| Type | Status | Assigned Topic(s) |
|------|--------|-------------------|
| `cell_theory_history` | MAPPED ✓ | "Introduction to the Cell" (HIGH) |
| `cell_wall_layers` | MAPPED ✓ | "Cell Wall and Cell Membrane" (MEDIUM) |
| `fluid_mosaic_model` | MAPPED ✓ | "Vacuoles, Centrioles, Cilia and Flagella" (LOW) — ⚠ severe mismatch |
| `nucleus_structure` | MAPPED ✓ | "Cytoplasm, Nucleus and Cytoskeleton" (MEDIUM) |
| `cytoplasm_organelles` | MAPPED ✓ | "Ribosomes, ER and Golgi" (HIGH) |
| `mitochondria_chloroplasts` | MAPPED ✓ | "Lysosomes, Mitochondria and Plastids" (HIGH) |
| `plant_vs_animal_cell` | MAPPED ✓ | "Plant Cell vs Animal Cell" (HIGH) |
| `stem_cells_differentiation` | MAPPED ✓ | "Specialized Cells, Division of Labour and Stem Cells" (HIGH) |

### Ambiguous topics (could fit 2+ types)

| Topic | Primary Assignment | Alternate(s) | Note |
|-------|--------------------|--------------|------|
| "What is Biology?" | `biology_branches` (MEDIUM) | None — no other type is closer | Shares type with "Branches of Biology" |
| "Cell Wall and Cell Membrane" | `cell_wall_layers` (MEDIUM) | `fluid_mosaic_model` (membrane section equally representable) | Cell wall leads the title; fluid mosaic model is the dynamic membrane section |
| "Kingdom Protista and Kingdom Fungi" | `five_kingdoms` (MEDIUM) | `aims_classification` (organism sorting) | five_kingdoms shows all 5; this topic covers 2 |
| "Kingdom Plantae, Kingdom Animalia and Viruses" | `viruses_prions` (MEDIUM) | `five_kingdoms` (kingdoms section) | Virus/prion biology is the most unique visual hook |

---

## 4. Anomalies

### 4.1 Topic count mismatch

The session brief specified 23 topics (Ch 1: 7, Ch 2: 8, Ch 3: 8). The DB contains **24 topics** (Ch 1: **8**, Ch 2: 8, Ch 3: 8).

The extra Ch 1 topic is **"What is Biology?"** (`fea3f922-eda9-4e2a-acc0-8e40f0432bcb`, 928 chars). This topic was seeded legitimately (no duplicate, substantive explanation, min-length compliant) but was not reflected in the 7-type brief for Ch 1. Resolution: mapped at MEDIUM confidence to `biology_branches` as a shared intro step. If the template renderer will only render one topic per type, this topic should be deprioritised in favour of "Branches of Biology" (HIGH).

### 4.2 Topics where explanation contradicts the type brief

| Topic | Assigned Type | Contradiction |
|-------|---------------|---------------|
| Theory and Law (Principle) | `science_collaboration` | Type brief: jigsaw puzzle of Biology + CS + Genetics converging on Human Genome Project. Explanation: hypothesis→theory→law validation chain. These are completely different narratives. The type cannot represent this content without fabricating new visuals not in the explanation. |
| Vacuoles, Centrioles, Cilia and Flagella | `fluid_mosaic_model` | Type brief: phospholipid bilayer assembly + lateral protein drift + glucose transport. Explanation: membrane-bound sacs, barrel-shaped centrioles, hair-like cilia, whip-like flagella. No visual overlap with fluid mosaic model. |

### 4.3 Topics flagged MAY NEED NULL ANIMATION

| Topic | UUID | Reason |
|-------|------|--------|
| Theory and Law (Principle) | `11e47c12-2f87-4aef-8ab4-6cf0f42a75a0` | `science_collaboration` type cannot represent hypothesis→theory→law content without complete brief rewrite. Recommend shipping `animation_json = NULL` until a dedicated `theory_law` type is defined. |
| Vacuoles, Centrioles, Cilia and Flagella | `d63b860c-8745-4b8a-bc2d-7252a14c4b1a` | `fluid_mosaic_model` type is a severe mismatch. Recommend shipping `animation_json = NULL` until a dedicated `cell_appendages` or `vacuoles_centrioles` type is defined. |

### 4.4 Topics with explanation < 400 chars

None. All 24 topics have explanations ≥ 767 chars (audit confirmed min = 767, no thin topics).

### 4.5 Type sharing (two topics → one type)

`biology_branches` is shared by "What is Biology?" (MEDIUM) and "Branches of Biology" (HIGH). If the BiologyTemplate renderer uses animation type as the sole key and renders one animation per type, "What is Biology?" will re-use the same animation as "Branches of Biology". No other type collisions exist across the 24 topics.

---

_Step 2 complete. Pausing for approval before proceeding to Step 3 (BiologyTemplate.jsx implementation)._
