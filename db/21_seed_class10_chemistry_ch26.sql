-- ============================================================================
-- PTB Visual Learning Platform — Class 10 Chemistry, Chapter 26 Seed
-- Polymers  (Book Chapter 26 — Class 10 book's 13th chapter)
-- ----------------------------------------------------------------------------
-- SOURCE: PECTAA / Ahsan Publishers "Chemistry 10" (National Curriculum 2023).
-- Safety model identical to the other Class-10 chapter seeds: NO DROP; DELETE
-- only this chapter (matched by title) within Class-10 Chemistry; Urdu NULL;
-- animation_type = 'chemistry'.
-- ============================================================================

DELETE FROM public.chapters
WHERE title = 'Polymers'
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
    'Polymers',
    'Polymers as macromolecules built from monomers, addition and condensation polymerization, deducing monomers and repeat units, plastics and synthetic fibers, the importance of polymers in the textile industry, and the environmental challenges of plastics. (Book Chapter 26.)',
    13, TRUE
  )
  RETURNING id INTO v_chapter_id;

  INSERT INTO public.topics
    (chapter_id, title, explanation, animation_type, order_index, duration_secs)
  VALUES

    (v_chapter_id, '26.1 Types of Polymers', $md$
**Polymers (macromolecules)** are extremely large molecules formed by linking together a very large number of simple units called **monomers**. The process is called **polymerization**. Carbohydrates, proteins, and nucleic acids are natural polymers; plastics, synthetic fibers, and natural rubber are man-made. There are two main types.

### (a) Addition Polymers
Formed when monomers containing a **double bond** combine through covalent bonds to give a very large molecule. For example, many ethene molecules add together to form **polyethene (polythene)** — the C=C bond breaks so the molecules join. **No molecule is eliminated** and no by-product is formed. The reaction usually needs high pressure and a catalyst.
`n CH₂=CH₂ → –(CH₂–CH₂)ₙ–`  (polyethene)

### (b) Condensation Polymers
Formed when two different molecules with two different functional groups react, **eliminating a small molecule** like H₂O, HCl, or NH₃. For example, **ethane diol** reacts with **terephthalic acid** (a dicarboxylic acid) to form **PET (polyethylene terephthalate)** through an **ester linkage**. PET can be chemically recycled by heating in the absence of oxygen to break it back to monomers. A **polyamide** forms when butanedioic acid reacts with a diamine, forming an **amide linkage** and losing water.
$md$, 'chemistry', 1, 60),

    (v_chapter_id, 'Addition vs Condensation Polymerization', $md$
| Addition Polymerization | Condensation Polymerization |
|---|---|
| A single monomer is used, having a double or triple bond | Takes place between two monomers, each with two functional groups (one at each end) |
| Involves an addition reaction; only a single product forms | Involves condensation of two monomers with elimination of a small molecule (H₂O, HCl, NH₃) |
| Molecular mass of the polymer = sum of the masses of all monomers used | Molecular mass cannot be found by adding the masses of the monomers |
| Polymer contains only single bonds along the backbone | Polymer contains a specific linkage (ester or amide) |
| Examples: polyethene, polystyrene, PVC | Examples: polyester, nylon, bakelite |
$md$, 'chemistry', 2, 60),

    (v_chapter_id, '26.2 Structure of Monomer from Polymer', $md$
The monomer can be deduced from the polymer's structure.

### Addition Polymer
Take the repeating unit, remove the brackets, remove the extended bonds and the subscript n, then change the single bond back to a double bond.
`–(CH₂–CH₂)ₙ– → CH₂=CH₂`

### Condensation Polymer (Polyester)
Remove the brackets, extended bonds, and subscript n; break the bond between **CO** and **O** of the ester linkage; add **–OH** to each end of the dicarboxylic acid monomer and **–H** to each end of the diol monomer.
`–(CO–CH₂–CH₂–CO–O–CH₂–CH₂–O)ₙ– → HO–CO–CH₂–CH₂–CO–OH  +  H–O–CH₂–CH₂–O–H`

### Condensation Polymer (Polyamide)
Similarly, break the bond between **CO** and **NH** of the amide linkage, then add **–OH** to the acid end and **–H** to the diamine end to recover the two monomers.
$md$, 'chemistry', 3, 60),

    (v_chapter_id, '26.3 Plastics', $md$
Polymerization of monomers like ethylene, propylene, and styrene gives **polyethylene (PE), polypropylene (PP), and polystyrene (PS)** respectively. These are examples of **plastics**.

Plastics are used to make carry-home food containers, soft-drink and water bottles, shopping bags, kitchenware, buckets, tables, chairs, food wrappers, cups, and plates. They are **light, flexible, and durable**, and can be easily moulded into almost any shape, which is why they are used so widely. Millions of tonnes of plastics are produced every year.
$md$, 'chemistry', 4, 60),

    (v_chapter_id, '26.4 Importance of Polymers in the Textile Industry', $md$
Polymers used in the textile industry are called **synthetic fibers** — examples include nylon, polyester, rayon, and acrylic.

### Properties that make them useful
1. Cheaper than natural fibers like cotton and silk.
2. Stronger and more durable.
3. Do not shrink.
4. Resist wrinkling.
5. Lightweight and quick drying.
6. Moth and insect resistant.

**Polyester and nylon** together account for about **69 %** of all material used in clothing worldwide. Polyester is valued for its strength and resistance to shrinking and is common in sportswear and hosiery; acrylic is lightweight, soft, and warm.
$md$, 'chemistry', 5, 60),

    (v_chapter_id, '26.5 Adverse Effects of Plastics', $md$
Unlike other materials, plastics **do not biodegrade** — discarded plastic articles can take up to **1000 years** to break down. This has caused huge build-ups of plastic in the environment, found on land, in air, and in all water bodies (rivers, ponds, lakes, seas, and oceans), reaching alarming levels and causing serious health problems.

Discarded plastics are disposed of by **burning, dumping in landfills, or throwing in drains** (from where they reach rivers and oceans). Burning plastics releases dangerous gases into the air.

### Environmental challenges caused by plastics
- Disposal in **landfill sites**.
- **Accumulation in oceans**.
- Formation of **toxic gases from burning**.

To reduce harm, plastics should be reused and recycled wherever possible, and PET in particular can be converted back into monomers and re-polymerised.
$md$, 'chemistry', 6, 60);

  RAISE NOTICE 'Inserted chapter % with 6 topics.', v_chapter_id;
END $$;

-- VERIFY: SELECT c.title, COUNT(t.id) FROM public.chapters c
--   LEFT JOIN public.topics t ON t.chapter_id = c.id
--   WHERE c.title = 'Polymers' GROUP BY c.id, c.title;  -- expect 6
-- ============================================================================
