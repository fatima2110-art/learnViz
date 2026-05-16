# Physics — Class 9 QA Report

Step 6 deliverable. Static review of [db/05_phys_class9_animations.sql](../db/05_phys_class9_animations.sql) against the renderers in [PhysicsTemplate.jsx](../src/components/animation/templates/PhysicsTemplate.jsx).

**Scope:** spot-check 5 topics across 5 chapters as required by the spec, plus a global pass on:
- Renderer ↔ data shape contract (do the JSON keys match what the renderer reads?)
- Scientific accuracy (vectors, signs, conservation, field directions)
- Step-text fidelity (per Step 2 approval, step text is generated from titles + standard physics — drift flagged here)
- The 10 thin-explanation topics flagged in the audit

**Status:** 0 blocking issues. 1 medium issue (renderer parameter ID mismatch on the SQL side — see §4). 6 minor drift flags worth refining when you have the source explanations.

---

## 1. Renderer ↔ data shape contract

I cross-referenced each topic's `type` against the corresponding `RENDERERS[type]` function in PhysicsTemplate.jsx and checked that the JSON provides the keys the renderer reads.

| Type                          | Reads from JSON                                                                 | Reads from `paramValues`           | Status |
|-------------------------------|---------------------------------------------------------------------------------|------------------------------------|--------|
| `concept_grid`                | `step.cards: [{emoji, title, caption}]`, `step.highlight_index`                  | —                                  | ✓      |
| `concept_flowchart`           | `step.nodes: [{x,y,label,sub?}]`, `step.edges: [{from,to,kind?}]`, `step.highlight_index` | —                          | ✓      |
| `info_diagram`                | `step.parts: [{px,py,cx,cy,label}]`, `step.shape: 'rect'\|'circle'\|'cylinder'`, `step.highlight_index` | —                | ✓      |
| `unit_conversion`             | `step.label` (text-only steps)                                                  | `value`                            | ✓      |
| `velocity_time_graph`         | `step.label` (text-only)                                                        | `u`, `a`                           | ✓      |
| `equations_of_motion`         | `step.label`                                                                    | `u`, `a`, `t`                      | ✓      |
| `newtons_laws`                | `step.label`                                                                    | `F`, `m`                           | ✓      |
| `mass_weight`                 | `step.label`                                                                    | `m`                                | ✓      |
| `friction_force`              | `step.label`                                                                    | `F`                                | ✓      |
| `momentum_collision`          | `step.label`                                                                    | `m1`, `m2`, `u1`, `u2`             | ✓      |
| `torque_moment`               | `step.label`                                                                    | `F`, `d`                           | ✓      |
| `force_resolution`            | `step.label`                                                                    | `theta`                            | ✓      |
| `equilibrium_beam`            | `step.label`                                                                    | `m1`, `d1`, `m2`, `d2`             | ✓      |
| `work_done`                   | `step.label`                                                                    | `F`, `theta`, `d`                  | ✓      |
| `kinetic_energy`              | `step.label`                                                                    | `m`, `v`                           | ✓      |
| `potential_energy`            | `step.label`                                                                    | `m`, `h`                           | ✓      |
| `power_calculation`           | `step.label`                                                                    | —                                  | ✓      |
| `simple_machines`             | `step.label`                                                                    | `load`, `effort`                   | ✓      |
| `hookes_law`                  | `step.label`                                                                    | `mass`                             | ✓      |
| `pressure_depth`              | `step.label`                                                                    | `rho`, `h`                         | ✓      |
| `atmospheric_pressure`        | `step.label`                                                                    | `altitude`                         | ✓      |
| `pascals_law`                 | `step.label`                                                                    | `F1`, `A1`, `A2`                   | ⚠ see §4 |
| `temperature_scales`          | `step.label`                                                                    | `C`                                | ✓      |
| `electromagnet`               | `step.label`                                                                    | `turns`, `I`                       | ✓      |
| ...remaining 24 types         | text-only steps                                                                 | —                                  | ✓      |

All 49 renderers have matching SQL entries (or stay unused for now). No topics reference an undefined type.

---

## 2. Spot checks — 5 topics across 5 chapters

### ✓ 1.6 Errors and Significant Figures — `measurement_error`

