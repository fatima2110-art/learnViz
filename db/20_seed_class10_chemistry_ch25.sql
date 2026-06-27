-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Chemistry, Chapter 25 Seed
-- Biochemistry  (Book Chapter 25 — Class 10 book's 12th chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: PECTAA / Ahsan Publishers "Chemistry 10" (National Curriculum 2023).
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Chemistry; Urdu NULL;
-- animation_type = 'chemistry'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Biochemistry'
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
    'Biochemistry',
    'Nutrition and healthy eating, the main biomolecules — carbohydrates, proteins, lipids, vitamins and nucleic acids — their sources, structure and role in the body, and the applications of biochemistry in medical testing, genetic engineering, gene therapy, and cloning. (Book Chapter 25.)',
    12, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '25.1 The Importance of Nutrition', $md$
**Biochemistry** is the study of chemical substances that play a vital role in the processes of living organisms. Carbohydrates, lipids (fats), and proteins are the three classes of food that provide energy and build body structures; lipids provide on average **twice** as much energy as carbohydrates or proteins.

**Nutrition** is the study of nutrients in food and how they maintain a healthy body. A healthy body needs:

| Nutrient | Role | Daily intake (adult) |
|---|---|---|
| Carbohydrates | Main energy source | 225–325 g |
| Lipids (fats) | Energy reserve, insulation, protection | 44–78 g |
| Proteins | Build and repair cells | 60 g |
| Vitamins & minerals | Growth, reproduction, maintenance | Balanced diet |

### Basics of Healthy Eating
Eat a wide range of foods (fruits, vegetables, whole grains, lean proteins, healthy fats); eat less and stay hydrated; reduce saturated fats, sugar, and sodium; avoid processed, poor-quality foods. A balanced diet helps prevent heart disease, diabetes, some cancers, and osteoporosis, and supports brain function and immunity.
$md$, 'chemistry', 1, 60),

    (v_chapter_id, '25.2 Carbohydrates', $md$
**Carbohydrates** are the most abundant naturally occurring compounds on Earth. They contain **carbon, hydrogen, and oxygen** and, because some taste sweet, are commonly called **sugars**. They contain hydroxyl groups plus an aldehyde or ketonic functional group.

They are classified into three groups: **monosaccharides, oligosaccharides, and polysaccharides**.

- **Glucose** (grape sugar / dextrose) — the most abundant carbohydrate; an aldehydic sugar, formula **C₆H₁₂O₆**; main energy source for animals.
- **Fructose** — a ketonic sugar, also C₆H₁₂O₆; found in fruit juices and honey.
- **Sucrose, lactose, maltose** — formula **C₁₂H₂₂O₁₁**; from sugar cane, milk, and cereals respectively.
- **Starch and cellulose** — polymeric carbohydrates with the common formula **(C₆H₁₀O₅)ₙ**; starch in potatoes, rice, and grains; cellulose in wood and cotton.
$md$, 'chemistry', 2, 60),

    (v_chapter_id, '25.3 Proteins', $md$
**Proteins** are very large molecules containing **C, H, O, N, and sulphur**. The human body contains thousands of types performing many functions — fibrous proteins (muscle, hair, nails, skin), hormones (e.g. insulin), enzymes (biological catalysts), and haemoglobin (carries oxygen).

### Amino Acids and Peptide Linkage
All proteins are built from **amino acids**, each having two functional groups — a **carboxyl group (–COOH)** and an **amino group (–NH₂)**. The simplest is **glycine**, CH₂(NH₂)–COOH. Although thousands of proteins exist, they are all formed from only **twenty** amino acids.

Two amino acids join by eliminating water, forming a **peptide linkage (–CO–NH–)**. The resulting molecule is a **peptide**; many joined together form a **polypeptide**, which twists into a three-dimensional structure.

### Denaturation
When proteins are subjected to heat, a change in pH, or oxidising/reducing agents, their structure changes — this is **denaturation**. A familiar example is frying or boiling an egg, which denatures egg albumin.
$md$, 'chemistry', 3, 60),

    (v_chapter_id, '25.4 Lipids', $md$
Most **lipids** are composed of simpler substances called **fatty acids** — long-chain carboxylic acids with 12 to 28 carbon atoms.

| Fatty acid | Source | Structure |
|---|---|---|
| Lauric acid | Coconut oil | CH₃(CH₂)₁₀COOH |
| Stearic acid | Animal fats | CH₃(CH₂)₁₆COOH |
| Palmitic acid | Palm oil | CH₃(CH₂)₁₄COOH |
| Oleic acid | Olive oil | CH₃(CH₂)₇CH=CH(CH₂)₇COOH |

Fatty acids react with the alcohol **glycerol** to form a **triester** called a **fat** (also a **triglyceride**). For example, stearic acid reacts with glycerol to form **tristearin**.
`3CH₃(CH₂)₁₆COOH + glycerol → tristearin + 3H₂O`

Animal fats are stored in adipose tissue; vegetable oils are in seeds and roots. Lipids mainly serve as an **energy-rich reserve**.
$md$, 'chemistry', 4, 60),

    (v_chapter_id, '25.5 Vitamins', $md$
**Vitamins** are organic substances that do not directly provide energy or build cells but are necessary to maintain normal health and growth; they act as **catalysts** for biological processes. The first one discovered was an amine, hence "vital amines" → vitamins. The human body needs **13** vitamins.

| Vitamin | Sources | Deficiency disease |
|---|---|---|
| A | Milk, egg, fish, liver | Night blindness, dry skin |
| D | Butter, fish liver oils, sunlight | Rickets |
| C (ascorbic acid) | Citrus fruits, green pepper, tomatoes | Scurvy |
| B₁ | Red meat, nuts, leafy vegetables | Fatigue, depression |
| B₂ | Red meat, nuts, leafy vegetables | Inflammation of lips, dry/burning eyes |
$md$, 'chemistry', 5, 60),

    (v_chapter_id, '25.6 Nucleic Acids', $md$
Carbohydrates, proteins, fats, and water make up about **99 %** of living organisms. The remaining **1 %** includes two vital **nucleic acids**: **deoxyribonucleic acid (DNA)** and **ribonucleic acid (RNA)**. They are responsible for the existence, development, and reproduction of all life.

| | DNA | RNA |
|---|---|---|
| Size | Large (molecular mass up to ~660 Da; up to 12 cm long) | Smaller (~340 Da) |
| Location | Mostly in the nucleus | Mostly outside the nucleus |
| Function | Stores information and passes it to RNA | Reads, decodes, and uses information to make proteins |
$md$, 'chemistry', 6, 60),

    (v_chapter_id, '25.7 Applications of Biochemistry', $md$
Biochemistry has many important applications in medicine and technology.

- **Blood tests** — check electrolytes, fats, proteins, glucose, and enzymes to assess how well the kidneys, liver, and other organs are working.
- **Pregnancy test** — detects the hormone **HCG** in urine or blood; quantitative blood tests measure the exact amount and how far the pregnancy has progressed.
- **Cancer screening** — the **Galleri test** uses DNA sequencing to detect cancer at early stages.
- **Parental genetic testing** — uses blood or saliva to find genetic changes a person has or could pass to their children.
- **Genetic engineering** — changes an organism's genome (altering, deleting, or inserting DNA) to enhance its capabilities; e.g. making plants resist disease or pollution.
- **Gene therapy** — fixes or replaces a faulty gene to cure or fight diseases such as diabetes, AIDS, cancer, and haemophilia.
- **Cloning** — creating an exact genetic replica (a **clone**) of a cell, tissue, or whole organism.
$md$, 'chemistry', 7, 60);

  RAISE NOTICE 'Inserted chapter % with 7 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Biochemistry' GROUP BY c.id, c.title;  -- expect 7
-- ============================================================================
