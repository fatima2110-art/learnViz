-- ============================================================================
-- PTB Visual Learning Platform — Class 9 Biology Ch 1–3 animation_json seed
-- ----------------------------------------------------------------------------
-- Updates 22 of 24 Class 9 Biology topics across Chapters 1–3 with a
-- populated animation_json. Two LOW-confidence topics from
-- docs/biology_mapping.md are explicitly left NULL — their explanations do not
-- match any of the 23 BiologyTemplate animation types cleanly:
--   - Ch 1.7  Theory and Law (Principle)
--   - Ch 3.6  Vacuoles, Centrioles, Cilia and Flagella
--
-- Chapters 4–11 remain out of scope and are not touched by this migration.
-- They will be covered in a later numbered migration once their renderers
-- and mapping are authored.
--
-- Animation types map to BiologyTemplate.jsx renderers — see
-- docs/biology_mapping.md for the topic→type assignment and rationale.
--
-- Idempotent: each UPDATE is keyed by topic UUID. Safe to re-run.
--
-- Prerequisites:
--   01_schema.sql              — schema applied
--   02_seed_class9_subjects.sql — Class 9 Biology subject + chapters + topics
-- ============================================================================

DO $BODY$
DECLARE
  v_subject_id UUID;
  v_animated   INT;
  v_null       INT;
