-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Chemistry, Chapter 21 Seed
-- Organic Chemistry  (Book Chapter 21 — Class 10 book's 8th chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: PECTAA / Ahsan Publishers "Chemistry 10" (National Curriculum 2023).
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Chemistry; Urdu NULL;
-- animation_type = 'chemistry'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Organic Chemistry'
  AND subject_id IN (
    SELECT id FROM public.subjects WHERE name = 'Chemistry' AND class_level = 10
  );

DO $$
DECLARE
  v_subject_id UUID;
  v_chapter_id UUID;
BEGIN
  SELECT id INTO v_subject_id
  FROM public.subjects WHERE name = 'Chemistry' AND class_level = 10 LIMIT 1;

  IF v_subject_id IS NULL THEN
    RAISE EXCEPTION 'Class 10 Chemistry subject not found. Run 08_seed_class10_subjects.sql first.';
  END IF;

  INSERT INTO public.chapters (subject_id, title, description, order_index, is_active)
  VALUES (
    v_subject_id,
    'Organic Chemistry',
    'Classification of organic compounds, structural and condensed formulae, homologous series, structural isomerism, functional groups, and IUPAC naming of alkanes, alkenes, alcohols, carboxylic acids, and esters. (Book Chapter 21.)',
    8, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '21.1 Classification of Organic Compounds', $md$
An **organic compound** is mainly composed of **carbon** atoms covalently bonded to each other or to other elements (most also contain hydrogen). Organic chemistry is the study of compounds of carbon and hydrogen (**hydrocarbons**) and their derivatives. (Carbon oxides, carbonates, and hydrogen carbonates are studied as inorganic.)

### Open Chain (Acyclic) Compounds
Contain an open chain of carbon atoms, either **straight (unbranched)** or **branched**. Also called aliphatic compounds.
- Straight: butane `CH₃–CH₂–CH₂–CH₃`
- Branched: 2-methylpropane

### Closed Chain (Cyclic / Ring) Compounds
Contain one or more rings.
- **Carbocyclic** — ring of carbon only; further divided into:
  - **Alicyclic** — resemble aliphatic compounds (e.g. cyclopropane, cyclohexane); saturated ones have general formula CₙH₂ₙ.
  - **Aromatic** — contain a benzene ring (six carbons with alternate double/single bonds, often shown as a circle).
- **Heterocyclic** — ring contains atoms other than carbon as well.
$md$, 'chemistry', 1, 60),

    (v_chapter_id, '21.2 Structural Formula', $md$
A **structural formula** shows the arrangement of atoms and bonds in a molecule.

### Displayed (Full Structural) Formula
Shows the detailed structure — the position of every atom and every bond, drawn as lines.

### Condensed Structural Formula
Still shows bonds between groups but omits the carbon–hydrogen bonds.

| Compound | Condensed Formula |
|---|---|
| Ethane | CH₃–CH₃ |
| Ethene | CH₂=CH₂ |
| Ethyne | HC≡CH |
| Propane | CH₃–CH₂–CH₃ |
| Ethanol | CH₃–CH₂–OH |
| Ethanoic acid | CH₃–COOH |
| Methyl ethanoate | CH₃–COO–CH₃ |
$md$, 'chemistry', 2, 60),

    (v_chapter_id, '21.3 Homologous Series', $md$
A **homologous series** is a family of organic compounds with similar structure and chemical properties.

### Characteristics
1. All members share a **general formula** (e.g. alkanes CₙH₂ₙ₊₂).
2. Successive members differ by a **CH₂ unit** (and 14 units of relative molecular mass).
3. Members share the same **functional group** (e.g. –COOH in carboxylic acids).
4. Members have almost identical **chemical properties**.
5. **Physical properties** (melting point, boiling point, density, solubility) change gradually with molecular mass.
6. All members can be prepared by similar methods.

### General Formulae
| Series | General Formula |
|---|---|
| Alkanes | CₙH₂ₙ₊₂ |
| Alkenes | CₙH₂ₙ |
| Alkynes | CₙH₂ₙ₋₂ |
| Alcohols | CₙH₂ₙ₊₁OH |
| Carboxylic acids | CₙH₂ₙ₊₁COOH |
$md$, 'chemistry', 3, 60),

    (v_chapter_id, '21.4 Isomerism', $md$
**Structural isomerism** is when two or more compounds have the **same molecular formula** but **different structural formulae** and properties. Such compounds are called **isomers**.

The simplest hydrocarbon to show isomerism is **butane (C₄H₁₀)** — methane, ethane, and propane each exist in only one form.

- C₄H₁₀ → **butane** `CH₃–CH₂–CH₂–CH₃` and **2-methylpropane** (branched)
- C₄H₈ (butene) → **but-1-ene** `CH₂=CH–CH₂–CH₃` and **but-2-ene** `CH₃–CH=CH–CH₃`

As the number of carbon atoms increases, the number of possible isomers rises very rapidly (pentane has 3 isomers; a 30-carbon compound has over four billion). All classes of organic compounds show isomerism.
$md$, 'chemistry', 4, 60),

    (v_chapter_id, '21.5 Functional Groups', $md$
A **functional group** is an atom or group of atoms that determines the characteristic chemical properties of an organic compound.

| Functional Group | Formula | Family | Example |
|---|---|---|---|
| Hydroxyl | –OH | Alcohols | CH₃–OH (methanol) |
| (–OH on benzene ring) | –OH | Phenols | Phenol |
| Aldehyde | –CHO | Aldehydes | H–CHO (methanal) |
| Ketone | R–CO–R | Ketones | CH₃–CO–CH₃ (propanone) |
| Carboxyl | –COOH | Carboxylic acids | CH₃–COOH (ethanoic acid) |
| Amino | –NH₂ | Amines | CH₃–NH₂ (methylamine) |
| Amide | –CO–NH₂ | Acid amides | CH₃–CO–NH₂ (acetamide) |
| Ester | –COO–R | Carboxylic esters | CH₃–COO–CH₃ |
$md$, 'chemistry', 5, 60),

    (v_chapter_id, '21.6 IUPAC Naming — Alkanes and Alkenes', $md$
The **IUPAC** name of an organic compound has three parts: a **root** (number of carbons in the longest chain), a **suffix** (class of compound), and a **prefix** (attached groups).

### Roots
Meth- (1), Eth- (2), Prop- (3), But- (4), Pent- (5), Hex- (6), Hept- (7), Oct- (8), Non- (9), Dec- (10).

### Alkanes (suffix -ane)
Saturated hydrocarbons (all single bonds), general formula CₙH₂ₙ₊₂. Methane (CH₄) is the simplest.
`CH₃–CH₂–CH₂–CH₃` → four carbons → **Butane**.
An **alkyl group** forms when an alkane loses one H (CH₄ → CH₃– methyl; C₂H₆ → C₂H₅– ethyl); a general alkane is RH and an alkyl group R–.

### Alkenes (suffix -ene)
Contain at least one C=C double bond. Number the chain from the end nearest the double bond and give its position.
`CH₂=CH₂` ethene, `CH₃–CH=CH₂` propene, `CH₂=CH–CH₂–CH₃` but-1-ene, `CH₃–CH=CH–CH₃` but-2-ene.
$md$, 'chemistry', 6, 60),

    (v_chapter_id, '21.6 IUPAC Naming — Alcohols, Carboxylic Acids and Esters', $md$
### Alcohols (suffix -ol)
Monohydroxy derivatives of alkanes; general formula ROH. The ending **'e'** of the alkane is replaced by **'ol'**, and the position of the –OH is given the lowest number.
- CH₃OH — methanol, CH₃CH₂OH — ethanol
- CH₃–CH(OH)–CH₃ — propan-2-ol, CH₃–CH₂–CH₂–CH₂OH — butan-1-ol

### Carboxylic Acids (suffix -oic acid)
Contain the carboxyl group (–COOH); general formula RCOOH; also called fatty acids.

| Formula | Common Name | IUPAC Name |
|---|---|---|
| HCOOH | Formic acid | Methanoic acid |
| CH₃COOH | Acetic acid | Ethanoic acid |
| CH₃CH₂COOH | Propionic acid | Propanoic acid |
| CH₃CH₂CH₂COOH | Butyric acid | Butanoic acid |

### Esters
Sweet-smelling compounds (general formula RCOOR), used as flavourings. Made by reacting an alcohol with a carboxylic acid in the presence of an acid catalyst.
`CH₃CH₂COOH + CH₃CH₂OH ⇌ CH₃CH₂COOCH₂CH₃ + H₂O` (ethyl propanoate)
Examples: CH₃COOCH₃ — methyl ethanoate (methyl acetate); CH₃COOC₂H₅ — ethyl ethanoate (ethyl acetate).
$md$, 'chemistry', 7, 60);

  RAISE NOTICE 'Inserted chapter % with 7 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Organic Chemistry' GROUP BY c.id, c.title;  -- expect 7
-- ============================================================================
