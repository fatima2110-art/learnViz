// One-off triage: scans Class 9 Biology topics for exact duplicate titles,
// near-duplicate titles (Levenshtein similarity > 0.8 within the same chapter),
// and test/placeholder/empty explanations. Writes docs/biology_duplicate_check.md.
//
// Run with:
//   node --env-file=.env scripts/check-biology-duplicates.mjs

import { createClient } from '@supabase/supabase-js';
import { writeFile, mkdir } from 'node:fs/promises';

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error(
    '[check-biology-duplicates] Missing env. Run with:\n  node --env-file=.env scripts/check-biology-duplicates.mjs',
  );
  process.exit(1);
}

const sb = createClient(url, key, { auth: { persistSession: false } });

// ────────── helpers ──────────

function esc(s) {
  return String(s ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n+/g, ' ')
    .trim();
}

function normalize(s) {
  return String(s ?? '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = new Array(n + 1);
  let cur = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[n];
}

function similarity(a, b) {
  const A = normalize(a);
  const B = normalize(b);
  const max = Math.max(A.length, B.length);
  if (max === 0) return 1;
  return 1 - levenshtein(A, B) / max;
}

// Regex set tightened to avoid false positives — words like "test" appear
// legitimately in scientific writing (hypothesis testing, blood test). We only
// flag patterns that almost never occur in real PTB curriculum content.
const TEST_PATTERNS = [
  { name: 'lorem ipsum',         re: /\blorem\s+ipsum\b/i },
  { name: 'standalone "test"',   re: /^\s*test(\s+(content|data|seed|entry|topic|stuff|123)?)?\s*$/im },
  { name: '"this is a test"',    re: /\bthis\s+is\s+(?:a\s+|just\s+a\s+)?test\b/i },
  { name: 'dev marker',          re: /\b(?:TODO_REPLACE|REPLACE_ME|FIXME|XXX{2,}|asdfgh|qwertyu)\b/i },
  { name: '"placeholder" copy',  re: /\b(placeholder\s+(content|text|paragraph)|sample\s+text|draft\s+content|coming\s+soon|content\s+pending)\b/i },
  { name: '"foo bar"',           re: /\bfoo\s*bar\b/i },
];

function checkExplanation(text) {
  const flags = [];
  if (!text || text.trim().length === 0) {
    flags.push('empty');
    return flags;
  }
  if (text.trim().length < 100) {
    flags.push(`very short (${text.trim().length} chars)`);
  }
  for (const p of TEST_PATTERNS) {
    if (p.re.test(text)) flags.push(p.name);
  }
  return flags;
}

// Counts from the user's prompt brief, for delta analysis.
const PROMPT_COUNTS = { 1: 8, 2: 8, 3: 5, 4: 4, 5: 4, 6: 6, 7: 5, 8: 3, 9: 8, 10: 3, 11: 3 };

// ────────── main ──────────

async function main() {
  const { data: subject, error: sErr } = await sb
    .from('subjects')
    .select('id')
    .eq('name', 'Biology')
    .eq('class_level', 9)
    .maybeSingle();
  if (sErr || !subject) throw new Error('Biology subject not found');

  const { data: chapters, error: cErr } = await sb
    .from('chapters')
    .select('id, title, order_index')
    .eq('subject_id', subject.id)
    .order('order_index', { ascending: true });
  if (cErr) throw cErr;

  const chapterById = new Map(chapters.map((c) => [c.id, c]));
  const chapterIds = chapters.map((c) => c.id);

  const { data: topics, error: tErr } = await sb
    .from('topics')
    .select('id, chapter_id, title, explanation, order_index, created_at')
    .in('chapter_id', chapterIds);
  if (tErr) throw tErr;

  topics.sort((a, b) => {
    const ca = chapterById.get(a.chapter_id);
    const cb = chapterById.get(b.chapter_id);
    if (ca.order_index !== cb.order_index) return ca.order_index - cb.order_index;
    if (a.order_index !== b.order_index) return a.order_index - b.order_index;
    return a.title.localeCompare(b.title);
  });

  // 1. Exact duplicates by (chapter, normalized title)
  const exactDupes = [];
  const groups = new Map();
  for (const t of topics) {
    const key = `${t.chapter_id}|${normalize(t.title)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t);
  }
  for (const [, arr] of groups) {
    if (arr.length > 1) {
      const ch = chapterById.get(arr[0].chapter_id);
      exactDupes.push({ chapter: ch, title: arr[0].title, topics: arr });
    }
  }

  // 2. Suspiciously similar titles within same chapter (> 0.8 but not 1.0)
  const similarPairs = [];
  for (const ch of chapters) {
    const inCh = topics.filter((t) => t.chapter_id === ch.id);
    for (let i = 0; i < inCh.length; i++) {
      for (let j = i + 1; j < inCh.length; j++) {
        const sim = similarity(inCh[i].title, inCh[j].title);
        if (sim > 0.8 && sim < 1) {
          similarPairs.push({ chapter: ch, a: inCh[i], b: inCh[j], sim });
        }
      }
    }
  }
  similarPairs.sort((x, y) => y.sim - x.sim);

  // 3. Test-like explanations
  const testLike = [];
  for (const t of topics) {
    const flags = checkExplanation(t.explanation);
    if (flags.length) {
      testLike.push({ chapter: chapterById.get(t.chapter_id), topic: t, flags });
    }
  }

  // 4. Per-chapter delta vs prompt's expected count
  const dbCounts = {};
  for (const t of topics) {
    const ch = chapterById.get(t.chapter_id);
    dbCounts[ch.order_index] = (dbCounts[ch.order_index] ?? 0) + 1;
  }

  // ────────── render ──────────
  const out = [];
  out.push('# Class 9 Biology — Duplicate / Junk Check');
  out.push('');
  out.push(`_Generated: ${new Date().toISOString()}_`);
  out.push('');
  out.push('## Verdict');
  out.push('');
  out.push(`- **Exact duplicate titles within a chapter:** ${exactDupes.length}`);
  out.push(`- **Near-duplicate titles (Levenshtein similarity > 80%, same chapter):** ${similarPairs.length}`);
  out.push(`- **Test-like / empty / very-short explanations:** ${testLike.length}`);
  out.push(
    `- **Per-chapter overflow vs prompt brief:** see §4 (only chapters where DB count > prompt count are flagged)`,
  );
  out.push('');

  // §1
  out.push('## 1. Exact duplicate titles');
  out.push('');
  if (exactDupes.length === 0) {
    out.push('_None — every (chapter, title) pair is unique after normalization._');
  } else {
    out.push('| Chapter | Title | Duplicate UUIDs |');
    out.push('|---------|-------|-----------------|');
    for (const d of exactDupes) {
      const ids = d.topics.map((t) => `\`${t.id}\` (order ${t.order_index})`).join('<br>');
      out.push(`| ${d.chapter.order_index} · ${esc(d.chapter.title)} | ${esc(d.title)} | ${ids} |`);
    }
  }
  out.push('');

  // §2
  out.push('## 2. Near-duplicate titles (similarity > 80%, same chapter)');
  out.push('');
  if (similarPairs.length === 0) {
    out.push('_None._');
  } else {
    out.push('| Chapter | Title A | Title B | Similarity | UUID A | UUID B |');
    out.push('|---------|---------|---------|------------|--------|--------|');
    for (const p of similarPairs) {
      out.push(
        `| ${p.chapter.order_index} · ${esc(p.chapter.title)} | ${esc(p.a.title)} | ${esc(p.b.title)} | ${(p.sim * 100).toFixed(0)}% | \`${p.a.id}\` | \`${p.b.id}\` |`,
      );
    }
  }
  out.push('');

  // §3
  out.push('## 3. Test-like / empty / very-short explanations');
  out.push('');
  if (testLike.length === 0) {
    out.push(
      '_None — every topic has substantive explanation text and no test/placeholder strings._',
    );
  } else {
    out.push('| Chapter | Topic | UUID | Flags |');
    out.push('|---------|-------|------|-------|');
    for (const t of testLike) {
      out.push(
        `| ${t.chapter.order_index} · ${esc(t.chapter.title)} | ${esc(t.topic.title)} | \`${t.topic.id}\` | ${t.flags.join('; ')} |`,
      );
    }
  }
  out.push('');

  // §4
  out.push('## 4. Per-chapter delta vs prompt brief');
  out.push('');
  out.push('| Ch | Title | Prompt | DB | Δ |');
  out.push('|----|-------|--------|----|----|');
  for (const ch of chapters) {
    const p = PROMPT_COUNTS[ch.order_index];
    const d = dbCounts[ch.order_index] ?? 0;
    const delta = d - p;
    const sign = delta > 0 ? `**+${delta}**` : delta === 0 ? '0' : `**${delta}**`;
    out.push(`| ${ch.order_index} | ${esc(ch.title)} | ${p} | ${d} | ${sign} |`);
  }
  out.push('');

  // §5
  out.push('## 5. Topics in over-count chapters (full list to triage)');
  out.push('');
  out.push(
    "_I can't tell which specific topics are 'extras' without your original 57-topic list. Below is every topic in each chapter where the DB count exceeds the brief — eyeball these and tell me which ones are duplicates of intent or experimental seeds. Topics are listed in `order_index` then `created_at` order._",
  );
  out.push('');

  for (const ch of chapters) {
    const p = PROMPT_COUNTS[ch.order_index];
    const d = dbCounts[ch.order_index] ?? 0;
    if (d <= p) continue;

    out.push(`### Ch ${ch.order_index} — ${esc(ch.title)} _(prompt ${p} · db ${d} · overflow +${d - p})_`);
    out.push('');
    out.push('| order | Topic | UUID | Length | Created |');
    out.push('|-------|-------|------|--------|---------|');

    const inCh = topics
      .filter((t) => t.chapter_id === ch.id)
      .sort((a, b) => {
        if (a.order_index !== b.order_index) return a.order_index - b.order_index;
        return new Date(a.created_at) - new Date(b.created_at);
      });
    for (const t of inCh) {
      const created = (t.created_at ?? '').slice(0, 10);
      out.push(`| ${t.order_index} | ${esc(t.title)} | \`${t.id}\` | ${(t.explanation ?? '').length} | ${created} |`);
    }
    out.push('');
  }

  await mkdir('docs', { recursive: true });
  await writeFile('docs/biology_duplicate_check.md', out.join('\n'), 'utf8');
  console.log('[check-biology-duplicates] Wrote docs/biology_duplicate_check.md');
  console.log(
    `  exact dupes: ${exactDupes.length} · near-dupes: ${similarPairs.length} · test-like: ${testLike.length}`,
  );
}

main().catch((e) => {
  console.error('[check-biology-duplicates] FAILED:', e.message ?? e);
  process.exit(1);
});