BEGIN
  SELECT id INTO v_subject_id FROM public.subjects
  WHERE name = 'Biology' AND class_level = 9 LIMIT 1;
  IF v_subject_id IS NULL THEN
    RAISE EXCEPTION 'Class 9 Biology subject not found — run 02_seed_class9_subjects.sql first.';
  END IF;

  -- ──────────────────────────────────────────────────────────────────────────
  -- Ch 1 — The Science of Biology
  -- ──────────────────────────────────────────────────────────────────────────

  -- 1.1 What is Biology?
  UPDATE public.topics SET animation_json = $json${"type":"biology_branches","equation":"Biology = bios (life) + logos (study)","steps":[{"label":"The Science of Life","text":"From bios + logos — the study of every living organism."},{"label":"Zoology","text":"Study of animals — structure, function, behaviour, diversity."},{"label":"Botany","text":"Study of plants — growth, reproduction, environmental interaction."},{"label":"Microbiology","text":"Study of microorganisms — bacteria and microscopic fungi."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = 'fea3f922-eda9-4e2a-acc0-8e40f0432bcb';

  -- 1.2 Branches of Biology
  UPDATE public.topics SET animation_json = $json${"type":"biology_branches","equation":"15+ Specialised Branches","steps":[{"label":"Biology branches outward","text":"Each sub-field studies one slice of life in depth."},{"label":"Zoology","text":"Animal structure, function, behaviour, diversity."},{"label":"Botany","text":"Plant growth, reproduction, and ecology."},{"label":"Microbiology","text":"Bacteria, viruses, and microscopic fungi."},{"label":"Ecology","text":"Relationships between organisms and their environment."},{"label":"Genetics","text":"Inheritance — how traits pass from parents to offspring."},{"label":"Anatomy","text":"Internal physical structure — essential for medicine."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '8f7ef4a1-2051-4d95-86a4-c50e56cf8870';

  -- 1.3 Biology and Other Sciences
  UPDATE public.topics SET animation_json = $json${"type":"relation_other_sciences","equation":"Biology · Physics · Chemistry","steps":[{"label":"Three connected sciences","text":"Biology overlaps with Physics and Chemistry to explain life."},{"label":"Biophysics","text":"Physics principles applied to biology — levers for muscles, bones, joints."},{"label":"Biochemistry","text":"Chemical reactions in living systems — photosynthesis, respiration."},{"label":"Molecular Biology","text":"All three meet — DNA, proteins, and the chemistry of the cell."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '7a04d981-5716-4921-8ee8-ee0bbb91b0bd';

  -- 1.4 Careers in Biology
  UPDATE public.topics SET animation_json = $json${"type":"careers_biology","equation":"FSc Biology → 12+ Professional Paths","steps":[{"label":"Choose your direction","text":"Biology opens diverse careers in health, agriculture, and research."},{"label":"Medicine","text":"5-year MBBS — diagnose and treat human disease."},{"label":"Agriculture","text":"BS Agriculture — improve crops, farming, sustainability."},{"label":"Forestry","text":"BS Forestry — manage and conserve forests and wildlife."},{"label":"Biotechnology","text":"BS Biotech — engineer organisms for medicine and industry."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '21278a3e-c720-4a6a-a730-4ea79dc75a1d';

  -- 1.5 The Holy Quran and Biology
  UPDATE public.topics SET animation_json = $json${"type":"quranic_instructions","equation":"Quranic Verses on Life","steps":[{"label":"Origin of life from water","text":"Al-Anbiya 21:30 — 60–90% of every living body is water."},{"label":"Stages of human creation","text":"Al-Mominoon 23:14 — drop → clot → lump → bones → flesh."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = 'f2611193-18af-4381-afc9-93cf3b224b90';

  -- 1.6 Scientific Method
  UPDATE public.topics SET animation_json = $json${"type":"biological_method_steps","equation":"Problem → Observations → Hypothesis → Deduction → Experiment → Results","steps":[{"label":"1. Recognise the Problem","text":"Identify a specific phenomenon to investigate."},{"label":"2. Observations","text":"Use the five senses; study prior research; record qualitative and quantitative data."},{"label":"3. Hypothesis","text":"A tentative, testable answer to the problem."},{"label":"4. Deduction","text":"Logical \"if-then\" predictions from the hypothesis."},{"label":"5. Experiment","text":"Test with a control group and an experimental group."},{"label":"6. Results","text":"Confirm or revise — failed hypotheses loop back for refinement."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = 'c1356dd7-4abc-4f5a-9eb0-d37c9b10c2c4';

  -- 1.7 Theory and Law (Principle) — INTENTIONALLY LEFT NULL
  -- Mapped at LOW confidence in docs/biology_mapping.md; the hypothesis →
  -- theory → law narrative does not match any of the 23 BiologyTemplate types.
  -- A dedicated `theory_law` type may be authored in a future session.
  UPDATE public.topics SET animation_json = NULL, animation_type = NULL
  WHERE id = '11e47c12-2f87-4aef-8ab4-6cf0f42a75a0';

  -- 1.8 Biological Method: Malaria Case Study
  UPDATE public.topics SET animation_json = $json${"type":"malaria_experiment","equation":"Plasmodium → Mosquito → Sparrow","steps":[{"label":"Two groups arranged","text":"Control (no mosquito) vs Experimental (mosquito-exposed sparrow)."},{"label":"Mosquito introduced","text":"Ronald Ross used a Culex female on the healthy sparrow."},{"label":"Bite — Plasmodium multiplies","text":"Parasite multiplies in the mosquito's stomach and enters the sparrow's blood."},{"label":"Conclusion","text":"Mosquitoes transmit Plasmodium — the cause of malaria."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '677e2ce5-1796-4486-95d8-99ce269cadc3';

  -- ──────────────────────────────────────────────────────────────────────────
  -- Ch 2 — Biodiversity
  -- ──────────────────────────────────────────────────────────────────────────

  -- 2.1 What is Biodiversity?
  UPDATE public.topics SET animation_json = $json${"type":"biodiversity_importance","equation":"Biodiversity = Variety of Life","steps":[{"label":"Balanced ecosystem","text":"Producers feed herbivores; herbivores feed carnivores."},{"label":"Lose one plant species","text":"Producers shrink — herbivores have less food."},{"label":"Herbivores decline","text":"Deer population drops as the food web weakens."},{"label":"Apex predator suffers","text":"Loss of biodiversity destabilises the whole ecosystem."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '2908a967-fc9c-4132-b9df-8a1c4f93b7a3';

  -- 2.2 Classification: Definition, Aims and Advantages
  UPDATE public.topics SET animation_json = $json${"type":"aims_classification","equation":"Group by Similarity","steps":[{"label":"Chaos before classification","text":"Two million species — overwhelming without structure."},{"label":"Define categories","text":"Group organisms by physical and genetic similarities."},{"label":"Sorted is studyable","text":"Classification reveals evolutionary relationships and a common language for biologists."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '71c9612a-a3cf-4190-b239-3e0a8b96d314';

  -- 2.3 Taxonomic Ranks
  UPDATE public.topics SET animation_json = $json${"type":"taxonomic_hierarchy","equation":"Domain > Kingdom > Phylum > Class > Order > Family > Genus > Species","steps":[{"label":"Domain","text":"The highest rank — Archaea, Bacteria, or Eukarya."},{"label":"Kingdom","text":"Eukarya splits into Animalia, Plantae, Fungi, Protista."},{"label":"Phylum","text":"Chordata — vertebrates with a backbone."},{"label":"Class","text":"Mammalia — warm-blooded, hair-bearing, milk-feeding."},{"label":"Order","text":"Primates — apes, monkeys, lemurs."},{"label":"Family","text":"Hominidae — the great apes, including humans."},{"label":"Genus","text":"Homo — modern humans and extinct ancestors."},{"label":"Species","text":"Homo sapiens — the only living human species."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '906a13eb-8a9d-4521-9621-a5e726d8e987';

  -- 2.4 History of Classification Systems
  UPDATE public.topics SET animation_json = $json${"type":"history_classification","equation":"From Aristotle (350 BC) to Woese (1977)","steps":[{"label":"Aristotle · 350 BC","text":"First classification — two groups: plants and animals."},{"label":"Linnaeus · 1758","text":"Introduced the binomial system and 7-rank hierarchy."},{"label":"Whittaker · 1969","text":"Five-kingdom system based on cell type and nutrition."},{"label":"Woese · 1977","text":"Added the Domain rank — three domains based on ribosomal RNA."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '484a5f98-12c0-4e00-be44-4360e1791bd8';

  -- 2.5 Three Domains of Life
  UPDATE public.topics SET animation_json = $json${"type":"domains_of_life","equation":"Archaea · Bacteria · Eukarya","steps":[{"label":"Domain Archaea","text":"Prokaryotes in extreme habitats — NO peptidoglycan in cell wall."},{"label":"Domain Bacteria","text":"Prokaryotes in every habitat — peptidoglycan cell wall, often flagellated."},{"label":"Domain Eukarya","text":"True nucleus and membrane-bound organelles; contains 4 kingdoms."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = 'beb43acc-221f-402f-8b85-3e1b683ed2bc';

  -- 2.6 Kingdom Protista and Kingdom Fungi
  UPDATE public.topics SET animation_json = $json${"type":"five_kingdoms","equation":"Whittaker's Five Kingdoms (1969)","steps":[{"label":"Five kingdoms — overview","text":"Whittaker's 1969 system based on cell type and nutrition."},{"label":"Monera","text":"Prokaryotes — bacteria and cyanobacteria, no true nucleus."},{"label":"Protista — this chapter's focus","text":"Unicellular eukaryotes: plant-like algae, animal-like Amoeba, parasitic Plasmodium."},{"label":"Fungi — this chapter's focus","text":"Absorptive heterotrophs with chitin walls — mushrooms, yeast, Penicillium."},{"label":"Plantae","text":"Multicellular photosynthetic autotrophs with cellulose walls."},{"label":"Animalia","text":"Multicellular ingestive heterotrophs that develop from embryos."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '019cb275-af2b-4c08-af3d-5acea7a08e6f';

  -- 2.7 Kingdom Plantae, Kingdom Animalia and Viruses
  UPDATE public.topics SET animation_json = $json${"type":"viruses_prions","equation":"Viruses — at the Borderline of Life","steps":[{"label":"Two virus shapes","text":"Bacteriophage (DNA, T-shaped) vs Coronavirus (RNA, spiked sphere)."},{"label":"Zoom on bacteriophage","text":"Hexagonal capsid head + tail and fibres — built to inject genetic material."},{"label":"Capsid = protein coat","text":"Acellular: only nucleic acid (DNA/RNA) wrapped in protein. No organelles."},{"label":"DNA injection","text":"Tail fibres grip a host cell; nucleic acid enters and hijacks the cell's machinery."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '7368c640-82b5-4d4d-bc9d-3c837e5a7968';

  -- 2.8 Binomial Nomenclature
  UPDATE public.topics SET animation_json = $json${"type":"binomial_nomenclature","equation":"Genus + species (Latin)","steps":[{"label":"Two-part Latin name","text":"Every organism gets a unique scientific name — genus then species."},{"label":"Capitalise the Genus","text":"The first letter of the genus is upper-case; species stays lower-case."},{"label":"Italicise both words","text":"In print → italics. In handwriting → underline each word separately."},{"label":"Linnaeus · 1758","text":"Universal naming — same name worldwide, no two organisms share it."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '442930fd-0282-436e-a212-36905f7023e0';

  -- ──────────────────────────────────────────────────────────────────────────
  -- Ch 3 — The Cell
  -- ──────────────────────────────────────────────────────────────────────────

  -- 3.1 Introduction to the Cell
  UPDATE public.topics SET animation_json = $json${"type":"cell_theory_history","equation":"Cell = Basic Unit of Life","steps":[{"label":"Hooke · 1665","text":"Saw rectangular compartments in a cork slice — coined the word \"cell\"."},{"label":"Brown · 1831","text":"Discovered the nucleus while studying plant cells."},{"label":"Cell Theory (1838–1855)","text":"Schleiden, Schwann, Virchow: cells make up all life and arise only from pre-existing cells."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '1607d468-2228-46a7-86d9-ac39b657c184';

  -- 3.2 Cell Wall and Cell Membrane
  UPDATE public.topics SET animation_json = $json${"type":"cell_wall_layers","equation":"Plant Cell Wall — 3 Layers","steps":[{"label":"Outside the membrane","text":"Plant cells are encased in a rigid wall built in three deposited layers."},{"label":"Middle Lamella","text":"Outermost layer — pectin acts as the glue between adjacent cells."},{"label":"Primary Cell Wall","text":"Cellulose mesh — thin and flexible, allows the cell to grow."},{"label":"Secondary Cell Wall","text":"Lignin-rich — thick and rigid, laid down after the cell stops growing."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '1ac486ec-fe7a-4ddf-9b30-36cbb810bd83';

  -- 3.3 Cytoplasm, Nucleus and Cytoskeleton
  UPDATE public.topics SET animation_json = $json${"type":"nucleus_structure","equation":"Nucleus — Control Center of the Cell","steps":[{"label":"Inside the cell","text":"Nucleus pulses at the centre — the cell's command hub."},{"label":"Nuclear envelope","text":"Double membrane separating the nucleus from the cytoplasm."},{"label":"Nuclear pores","text":"Gateways for mRNA, proteins, and ribosomal subunits."},{"label":"Nucleolus","text":"Where ribosomal subunits are assembled before export."},{"label":"Chromosomes","text":"Chromatin (DNA + proteins) condenses into chromosomes during cell division."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '31a2164a-109c-4501-8ae2-501a04e7fae3';

  -- 3.4 Ribosomes, Endoplasmic Reticulum and Golgi Apparatus
  UPDATE public.topics SET animation_json = $json${"type":"cytoplasm_organelles","equation":"Ribosome → ER → Golgi → Lysosome","steps":[{"label":"Ribosomes on Rough ER","text":"Granular sites of protein synthesis dot the rough ER surface."},{"label":"Vesicle buds off","text":"A small vesicle pinches from the ER carrying newly-made proteins."},{"label":"Golgi Apparatus","text":"Stacked flattened sacs (cisternae) modify and package the proteins."},{"label":"Lysosome formed","text":"Buds off the Golgi — packed with digestive enzymes for cellular waste."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = 'fd9ad1e9-01bc-4e9c-b9d8-edbaa534c2b3';

  -- 3.5 Lysosomes, Mitochondria and Plastids
  UPDATE public.topics SET animation_json = $json${"type":"mitochondria_chloroplasts","equation":"Mitochondria · Chloroplasts — Energy Organelles","steps":[{"label":"Double-membraned organelles","text":"Mitochondrion (animal + plant) and chloroplast (plant + algae only)."},{"label":"Folded inner membranes","text":"Mitochondrial cristae and chloroplast grana — both maximise reactive surface area."},{"label":"ATP and sunlight","text":"Mitochondrion produces ATP from glucose; chloroplast captures sunlight."},{"label":"Two key roles","text":"Cellular Respiration vs Photosynthesis — opposite directions of energy flow."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = 'cc2e3153-ac78-4990-8437-643f24d79b6d';

  -- 3.6 Vacuoles, Centrioles, Cilia and Flagella — INTENTIONALLY LEFT NULL
  -- Mapped at LOW confidence in docs/biology_mapping.md; the topic covers
  -- membrane-bound sacs, centrioles, cilia, and flagella — none of which fit
  -- the fluid_mosaic_model brief (phospholipid bilayer, integral proteins).
  -- A dedicated `cell_appendages` type may be authored in a future session.
  UPDATE public.topics SET animation_json = NULL, animation_type = NULL
  WHERE id = 'd63b860c-8745-4b8a-bc2d-7252a14c4b1a';

  -- 3.7 Plant Cell vs Animal Cell
  UPDATE public.topics SET animation_json = $json${"type":"plant_vs_animal_cell","equation":"Plant Cell vs Animal Cell","steps":[{"label":"Shared base cell","text":"Both have membrane, nucleus, mitochondria, ribosomes, and cytoplasm."},{"label":"Plant cell","text":"+ Rigid cellulose wall · large central vacuole · chloroplasts for photosynthesis."},{"label":"Animal cell","text":"+ Centrioles for cell division · small vacuoles · abundant lysosomes — no wall."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '4c5c405b-ebd7-46e6-927a-ffc4ab745130';

  -- 3.8 Specialized Cells, Division of Labour and Stem Cells
  UPDATE public.topics SET animation_json = $json${"type":"stem_cells_differentiation","equation":"Stem Cell → Specialised Cells","steps":[{"label":"Stem cell","text":"Unspecialised — capable of self-renewal and differentiation."},{"label":"Three pathways open","text":"Stem cells branch into different cell lineages as the body needs them."},{"label":"Nerve cell (Neuron)","text":"Cell body + dendrites that receive impulses + a long axon that carries them."},{"label":"Red Blood Cell (RBC)","text":"Biconcave disc — no nucleus in mammals, packed with haemoglobin to carry oxygen."},{"label":"Muscle cell","text":"Elongated and striated — contracts to produce body movement."}]}$json$::jsonb,
      animation_type = 'biology'
  WHERE id = '948c2747-45a4-4c53-9e67-4dff8fe619e1';

  -- ──────────────────────────────────────────────────────────────────────────
  -- Verification — count animated and explicitly null Ch 1–3 topics
  -- ──────────────────────────────────────────────────────────────────────────
  SELECT COUNT(*) INTO v_animated FROM public.topics t
    JOIN public.chapters c ON c.id = t.chapter_id
    WHERE c.subject_id = v_subject_id
      AND c.order_index <= 3
      AND t.animation_json IS NOT NULL;
  SELECT COUNT(*) INTO v_null FROM public.topics t
    JOIN public.chapters c ON c.id = t.chapter_id
    WHERE c.subject_id = v_subject_id
      AND c.order_index <= 3
      AND t.animation_json IS NULL;
  RAISE NOTICE 'Biology Ch 1-3: % topics animated, % left null (expected 22 + 2).', v_animated, v_null;
END $BODY$;
