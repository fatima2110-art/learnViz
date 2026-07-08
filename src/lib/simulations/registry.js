import { supabase } from '@/lib/supabase';

// registry — the union of simulations available to the platform, keyed by
// sim_key. Two sources:
//   • BUILT-IN: hand-written, code-imported sims (diffusion, osmosis). Trusted,
//     shipped in the bundle.
//   • GENERATED: rows in public.generated_sims — AI-authored, human-approved
//     model code that runs sandboxed in a Web Worker.
//
// The admin "Add Topic → Type: Simulation" dropdown reads loadSimRegistry() so
// generated sims appear automatically alongside built-ins the moment they're
// approved.

// Built-in sims that exist as code (see src/simulations/*Simulation.jsx).
export const BUILTIN_SIMS = {
  diffusion: { sim_key: 'diffusion', label: 'Diffusion', source: 'builtin' },
  osmosis: { sim_key: 'osmosis', label: 'Osmosis', source: 'builtin' },
  torque: { sim_key: 'torque', label: 'Torque', source: 'builtin' },
};

// Slugify a label into a candidate sim_key: lowercase, hyphenated, ascii.
export function slugify(label) {
  return String(label || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

// Load the merged registry. Built-ins first; generated rows layered on top
// (a generated sim may not reuse a built-in key — see isSimKeyTaken).
export async function loadSimRegistry() {
  const merged = { ...BUILTIN_SIMS };
  const { data, error } = await supabase
    .from('generated_sims')
    .select('sim_key, label, model_code, default_params, declared_invariants, draw_spec_version, version, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[registry] loadSimRegistry failed:', error.message);
    return { sims: Object.values(merged), error };
  }
  for (const row of data ?? []) {
    merged[row.sim_key] = { ...row, source: 'generated' };
  }
  return { sims: Object.values(merged), error: null };
}

// Is a sim_key already used by a built-in OR an existing generated row?
export async function isSimKeyTaken(simKey) {
  if (BUILTIN_SIMS[simKey]) return { taken: true, reason: 'builtin' };
  const { data, error } = await supabase
    .from('generated_sims')
    .select('sim_key', { head: false })
    .eq('sim_key', simKey)
    .maybeSingle();
  if (error) return { taken: false, error };
  return { taken: !!data, reason: data ? 'generated' : null };
}

// Persist an approved sim. Single source of truth: one row per sim_key. Uses
// the caller's session (RLS restricts writes to admins/super_admins).
export async function saveGeneratedSim({
  sim_key,
  label,
  model_code,
  default_params = {},
  declared_invariants = [],
  draw_spec_version = 1,
}) {
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData?.session?.user?.id ?? null;

  const { data, error } = await supabase
    .from('generated_sims')
    .insert({
      sim_key,
      label,
      model_code,
      default_params,
      declared_invariants,
      draw_spec_version,
      created_by: userId,
    })
    .select('sim_key')
    .single();

  if (error) return { error };
  return { sim_key: data.sim_key, error: null };
}

// Fetch all saved (generated) sims, newest first — for the management page.
export async function getGeneratedSims() {
  const { data, error } = await supabase
    .from('generated_sims')
    .select('sim_key, label, model_code, default_params, declared_invariants, draw_spec_version, version, created_at')
    .order('created_at', { ascending: false });
  return { data: data || [], error: error || null };
}

// Delete a saved sim. Also clears any topics that pointed at it so no lesson is
// left referencing a sim that no longer exists.
export async function deleteGeneratedSim(simKey) {
  await supabase
    .from('topics')
    .update({ sim_key: null, animation_type: 'generic' })
    .eq('sim_key', simKey);
  const { error } = await supabase.from('generated_sims').delete().eq('sim_key', simKey);
  return { error: error || null };
}

// Attach an approved sim to a topic so that topic plays this simulation. Sets
// animation_type = 'simulation' and topics.sim_key. (RLS restricts to admins.)
export async function linkTopicToSim(topicId, simKey) {
  const { error } = await supabase
    .from('topics')
    .update({ sim_key: simKey, animation_type: 'simulation' })
    .eq('id', topicId);
  return { error: error || null };
}
