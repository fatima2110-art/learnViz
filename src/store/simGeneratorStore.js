// ============================================================================
// store/simGeneratorStore.js
// ----------------------------------------------------------------------------
// Persistent state for the admin AI Simulation Generator. This is a module-level
// Zustand store (same pattern as authStore / toastStore), so the form inputs AND
// the generated/unsaved HTML survive route changes and component unmounts — an
// unsaved simulation is never lost when the admin navigates away and back.
//
// State is cleared ONLY explicitly (Start new / after Save) — never on mount.
// ============================================================================

import { create } from 'zustand';

const initialState = {
  classLevel: '',
  subjectId: '',
  chapterId: '',
  topicId: '',
  details: '',
  customPrompt: '',
  imageBase64: null,
  imageName: '',
  generatedHtml: '',
  baselineHtml: '', // last saved/loaded HTML — used to detect unsaved changes (isDirty)
  generatedDescription: '', // text extracted from the model's <div id="visiolab-description">
  baselineDescription: '', // last saved/loaded description — mirrors baselineHtml
  savedId: null, // set after a Save/load, so a subsequent Save updates that row (loaded-from-saved marker)
  loadedTopicLabel: '', // topic title when opened from a saved row, for the "Editing saved" badge
  modelUrl: '', // URL of a GLB model for 3D simulations
  llmModel: '', // '' = server default (Qwen3.7 Plus); or an explicit Fireworks model path (e.g. GLM-5.2)
};

export const useSimGeneratorStore = create((set) => ({
  ...initialState,
  set: (patch) => set(patch),
  reset: () => set({ ...initialState }),
}));