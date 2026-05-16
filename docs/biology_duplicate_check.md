# Class 9 Biology — Duplicate / Junk Check

_Generated: 2026-05-16T00:20:55.310Z_

## Verdict

- **Exact duplicate titles within a chapter:** 0
- **Near-duplicate titles (Levenshtein similarity > 80%, same chapter):** 0
- **Test-like / empty / very-short explanations:** 0
- **Per-chapter overflow vs prompt brief:** see §4 (only chapters where DB count > prompt count are flagged)

## 1. Exact duplicate titles

_None — every (chapter, title) pair is unique after normalization._

## 2. Near-duplicate titles (similarity > 80%, same chapter)

_None._

## 3. Test-like / empty / very-short explanations

_None — every topic has substantive explanation text and no test/placeholder strings._

## 4. Per-chapter delta vs prompt brief

| Ch | Title | Prompt | DB | Δ |
|----|-------|--------|----|----|
| 1 | The Science of Biology | 8 | 8 | 0 |
| 2 | Biodiversity | 8 | 8 | 0 |
| 3 | The Cell | 5 | 8 | **+3** |
| 4 | Cell Cycle | 4 | 7 | **+3** |
| 5 | Tissues, Organs, and Organ Systems | 4 | 5 | **+1** |
| 6 | Biomolecules | 6 | 9 | **+3** |
| 7 | Enzymes | 5 | 5 | 0 |
| 8 | Bioenergetics | 3 | 6 | **+3** |
| 9 | Plant Physiology | 8 | 7 | **-1** |
| 10 | Reproduction in Plants | 3 | 8 | **+5** |
| 11 | Biostatistics | 3 | 4 | **+1** |

## 5. Topics in over-count chapters (full list to triage)

_I can't tell which specific topics are 'extras' without your original 57-topic list. Below is every topic in each chapter where the DB count exceeds the brief — eyeball these and tell me which ones are duplicates of intent or experimental seeds. Topics are listed in `order_index` then `created_at` order._

### Ch 3 — The Cell _(prompt 5 · db 8 · overflow +3)_

| order | Topic | UUID | Length | Created |
|-------|-------|------|--------|---------|
| 1 | Introduction to the Cell | `1607d468-2228-46a7-86d9-ac39b657c184` | 938 | 2026-05-11 |
| 2 | Cell Wall and Cell Membrane | `1ac486ec-fe7a-4ddf-9b30-36cbb810bd83` | 1091 | 2026-05-11 |
| 3 | Cytoplasm, Nucleus and Cytoskeleton | `31a2164a-109c-4501-8ae2-501a04e7fae3` | 1551 | 2026-05-11 |
| 4 | Ribosomes, Endoplasmic Reticulum and Golgi Apparatus | `fd9ad1e9-01bc-4e9c-b9d8-edbaa534c2b3` | 1129 | 2026-05-11 |
| 5 | Lysosomes, Mitochondria and Plastids | `cc2e3153-ac78-4990-8437-643f24d79b6d` | 1624 | 2026-05-11 |
| 6 | Vacuoles, Centrioles, Cilia and Flagella | `d63b860c-8745-4b8a-bc2d-7252a14c4b1a` | 1505 | 2026-05-11 |
| 7 | Plant Cell vs Animal Cell | `4c5c405b-ebd7-46e6-927a-ffc4ab745130` | 1393 | 2026-05-11 |
| 8 | Specialized Cells, Division of Labour and Stem Cells | `948c2747-45a4-4c53-9e67-4dff8fe619e1` | 2637 | 2026-05-11 |

### Ch 4 — Cell Cycle _(prompt 4 · db 7 · overflow +3)_

| order | Topic | UUID | Length | Created |
|-------|-------|------|--------|---------|
| 1 | The Cell Cycle and Interphase | `e10dfe7b-ddcc-4340-a0f6-387e9f523f3c` | 1214 | 2026-05-11 |
| 2 | Mitosis: Karyokinesis | `fdf411d4-e120-41c1-a594-7a8a2dd16683` | 1481 | 2026-05-11 |
| 3 | Cytokinesis | `04e7bc4b-632a-4848-b73d-c69a931d979e` | 767 | 2026-05-11 |
| 4 | Significance and Errors of Mitosis | `5362a3a8-579b-44b5-8650-252decce4c82` | 1149 | 2026-05-11 |
| 5 | Meiosis-I: Phases | `46e2bc98-62ef-4b7b-8480-40dc678e118f` | 1661 | 2026-05-11 |
| 6 | Meiosis-II, Significance and Errors | `ca3ef74f-3c94-4353-8d08-75858b4bf98b` | 1758 | 2026-05-11 |
| 7 | Mitosis vs Meiosis: Comparison | `4692a9d6-de59-4bba-82b4-ddd9e2fbf2fa` | 1441 | 2026-05-11 |

### Ch 5 — Tissues, Organs, and Organ Systems _(prompt 4 · db 5 · overflow +1)_

| order | Topic | UUID | Length | Created |
|-------|-------|------|--------|---------|
| 1 | Levels of Biological Organization | `d7fe2405-2581-46d9-a688-6e7a11fcfb4f` | 1811 | 2026-05-12 |
| 2 | Plant Organs and Organ Systems | `68cb2e32-2340-4180-9535-dcd6fba2f4f4` | 1360 | 2026-05-12 |
| 3 | Human Organs and Stomach as an Organ | `17a85df1-a22c-4c6a-b912-dfb39c517a1a` | 1288 | 2026-05-12 |
| 4 | Human Organ Systems | `670ef42a-903d-464b-9cb4-d5fe90a78d6f` | 1019 | 2026-05-12 |
| 5 | Homeostasis | `28faab6e-e43a-42b9-a55c-b6e654006192` | 1689 | 2026-05-12 |