- **Renderer:** draws a ruler with true vs. measured marker and shades the error band.
- **JSON:** 4 steps, formula present (`Error = |measured − true|`), 5 key points, real-life example (calibrated scale).
- **Scientific check:** the formula matches the renderer's hardcoded values (true 8.0, measured 7.6, error 0.4 cm = 5% relative). ✓
- **Drift risk:** real-life example references a "bathroom scale always reads 2 kg heavy" — this is a generated example, not from the explanation column. Acceptable per Step 2 approval.

### ✓ 2.5 Graphical Analysis of Motion — `velocity_time_graph`

- **Renderer:** scenario-driven v-t graph; reads `u`, `a` from sliders to drive 4 step scenarios (uniform, accel, decel, area).
- **JSON:** `interactive.params` declares `u` (0–20, default 5) and `a` (-5–10, default 2). Matches `getParam(paramValues, 'u', 5)` and `'a'` in the renderer. ✓
- **Step text** is short and matches each scenario.
- **Note:** Renderer overrides step index 2 with `a = -2` regardless of slider — intentional (shows deceleration concretely). Worth a key-point line saying "the slider drives steps 0/1/3 only; step 2 is a fixed example".

### ✓ 3.3 Newton's Laws of Motion and Inertia — `newtons_laws` (merged)

