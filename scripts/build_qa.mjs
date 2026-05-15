// Produces docs/chem_class9_qa.md by re-importing the same PAYLOADS shape from
// build_migration.mjs (via dynamic import).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Re-read the migration script source and pull the PAYLOADS literal — simpler
// than refactoring to a shared module given the migration script is the
// authoritative source of payload content.
const migSrc = fs.readFileSync(path.join(__dirname, 'build_migration.mjs'), 'utf8');
// Extract: text between `const P = {` and matching closing `};` followed by build SQL header.
const startTok = 'const P = {';
const endTok = '\n};\n\n// ------';
const start = migSrc.indexOf(startTok);
const end = migSrc.indexOf(endTok, start);
if (start < 0 || end < 0) throw new Error('Could not locate PAYLOADS block in build_migration.mjs');
const literal = migSrc.slice(start + startTok.length, end);
// Re-evaluate. Safe: this is local code we authored. Inject D so duration
// constants resolve.
const D = { short: 3000, med: 3500, long: 4000, xlong: 4500 };
// eslint-disable-next-line no-new-func
const P = new Function('D', `return {${literal}}`)(D);

const topics = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'topics_raw.json'), 'utf8'));
const chapters = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'chapters_raw.json'), 'utf8'));
const chByOrder = new Map();
chapters.forEach((c) => chByOrder.set(c.id, c));

topics.sort((a, b) => {
  const ca = chByOrder.get(a.chapter_id).order_index;
  const cb = chByOrder.get(b.chapter_id).order_index;
  if (ca !== cb) return ca - cb;
  return a.order_index - b.order_index;
});

const out = [];
out.push('# Class 9 Chemistry — QA checklist\n');
out.push('Generated from `scripts/build_qa.mjs`. One row per topic, mirroring the payload in `db/04_chem_class9_animations.sql`.\n');
out.push('| Ch | Topic | Type | Step labels | Formula? | Interactive? | Notes |');
out.push('|---|---|---|---|---|---|---|');

const review = [];

topics.forEach((t) => {
  const ch = chByOrder.get(t.chapter_id);
  const p = P[t.title];
  if (!p) {
    review.push(`- **Ch ${ch.order_index}.${t.order_index} ${t.title}** — MISSING from PAYLOADS (script bug).`);
    return;
  }
  const type = p.type === null ? '— (no animation)' : '`' + p.type + '`';
  const stepLabels = p.steps ? p.steps.map((s) => s.label).join(' → ') : '—';
  const formula = p.formula ? '✓' : '';
  const interactive = p.interactive ? '✓' : '';
  let notes = '';
  if (p.type === null) {
    notes = 'No §4 fit — ships with key_points + real-life only';
    review.push(`- **Ch ${ch.order_index}.${t.order_index} ${t.title}** — ships without animation. Three Ch 12/13 topics fall here: tabular data, observation practice, and qualitative/quantitative distinction don\'t map cleanly to any visual animation.`);
  }
  // Flag any topic where content was thin (< 500 chars explanation) so user knows to double-check.
  if (t.explanation.length < 500) {
    notes = notes ? notes + '; explanation < 500 chars' : 'explanation < 500 chars — verify facts';
  }
  out.push(`| ${ch.order_index} | ${t.title} | ${type} | ${stepLabels} | ${formula} | ${interactive} | ${notes} |`);
});

out.push('');
out.push('## Needs review\n');
out.push(review.length === 0 ? 'No outstanding issues.' : review.join('\n'));
out.push('');
out.push('## Summary');
const withAnim = topics.filter((t) => P[t.title] && P[t.title].type !== null).length;
const withoutAnim = topics.filter((t) => P[t.title] && P[t.title].type === null).length;
const withFormula = topics.filter((t) => P[t.title] && P[t.title].formula).length;
const withInteractive = topics.filter((t) => P[t.title] && P[t.title].interactive).length;
out.push(`- **${topics.length}** topics total`);
out.push(`- **${withAnim}** have a full animation (type + steps + key_points + real_life)`);
out.push(`- **${withoutAnim}** ship without animation (key_points + real_life only)`);
out.push(`- **${withFormula}** include a \`formula\` block`);
out.push(`- **${withInteractive}** include interactive sliders`);
out.push('');

fs.writeFileSync(path.join(__dirname, '..', 'docs', 'chem_class9_qa.md'), out.join('\n'));
console.log('Wrote docs/chem_class9_qa.md');
console.log('Topics:', topics.length, 'with animation:', withAnim, 'without:', withoutAnim);
