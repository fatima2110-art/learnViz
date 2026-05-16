// Verifies that db/04_chem_class9_animations.sql has been applied successfully.
// Reads via the public anon key (the topics_public RLS policy allows SELECT).
// Run AFTER applying the migration in the Supabase SQL Editor.

import fs from 'node:fs';

const envText = fs.readFileSync('./.env', 'utf8');
const SUPABASE_URL = envText.match(/VITE_SUPABASE_URL=(.+)/)[1].trim();
const SUPABASE_KEY = envText.match(/VITE_SUPABASE_ANON_KEY=(.+)/)[1].trim();
const HEADERS = { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` };

// Look up Chemistry / Class 9 subject.
const subjRes = await fetch(
  `${SUPABASE_URL}/rest/v1/subjects?select=id&name=eq.Chemistry&class_level=eq.9`,
  { headers: HEADERS },
);
const [subj] = await subjRes.json();
if (!subj) {
  console.error('Could not find Chemistry/Class 9 subject');
  process.exit(1);
}

// Pull chapters then topics, like the audit script.
const chRes = await fetch(
  `${SUPABASE_URL}/rest/v1/chapters?select=id&subject_id=eq.${subj.id}`,
  { headers: HEADERS },
);
const chapters = await chRes.json();
const chapterIds = chapters.map((c) => c.id).join(',');

const topRes = await fetch(
  `${SUPABASE_URL}/rest/v1/topics?select=id,title,animation_type,animation_json&chapter_id=in.(${chapterIds})`,
  { headers: HEADERS },
);
const topics = await topRes.json();

const total = topics.length;
const withAnimJson = topics.filter((t) => t.animation_json !== null).length;
const withAnimType = topics.filter((t) => t.animation_type === 'chemistry').length;

console.log('=== Migration verification ===');
console.log(`Total Class 9 Chemistry topics: ${total}`);
console.log(`Topics with non-null animation_json: ${withAnimJson} (expected 82)`);
console.log(`Topics with animation_type='chemistry': ${withAnimType} (expected 82)`);

if (withAnimJson !== 82 || withAnimType !== 82) {
  console.error('MISMATCH — migration did not apply cleanly.');
  process.exit(2);
}

// Spot-check 5 random topics — print their type, # steps, and whether they
// carry the new optional fields.
console.log('\n=== Spot check (5 random topics) ===');
const sample = [...topics].sort(() => Math.random() - 0.5).slice(0, 5);
for (const t of sample) {
  const j = t.animation_json;
  console.log(
    `- ${t.title}\n    type=${j.type ?? '—'}  steps=${j.steps?.length ?? 0}` +
      `  formula=${j.formula ? 'yes' : 'no'}  key_points=${j.key_points?.length ?? 0}` +
      `  interactive=${j.interactive?.params?.length ?? 0}`,
  );
}

console.log('\nVerification OK ✓');