### Ch 6 — Biomolecules _(prompt 6 · db 9 · overflow +3)_

| order | Topic | UUID | Length | Created |
|-------|-------|------|--------|---------|
| 1 | Introduction to Biomolecules | `ba3ecb54-6edb-4bd3-8413-e9c9b8120f3f` | 2514 | 2026-05-12 |
| 2 | Carbohydrates and Monosaccharides | `1c97941e-d998-4087-98ad-f97d571d3450` | 1355 | 2026-05-12 |
| 3 | Disaccharides and Polysaccharides | `b3a8ba41-5086-462a-aaec-1bd540d13ec8` | 1548 | 2026-05-12 |
| 4 | Sources and Functions of Carbohydrates | `8d5b3dc7-62b0-453c-bec2-ba01c0f9ab58` | 1609 | 2026-05-12 |
| 5 | Proteins — Structure and Amino Acids | `2abe372f-33d3-4862-9203-e22e87bb12e2` | 1772 | 2026-05-12 |
| 6 | Sources and Functions of Proteins | `59620492-bdc3-4aa7-8ab3-0c3703610887` | 1556 | 2026-05-12 |
| 7 | Lipids — Structure, Types and Functions | `aba67c5b-a33e-42fb-851b-04ab15c5d04f` | 2497 | 2026-05-12 |
| 8 | Nucleic Acids and DNA | `5da6d47b-ff98-40ef-98ab-a4a319ebdcb4` | 2070 | 2026-05-12 |
| 9 | RNA and the Working of DNA | `16e50d1f-4aac-4621-a734-f63808b8d00c` | 4043 | 2026-05-12 |

### Ch 8 — Bioenergetics _(prompt 3 · db 6 · overflow +3)_

| order | Topic | UUID | Length | Created |
|-------|-------|------|--------|---------|
| 1 | Introduction to Bioenergetics and ATP | `1fe9f0dc-31cc-4921-950c-b997fa16deb6` | 1626 | 2026-05-12 |
| 2 | Photosynthesis | `c5fcbc4c-ad84-4b77-b0b5-6dc6baacc800` | 1915 | 2026-05-12 |
| 3 | Cellular Respiration (Aerobic & Anaerobic) | `e36b5f2f-3598-434e-93ad-806f38c9667f` | 1515 | 2026-05-12 |
| 4 | Mechanism of Cellular Respiration | `309d947f-5085-45de-b43a-9ada92419903` | 1199 | 2026-05-12 |
| 5 | Energy Uses and Comparisons | `1928bdcd-d5de-44fe-a188-5aeb40c91b2b` | 1481 | 2026-05-12 |
| 6 | Key Points of Bioenergetics | `c8c3448a-5681-473e-8ea7-9a09b74b6957` | 1201 | 2026-05-12 |

### Ch 10 — Reproduction in Plants _(prompt 3 · db 8 · overflow +5)_

| order | Topic | UUID | Length | Created |
|-------|-------|------|--------|---------|
| 1 | Introduction & Asexual Reproduction | `6be57d40-1b0c-433b-95a1-95ac69c0a5fe` | 1728 | 2026-05-12 |
| 2 | Natural Vegetative Propagation | `277d7a3e-654b-4202-8858-9022e27f5268` | 1755 | 2026-05-12 |
| 3 | Artificial Propagation & Its Advantages | `0aaca204-5ebd-4401-939c-c2c1279c9b13` | 1644 | 2026-05-12 |
| 4 | Sexual Reproduction & Alternation of Generations | `fcf4437c-8616-4e48-8a0f-978caf30b5a9` | 1006 | 2026-05-12 |
| 5 | Parts of a Flower | `f350f82c-1aea-47e0-8064-34143207826f` | 1298 | 2026-05-12 |
| 6 | Development of Gametophytes | `4f10b120-39c8-4d88-aca7-53a3d53029d9` | 1305 | 2026-05-12 |
| 7 | Pollination, Fertilization, Seed and Fruit | `977497f4-47a5-4fe1-b7b0-36df01602481` | 1640 | 2026-05-12 |
| 8 | Key Points of Reproduction in Plants | `86593c99-83ae-4094-ad78-b15deb7c0e0c` | 1219 | 2026-05-12 |

### Ch 11 — Biostatistics _(prompt 3 · db 4 · overflow +1)_

| order | Topic | UUID | Length | Created |
|-------|-------|------|--------|---------|
| 1 | Introduction and Uses of Biostatistics | `505585fa-4b7c-48e3-91bc-b877226b4185` | 2005 | 2026-05-12 |
| 2 | Mean, Median, and Mode | `c64a25eb-d671-4805-b94d-29a160171b75` | 2042 | 2026-05-12 |
| 3 | Bar Chart | `a4eb4aef-66d5-4b30-b0af-a5ed20725d01` | 1375 | 2026-05-12 |
| 4 | Key Points of Biostatistics | `6fe32ec6-41e0-4e6d-b14e-686bbc873d00` | 869 | 2026-05-12 |
