// One-off audit: pulls every Class 9 Biology topic and writes docs/biology_audit.md.
//
// Run with:
//   node --env-file=.env scripts/audit-biology.mjs
//
// Read-only against Supabase via the anon key (allowed by the public-read
// policies on subjects/chapters/topics).

import { createClient } from '@supabase/supabase-js';
import { writeFile, mkdir } from 'node:fs/promises';

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error(
    '[audit-biology] Missing env vars. Run with:\n  node --env-file=.env scripts/audit-biology.mjs',
  );
  process.exit(1);
}

const sb = createClient(url, key, { auth: { persistSession: false } });

function escapeCell(s) {
  return String(s ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n+/g, ' ')
    .trim();
}

async function main() {
  // 1. Locate the Biology subject for Class 9.
  const { data: subject, error: sErr } = await sb
    .from('subjects')
    .select('id, name, class_level')
    .eq('name', 'Biology')
    .eq('class_level', 9)
    .maybeSingle();

  if (sErr) throw new Error(`subjects lookup failed: ${sErr.message}`);
  if (!subject) {
    throw new Error(
      'No Class 9 Biology subject row in public.subjects. Seed it first.',
    );
  }

  // 2. All chapters under that subject, ordered.
  const { data: chapters, error: cErr } = await sb
    .from('chapters')
    .select('id, title, order_index')
    .eq('subject_id', subject.id)
    .order('order_index', { ascending: true });

  if (cErr) throw new Error(`chapters lookup failed: ${cErr.message}`);

  const chapterById = new Map(chapters.map((c) => [c.id, c]));
  const chapterIds = chapters.map((c) => c.id);

  // 3. All topics under those chapters.
  const { data: topics, error: tErr } = await sb
    .from('topics')
    .select('id, chapter_id, title, explanation, order_index')
    .in('chapter_id', chapterIds);

  if (tErr) throw new Error(`topics lookup failed: ${tErr.message}`);

  // Stable sort: chapter order_index, then topic order_index, then title.
  topics.sort((a, b) => {
    const ca = chapterById.get(a.chapter_id);
    const cb = chapterById.get(b.chapter_id);
    if (ca.order_index !== cb.order_index) return ca.order_index - cb.order_index;
    if (a.order_index !== b.order_index) return a.order_index - b.order_index;
    return a.title.localeCompare(b.title);
  });

  // 4. Stats.
  const total = topics.length;
  const lengths = topics.map((t) => (t.explanation ?? '').length);
  const avg = total ? Math.round(lengths.reduce((a, b) => a + b, 0) / total) : 0;
  const min = total ? Math.min(...lengths) : 0;
  const max = total ? Math.max(...lengths) : 0;
  const thinCount = lengths.filter((l) => l < 400).length;

  const chapterCounts = new Map();
  for (const t of topics) {
    const ch = chapterById.get(t.chapter_id);
    chapterCounts.set(ch.order_index, (chapterCounts.get(ch.order_index) ?? 0) + 1);
  }

  // 5. Render markdown.
  const lines = [];
  lines.push('# Class 9 Biology — Topic Audit');
  lines.push('');
  lines.push(`_Generated: ${new Date().toISOString()}_`);
  lines.push('');
  lines.push('## Summary');
  lines.push('');
  lines.push(`- **Total topics:** ${total}`);
  lines.push(`- **Total chapters:** ${chapters.length}`);
  lines.push(`- **Explanation length:** avg ${avg} chars · min ${min} · max ${max}`);
  lines.push(`- **Thin topics (< 400 chars, need review):** ${thinCount}`);
  lines.push('');
  lines.push('### Topics per chapter');
  lines.push('');
  lines.push('| Ch # | Chapter | Topic count |');
  lines.push('|------|---------|-------------|');
  for (const c of chapters) {
    lines.push(`| ${c.order_index} | ${escapeCell(c.title)} | ${chapterCounts.get(c.order_index) ?? 0} |`);
  }
  lines.push('');
  lines.push('## Topic detail');
  lines.push('');
  lines.push(
    '| Ch # | Chapter | Topic | UUID | Length | Preview (first 250 chars) | Flag |',
  );
  lines.push(
    '|------|---------|-------|------|--------|---------------------------|------|',
  );

  for (const t of topics) {
    const ch = chapterById.get(t.chapter_id);
    const exp = t.explanation ?? '';
    const len = exp.length;
    const previewRaw = exp.slice(0, 250) + (len > 250 ? '…' : '');
    const preview = escapeCell(previewRaw);
    const flag = len < 400 ? '**THIN — needs review**' : '';
    lines.push(
      `| ${ch.order_index} | ${escapeCell(ch.title)} | ${escapeCell(t.title)} | \`${t.id}\` | ${len} | ${preview} | ${flag} |`,
    );
  }
  lines.push('');

  const md = lines.join('\n');
  await mkdir('docs', { recursive: true });
  await writeFile('docs/biology_audit.md', md, 'utf8');
  console.log(`[audit-biology] Wrote docs/biology_audit.md`);
  console.log(
    `  ${total} topics across ${chapters.length} chapters · avg ${avg} chars · ${thinCount} thin`,
  );
}

main().catch((e) => {
  console.error('[audit-biology] FAILED:', e.message ?? e);
  process.exit(1);
});