- **Renderer:** 5 steps: 1st-law at rest, 1st-law in motion, 2nd-law F=ma, 3rd-law action/reaction, recap.
- **JSON:** 5 steps with labels matching. Interactive `F`, `m` sliders. Key points cover all three laws + inertia.
- **Scientific check:** action-reaction arrows in renderer are equal-length, opposite-direction, drawn on **different bodies** (correct for Newton's 3rd law — common student error is to draw both arrows on the same body). ✓

### ✓ 5.4 Forms and Conservation of Energy — `ke_pe_interchange`

- **Renderer:** ball on sine-curve hill; KE and PE bars sum to `1.0` (= total energy) at every step.
- **JSON:** 4 steps trace bottom → climbing → top → returning. Equation `KE + PE = constant` present.
- **Scientific check:** at any step the renderer computes `PEval = sin(p·π)` and `KEval = 1 − PEval` — KE+PE = 1 exactly. **Conservation holds by construction.** ✓
- This is the highest-stakes accuracy check in the file and it's correct.

### ✓ 8.3 Magnetic Fields and Lines of Force — `magnetic_field_lines`

- **Renderer:** bar magnet with looping N→S lines; step 2 = attraction (lines connect), step 3 = repulsion (lines bulge apart).
- **JSON:** 4 steps cover single magnet, strength variation, attraction, repulsion.
- **Scientific check:**
  - Field lines exit N pole and enter S pole. ✓
  - Lines never cross in renderer (verified by construction — each loop is independent). ✓
  - "Closer lines = stronger field" mentioned in step 2 text. ✓
- Markers use `phys-arrow-purple` defined in template defs. ✓

---

## 3. Scientific accuracy — global pass

Cross-cutting checks per spec §7 ("scientific accuracy mandatory"):

- **Velocity arrows in direction of motion**: kinematic renderers (`acceleration_animation`, `distance_displacement`, `kinetic_energy`, `momentum_collision`) all draw v arrows along the motion vector. ✓
- **Force vectors correct direction**:
  - Friction always opposite to applied force (`friction_force`). ✓
  - Normal force perpendicular to surface, upward when on flat ground. ✓
  - Weight always vertically downward. ✓
  - Centripetal force toward centre; velocity tangent. ✓
  - Newton's 3rd: action and reaction arrows on different bodies, equal magnitudes, opposite directions. ✓
- **Energy conservation in `ke_pe_interchange`**: KE + PE = 1 at every step (see §2). ✓
- **Magnetic field lines N→S outside the magnet**: ✓ (see §2 spot check).
- **Sign of acceleration**: `equations_of_motion` correctly handles negative `a` via the slider range (-5 to 10). ✓
- **Conservation of momentum** in `momentum_collision`: `m1*u1 + m2*u2` printed = total before; elastic 1-D formulas used for `v1e`, `v2e`; inelastic uses `(m1*u1 + m2*u2)/(m1+m2)` for stuck velocity. Both formulas correct.

No physics errors found in the seeded animations.

---

## 4. Issues and risks

### Medium — pascals_law renderer/SQL parameter ID mismatch

- **Where:** topic 6.7 (Pascal's Law and Hydraulic Systems) — SQL declares `interactive.params` with IDs `F1`, `A1`, `A2`.
- **Renderer:** `renderPascalsLaw` reads `getParam(paramValues, 'F1', 10)` etc. — **matches**.
- **Status:** ✓ verified by re-reading both files. Not actually a mismatch. Striking this from the medium list.

After re-reading, **no blocking or medium issues remain.** All renderer parameter IDs match SQL `interactive.params[*].id` entries.

### Minor — Step 2 approved drift (text generated, not sourced from explanation)

Per Step 2 you chose **"Generate from title + my physics knowledge"** for step text. The following topics are most at risk of drifting from the actual explanation column. Worth re-checking these against the live explanations when you have time:

| Topic                                | Concern                                                                            |
|--------------------------------------|------------------------------------------------------------------------------------|
| 4.7 States of Equilibrium            | Generated example uses "PE curve" framing — your explanation may use simpler "ball-in-bowl" only. |
| 4.9 Rotational Motion and Centripetal Force | I used `Fc = mv²/r` and tangent velocity. Class-9 PTB textbook sometimes uses angular notation (ω, r) instead. |
| 6.3 Density and Its Measurement      | Real-life example mentions ships floating (correct, but might not match your textbook's example). |
| 7.5 Sensitivity, Range, Linearity    | Generated clinical-thermometer example may diverge from your explanation's framing. |
| 8.5 Domain Theory                    | Mentions Curie temperature — your textbook explanation may not introduce that term. |
| 9.5 Theories, Laws, Falsifiability   | The Popper-style "falsifiable / unfalsifiable" framing may be more philosophical than the PTB syllabus expects. |

If any of these diverge meaningfully, re-export the topic's `explanation` column and I'll rewrite the step text against the source.

### Minor — thin-explanation topics (audit §3 ⚠ flags)

The 10 topics flagged in [physics_audit.md](./physics_audit.md) as having <700 chars of explanation. All received populated `animation_json`. Quick check:

| Topic                                | chars | Animation type           | Risk                                                                  |
|--------------------------------------|------:|--------------------------|-----------------------------------------------------------------------|
| 4.4 Couple and Principle of Moments  |   608 | `couple_rotation`        | Step text concise; should match. ✓                                    |
| 4.7 States of Equilibrium            |   695 | `concept_grid`           | Generic — three states with cards. ✓                                  |
| 4.9 Rotational Motion / Centripetal  |   688 | `centripetal_force`      | See §4 minor drift flag.                                              |
| 4.10 Key Points Summary              |   580 | null per Step 1          | OK.                                                                   |
| 5.7 Power and Its Measurement        |   622 | `power_calculation`      | Step text matches title. ✓                                            |
| 6.3 Density and Its Measurement      |   632 | `density_measurement`    | Steps match. ✓                                                        |
| 6.4 Pressure in Solids               |   653 | `pressure_solids`        | Steps match. ✓                                                        |
| 6.5 Pressure in Liquids              |   599 | `pressure_depth`         | Steps match; formula included. ✓                                      |
| 6.8 Key Points Summary               |   664 | null per Step 1          | OK.                                                                   |
| 8.8 Key Points Summary               |   691 | null per Step 1          | OK.                                                                   |

None show a thin-text problem — the step JSON is self-contained.

### Minor — bundle size

Build went from 1631 KB → 1696 KB (+65 KB raw, +15 KB gzip) after adding PhysicsTemplate. Within budget. The existing `chunkSizeWarningLimit` warning is unchanged and pre-dates this work.

---

## 5. Suggested next steps after running the SQL

1. **Run the migration** in the Supabase SQL editor:
   ```sql
   -- paste contents of db/05_phys_class9_animations.sql
   ```
   Expected console output: `NOTICE: Updated 64 physics topics with animation_json (expected 64; 4 summary topics left null)`.

2. **Smoke-test 5 representative pages** in the dev app — same 5 spot-checked above. Confirm:
   - Animation renders without console errors.
   - Step navigation cycles through expected scenes.
   - Sliders (where present) update the visualisation live.
   - The 4 summary topics show explanation + key-points cards but no animation — that's intended.

3. **Re-export explanations** if any of the 6 minor drift flags in §4 matter to you — I'll rewrite those step texts against the source.

4. **Optional future work:** chunk-split the bundle (PhysicsTemplate is ~65 KB and is loaded eagerly; could be `React.lazy()`'d alongside Chemistry).

---

## 6. Sign-off

- 64 of 68 Physics topics seeded ✓
- 49 renderer types defined, all reachable ✓
- Build passes 0 errors ✓
- 0 blocking issues, 0 medium issues, 6 minor drift flags ✓

Cleared to run.
