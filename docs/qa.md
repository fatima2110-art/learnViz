# Class 9 Chemistry — animation_json QA report

Generated after Step 5 migration was applied manually in the Supabase SQL Editor.

## Migration verification (automated)

Output from `node scripts/verify_migration.mjs` (reads via anon key):

```
=== Migration verification ===
Total Class 9 Chemistry topics: 82
Topics with non-null animation_json: 82 (expected 82)
Topics with animation_type='chemistry': 82 (expected 82)

=== Spot check (5 random topics) ===
- Fundamental States of Matter
    type=states_particles  steps=4  formula=yes  key_points=5  interactive=1
- Air Pollutants: CO and CO2
    type=greenhouse_effect  steps=3  formula=no  key_points=5  interactive=1
- Neutralization Reactions
    type=neutralization  steps=3  formula=yes  key_points=5  interactive=0
- Introduction to Group Trends
    type=periodic_trend  steps=3  formula=no  key_points=5  interactive=1
- Organizing Data into Tables
    type=—  steps=0  formula=no  key_points=5  interactive=0   ← NO_FIT row, only key_points

Verification OK ✓
```

The 4th line confirms the NO_FIT path works: topic has no `type` and 0 `steps`, so the AnimationPlayer renders its empty state ("Animation coming soon"); TopicView still shows the key_points cards.

## In-app spot check (manual — 5 topics, 5 chapters, 5 feature combinations)

Run `npm run dev`, sign in, and walk through these 5 topics. For each, verify the 5 checkboxes below.

| # | Chapter | Topic | type | Features to verify |
|---|---|---|---|---|
| 1 | Ch 2 Atomic Structure | **Bohr's Atomic Model** | `bohr_model` | interactive slider drives the excited-shell electron; photon emission on step 2 |
| 2 | Ch 3 Chemical Bonding | **Ionic Bond** | `ionic_bond` | equation header (`Na + Cl → Na⁺ + Cl⁻ → NaCl`); 3-step Na/Cl/lattice animation; formula symbols list |
| 3 | Ch 5 Energetics | **Activation Energy and Transition State** | `energy_diagram` | interactive `activation_energy` slider drives hump height; ΔH labels |
| 4 | Ch 7 Acid Base | **Indicators and Uses of Acids** | `indicator_change` | interactive pH slider drives all 3 indicator tubes simultaneously |
| 5 | Ch 9 Group Properties | **Transition Elements** | `group_properties` + `group:"d"` | d-block variant shows Fe, Cu, Zn, Ag, Au (validates Step 3 renderer change) |

### Per-topic checklist

For each of the 5 topics, verify:

- [ ] Animation plays (auto-advance through steps; pause/restart controls work)
- [ ] **Formula box** renders if the topic has `formula.expression` (golden amber-themed box above the player)
- [ ] **Real-life example** callout appears below the player (Lightbulb icon, single sentence)
- [ ] **Key points** grid renders (4–6 numbered cards in 1–3 column layout)
- [ ] **Mark as Complete** button works (state persists after page refresh)

Plus the topic-specific feature noted in the table.

## Known limitations (carried forward from Step 3 audit)

1. **`renderStatesParticles`** — T slider drives panel emphasis (<0 → solid, 0–99 → liquid, ≥100 → gas) per Step 3 edit, but panels are still drawn side-by-side. A true T-driven morph would need a bigger refactor.
2. **Single-value sliders** — Topics like *Group 1: The Alkali Metals* set `interactive.params: [{id:'group', min:1, max:1, default:1}]` which renders a cosmetic, inert slider. Works but ugly. Could be replaced by moving `group` to a top-level field (same pattern used for Transition Elements in Step 5).
3. **3 NO_FIT topics** — *Qualitative and Quantitative Observations* (Ch 12.2), *Organizing Data into Tables* (Ch 12.4), *Observation and Data Recording* (Ch 13.6). Animation player shows empty state; only the explanation + key_points render. Decision per §9: ship without animation rather than fabricate.
4. **Existing file** `db/04_chem_class9_animations.sql` is still present alongside the new `db/04_chem_animations.sql`. Identical except for the 1-line `"group":"d"` addition. Safe to delete the older file once the new one has been confirmed live.

## QA outcome

- **Automated:** ✅ 82/82 topics populated, animation_type set, NO_FIT topics correctly empty
- **In-app:** pending (manual)
