# Physics — Class 9 Topic Audit

**Source query** (run against Supabase):

```sql
SELECT c.order_index AS ch, c.title AS chapter,
       t.order_index AS tp, t.title, t.id,
       LENGTH(t.explanation) AS exp_chars
FROM   public.topics  t
JOIN   public.chapters c ON c.id = t.chapter_id
JOIN   public.subjects s ON s.id = c.subject_id
WHERE  s.name = 'Physics' AND s.class_level = 9
ORDER  BY c.order_index, t.order_index;
```

**Result:** 68 rows, 9 chapters. Counts match §1 of the task spec exactly.

> **UTF-8 note.** A handful of titles in the source CSV show mojibake (`â` in place of `'`) — that's a CSV-export decoding artefact; the database itself stores the proper `’`/`'` glyphs. The titles below are normalised back to plain apostrophes; the UUIDs are authoritative for the seed step.

> **Summary topics.** Four chapters end with a topic called *"Key Points Summary"* (4.10, 6.8, 7.7, 8.8). These have no new physics — likely candidates for a recap card rather than a dedicated animation type. Flagged for the mapping step.

---

## Counts vs spec

| Ch | Chapter                                | Topics (audit) | Topics (spec §1) | Avg chars (audit) | Avg chars (spec) |
|---:|----------------------------------------|---------------:|-----------------:|------------------:|-----------------:|
|  1 | Physical Quantities and Measurements   |              7 |                7 |              1110 |             1110 |
|  2 | Kinematics                             |              7 |                7 |              1100 |             1100 |
|  3 | Dynamics                               |              7 |                7 |              1043 |             1043 |
|  4 | Turning Effects of Force               |             10 |               10 |               755 |              755 |
|  5 | Work, Energy and Power                 |              8 |                8 |               853 |              853 |
|  6 | Mechanical Properties of Matter        |              8 |                8 |               733 |              733 |
|  7 | Thermal Properties of Matter           |              7 |                7 |               873 |              873 |
|  8 | Magnetism                              |              8 |                8 |               898 |              898 |
|  9 | Nature of Science                      |              6 |                6 |               923 |              923 |
|    | **Total**                              |         **68** |           **68** |                   |                  |

All chapter counts ✓. Averages match the spec to the rounded character. No drift — safe to proceed.

---

## Topic-thinness flags

Topics with `exp_chars < 700` may be too thin for a 3–5 step animation with step text drawn from explanation. Per §7 "If explanation thin → flag in QA, leave animation_json null", these will get extra scrutiny in Step 6 QA. Marked **⚠** below.

| Ch.Tp | Title                                     | exp_chars |
|------:|-------------------------------------------|----------:|
|   4.4 | Couple and Principle of Moments           |       608 |
|   4.7 | States of Equilibrium                     |       695 |
|   4.9 | Rotational Motion and Centripetal Force   |       688 |
|  4.10 | Key Points Summary                        |       580 |
|   5.7 | Power and Its Measurement                 |       622 |
|   6.3 | Density and Its Measurement               |       632 |
|   6.4 | Pressure in Solids                        |       653 |
|   6.5 | Pressure in Liquids                       |       599 |
|   6.8 | Key Points Summary                        |       664 |
|   8.8 | Key Points Summary                        |       691 |

10 of 68 are thin (15%). None are critically short (all ≥ 580 chars). The four *"Key Points Summary"* topics are flagged separately for mapping.

---

## Full topic list

### Ch 1 — Physical Quantities and Measurements (7 topics)

| Tp | Title                                       | exp_chars | UUID                                 |
|---:|---------------------------------------------|----------:|--------------------------------------|
|  1 | Physical and Non-Physical Quantities        |      1181 | ab7ea1ca-392d-4909-b469-16e260c91148 |
|  2 | Base and Derived Quantities & SI Units      |      1199 | ea45cdc6-9a72-4f14-b216-1d87f810a82f |
|  3 | SI Prefixes and Scientific Notation         |       910 | 7114dba5-9257-48ee-ae07-ef50ba526f64 |
|  4 | Length Measuring Instruments                |      1242 | 5f82b501-8a9a-424a-bdac-3a2d4e7d9e92 |
|  5 | Measuring Mass, Time, and Volume            |      1085 | c71e12fc-1187-4352-b4a4-89d9eaa68aa5 |
|  6 | Errors and Significant Figures              |      1083 | 3cb43ffc-8ed8-41d2-81b0-0e6904181a9b |
|  7 | Rounding Off and Summary                    |      1071 | a47810c4-37a7-4a86-a58a-3e9962279b47 |

### Ch 2 — Kinematics (7 topics)

| Tp | Title                                       | exp_chars | UUID                                 |
|---:|---------------------------------------------|----------:|--------------------------------------|
|  1 | Scalars and Vectors                         |      1509 | a41c13ae-6a8a-4ee5-9464-b6b7de1bc27c |
|  2 | Rest, Motion and Types of Motion            |      1206 | b8e2a3d5-4223-4676-a82d-8be8fecc6db1 |
|  3 | Distance, Displacement, Speed and Velocity  |      1150 | 25fb9592-fe64-4bd5-9ed7-261f96abfb27 |
|  4 | Acceleration                                |       874 | f4a25f58-c1f0-48d0-97d8-0dd0f76045ec |
|  5 | Graphical Analysis of Motion                |      1068 | bac065d0-a35f-41fe-8bbb-7bfe15889509 |
|  6 | Equations of Motion                         |       743 | 14764c02-a389-4a42-a96e-d447ac95282e |
|  7 | Motion Under Gravity and Relativity         |      1152 | c9d69e4c-6d19-41df-bf47-54b5166af938 |

### Ch 3 — Dynamics (7 topics)

| Tp | Title                                       | exp_chars | UUID                                 |
|---:|---------------------------------------------|----------:|--------------------------------------|
|  1 | Concept of Force and Its Types              |      1312 | 11ca221d-819e-4e07-9a6c-2fa6f2fa1ffd |
|  2 | Fundamental Forces and Unification          |       928 | 21d15976-c574-4b14-86c8-cda3a0c37c44 |
|  3 | Newton's Laws of Motion and Inertia         |      1112 | 2ebd662c-62fd-46c9-9d5b-77865ed3c3a6 |
|  4 | Mass and Weight                             |      1093 | 383676b1-af58-4283-92b5-41b777c75bef |
|  5 | Friction and Its Applications               |      1094 | 7330c074-e68b-4617-8d3f-2e3a8777fb60 |
|  6 | Momentum and Impulse                        |       926 | 29e12382-30c7-4035-ad6b-920b73db1a13 |
|  7 | Principle of Conservation of Momentum       |       835 | 81e1c573-bbaa-4ce1-8251-bacf13d6b4ef |

### Ch 4 — Turning Effects of Force (10 topics)

| Tp | Title                                       | exp_chars | UUID                                 |
|---:|---------------------------------------------|----------:|--------------------------------------|
|  1 | Parallel Forces and Addition of Forces      |       891 | efda3c0d-7eae-445a-a3ef-a7bc787355f1 |
|  2 | Turning Effect of a Force (Torque)          |       889 | 7fd1e8e9-bfc7-4d68-b0c1-cf464ef25fc6 |
|  3 | Resolution of Forces                        |       737 | 518e7077-921d-4058-b084-cd4462a9da83 |
|  4 | Couple and Principle of Moments         ⚠ |       608 | a71d7085-727d-449a-b03a-6e6892a27c1c |
|  5 | Centre of Mass and Centre of Gravity        |       881 | 7384aade-f69d-4c2e-ad3c-6baf6a5bebb5 |
|  6 | Equilibrium and Its Types                   |       766 | c7c2ffde-ab49-4e1c-a542-dbeab2c7902e |
|  7 | States of Equilibrium                   ⚠ |       695 | 4131ad65-a500-46bb-aa7c-7f6e99ef908a |
|  8 | Stability and Its Applications              |       818 | 3185bbe5-df01-4978-a60e-23d699548a21 |
|  9 | Rotational Motion and Centripetal Force ⚠ |       688 | f85729ea-28a4-48d1-b442-d1f5bb1b3072 |
| 10 | Key Points Summary                      ⚠ |       580 | 2e8a70a1-29e4-4457-b039-276b0140da2e |

### Ch 5 — Work, Energy and Power (8 topics)

| Tp | Title                                       | exp_chars | UUID                                 |
|---:|---------------------------------------------|----------:|--------------------------------------|
|  1 | Concept of Work                             |      1079 | 67832b92-c8d1-4df9-8df3-0e57984c7329 |
|  2 | Energy and Kinetic Energy                   |       796 | c3c87e36-d56d-49c2-97ef-80ebfbe65025 |
|  3 | Potential Energy                            |       796 | d28d02a7-afda-4168-925a-d1a51b66a451 |
|  4 | Forms and Conservation of Energy            |       830 | d520a66d-830f-42e5-bc59-b6805771ec3e |
|  5 | Major Sources of Energy                     |       885 | 50844288-a03e-40e1-b7a1-2fbacd149042 |
|  6 | Renewable and Non-Renewable Sources         |       872 | 0ad6b7e3-04ee-4fef-96b9-d976f0aaa486 |
|  7 | Power and Its Measurement               ⚠ |       622 | 9f6ff5e8-e1c7-4ed0-bf1e-bd68806aab70 |
|  8 | Efficiency and Perpetual Machines           |       941 | 2fd3c6ae-5fbb-4d1a-a121-1e6caf9bfc27 |

### Ch 6 — Mechanical Properties of Matter (8 topics)

| Tp | Title                                       | exp_chars | UUID                                 |
|---:|---------------------------------------------|----------:|--------------------------------------|
|  1 | Deformation of Solids and Elasticity        |       742 | ab1cc5b0-3bee-4a1f-8bb4-a947117c62f4 |
|  2 | Hooke's Law and Spring Constant             |       817 | 8e92c0f2-ce03-4777-b7f6-525d4955126d |
|  3 | Density and Its Measurement             ⚠ |       632 | 692b3a1d-3d37-4122-8685-3587c875e605 |
|  4 | Pressure in Solids                      ⚠ |       653 | 95a81f24-9bca-45a5-9b99-5c31a4ec46c7 |
|  5 | Pressure in Liquids                     ⚠ |       599 | 7f1fe692-c192-47a3-ac58-278ec998960e |
|  6 | Atmospheric Pressure                        |       963 | e365a8dd-8168-4765-a848-48b0dff8445b |
|  7 | Pascal's Law and Hydraulic Systems          |       790 | b45fc5e2-0f43-41dc-846c-7fcf48c5da95 |
|  8 | Key Points Summary                      ⚠ |       664 | 5203ba37-bd35-4001-84d0-73162ad59fe7 |

### Ch 7 — Thermal Properties of Matter (7 topics)

| Tp | Title                                          | exp_chars | UUID                                 |
|---:|------------------------------------------------|----------:|--------------------------------------|
|  1 | Kinetic Molecular Theory and States of Matter  |      1193 | bfccb5cf-e73a-4746-a132-d43caf4f2840 |
|  2 | Temperature, Heat, and Internal Energy         |       824 | 29397945-b02f-48c9-8a71-c38a16675c98 |
|  3 | Thermometers and Thermometric Properties       |       840 | bf2abf0b-8657-4ca1-9369-3079e901e1dd |
|  4 | Temperature Scales and Conversions             |       833 | 97e2d6fa-d868-4f04-9fa4-df1bd10ab299 |
|  5 | Sensitivity, Range, and Linearity              |       779 | c5a4572f-2284-4472-a37e-e8dce7049d8b |
|  6 | Structure of Liquid-in-Glass Thermometers      |       764 | 562b33ef-9a53-4e5f-9823-6e02bdf4a6ab |
|  7 | Key Points Summary                          ⚠ |       878 | 705e32bc-753b-4705-96cd-25c20f82298c |

> Note: Ch 7 lacks dedicated topics for conduction/convection/radiation/thermal expansion. Spec §3 lists those animation types but the Class 9 syllabus here is thermometry-focused. **The mapping step will need to reconcile this** — likely re-tasking some animation types to thermometry-focused ones, or finding the closest fit.

### Ch 8 — Magnetism (8 topics)

| Tp | Title                                       | exp_chars | UUID                                 |
|---:|---------------------------------------------|----------:|--------------------------------------|
|  1 | Magnetic Materials and Basic Properties     |      1129 | c8fe67cb-11ca-4a7a-a6b2-919279921702 |
|  2 | Induced Magnetism and Types of Magnets      |       859 | 5221fbda-20b6-4b76-b10f-9326169715a5 |
|  3 | Magnetic Fields and Lines of Force          |       906 | b2ecb5e4-6bde-4d1d-8d27-d5f0fafd22c0 |
|  4 | Electromagnets and Their Applications       |       977 | 889497d6-391a-4442-ac3f-5be9708c81d1 |
|  5 | Domain Theory of Magnetism                  |       862 | 63167476-0ea2-4d40-95ba-6fddf5991c34 |
|  6 | Magnetisation and Demagnetisation           |       905 | 3590f2ae-de82-449a-a8f8-8e0f99fdb479 |
|  7 | Recording Technology and Shielding          |       854 | c40fe95a-e1fe-42d0-ab2f-4d1ad3b8b2b1 |
|  8 | Key Points Summary                      ⚠ |       691 | c4ce4402-95b2-41ec-86b4-725673286d30 |

> Note: Ch 8 does not have explicit topics for `magnetic_force_wire` (force on a current-carrying conductor) or `dc_motor_principle`. Spec lists those — mapping step will need to either drop them or fit them into Magnetisation/Electromagnets where Class 9 syllabus permits.

### Ch 9 — Nature of Science (6 topics)

| Tp | Title                                       | exp_chars | UUID                                 |
|---:|---------------------------------------------|----------:|--------------------------------------|
|  1 | Scope and Definition of Physics             |       797 | 76af1779-f099-4a00-8766-b3db0c4f57df |
|  2 | Branches of Physics                         |      1142 | 651d8b89-d9b3-4096-9cf1-25642eba0adf |
|  3 | Interdisciplinary Nature of Physics         |      1021 | f20cb499-cd7f-466e-bbb4-1924b71a123c |
|  4 | The Scientific Method                       |       878 | 91c3fc01-6db1-4a69-b432-a2fcd23f32df |
|  5 | Theories, Laws, and Falsifiability          |       827 | 11dc3f05-3b93-4f57-bf0d-529fd719626f |
|  6 | Science, Technology, and Engineering        |       871 | 83e807d8-5dc5-4983-aeeb-70eb71312b23 |

> Note: Ch 9 here is broader than the spec's "scientific method / uncertainty / graphs best fit" framing. Branches / interdisciplinary / theories-laws-falsifiability / science-technology-engineering are conceptual, **not** easily mapped to the three animation types listed in §3 for Chapter 9. The mapping step will need to either propose new conceptual-flowchart-style types, or use `scientific_method` as a catch-all for multiple topics.

---

## Open questions before Step 2 (mapping)

These need a decision from you before I can lock the type mapping:

1. **Four "Key Points Summary" topics** (4.10, 6.8, 7.7, 8.8). Options:
   - (a) Leave `animation_json` null — the topic still shows explanation + the §5 key-point cards.
   - (b) Generate a recap-style animation that cycles through the chapter's key formulas/concepts (new type, not in §3).
   - (c) Re-use the most-relevant chapter animation (e.g. for Ch 4 summary, reuse `torque_moment`).

2. **Ch 7 mismatch.** Spec §3 lists conduction / convection / radiation / thermal expansion / temperature_scales. The actual Class 9 syllabus has thermometry-heavy topics (sensitivity, linearity, liquid-in-glass structure). Options:
   - (a) Drop conduction/convection/radiation/thermal_expansion from §3, add new thermometry types (`thermometer_structure`, `thermometric_property`, `sensitivity_range`).
   - (b) Map thermometry topics onto closest §3 types (e.g. `thermal_expansion` for liquid-in-glass).
   - (c) Hybrid — keep `temperature_scales` for 7.4, propose 3 new thermometry types for the rest.

3. **Ch 8 mismatch.** Spec lists `magnetic_force_wire` and `dc_motor_principle`; syllabus doesn't. The 8 actual topics include Domain Theory, Magnetisation/Demagnetisation, Recording Technology. Options:
   - (a) Drop `magnetic_force_wire` and `dc_motor_principle` from §3; add `domain_theory`, `magnetisation_process`, `magnetic_recording`.
   - (b) Force-fit (likely poor pedagogically).

4. **Ch 9 mismatch.** Spec lists 3 types (`scientific_method`, `uncertainty_measurement`, `graphs_best_fit`); syllabus has 6 broader topics. Options:
   - (a) Add new conceptual types (`physics_scope`, `physics_branches`, `interdisciplinary_links`, `theory_vs_law`, `science_technology_engineering`) — these would be diagram/icon-flow animations, not physics-physics animations.
   - (b) Skip animations for the four conceptual topics (leave `animation_json` null); only animate `scientific_method` (9.4) and one closest-fit for `theories_laws_falsifiability` (9.5).

5. **Topics not present anywhere in the syllabus** (spec §3 names them but no matching topic exists):
   - `unit_conversion` — closest match is 1.3 *SI Prefixes and Scientific Notation* (loose fit).
   - `measurement_error` — fits 1.6 *Errors and Significant Figures* well.
   - `distance_displacement` — fits 2.3 *Distance, Displacement, Speed and Velocity* exactly.
   - `friction_force` — fits 3.5 *Friction and Its Applications* exactly.
   - `momentum_collision` — splits across 3.6 (Momentum and Impulse) and 3.7 (Conservation of Momentum). Likely use this for 3.7; pick `newtons_second_law`-style impulse view for 3.6.
   - `archimedes_principle` — **not in the Class 9 syllabus here**. Closest is 6.6 *Atmospheric Pressure* (different concept) or 6.7 *Pascal's Law* (different concept). Probably drop this type and add `atmospheric_pressure` + `pascals_law`.

---

## Recommended path

My default proposal for Step 2:

- Add ~10 new animation types to fill the syllabus-spec gaps (thermometry, domain theory, conceptual flowcharts, pressure/pascal/hydraulics).
- Drop or rename ~6 spec types that don't fit the actual syllabus.
- Leave the four "Key Points Summary" topics with `animation_json = null` (option 1a) — simplest, no fabrication of recap content.
- Keep §3 wording as the target for the 50 or so topics where the spec maps cleanly.

This gives roughly **64 of 68 topics with animations**, 4 left null (the chapter summaries). Net new animation types: still in the 35–40 range.

If you approve, I'll write up the full mapping in `docs/physics_mapping.md` (one row per topic, with the chosen type + rationale + which §3 type it replaces or extends), then pause again before any code.
