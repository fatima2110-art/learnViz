import { ChemistryTemplate } from './templates/ChemistryTemplate';
import { MathTemplate }      from './templates/MathTemplate';
import { PhysicsTemplate }   from './templates/PhysicsTemplate';
import { BiologyTemplate }   from './templates/BiologyTemplate';
import { GenericTemplate }   from './templates/GenericTemplate';

const CHEMISTRY_TYPES = new Set(['combustion_reaction', 'acid_base', 'displacement']);
const MATH_TYPES      = new Set(['geometric_proof', 'algebra_step', 'graph_plot']);
const PHYSICS_TYPES   = new Set(['force_simulation', 'wave_motion', 'circuit']);
const BIOLOGY_TYPES   = new Set(['cell_process', 'organ_system', 'life_cycle']);

/**
 * Routes an animation JSON payload to the correct template component based on
 * the `type` field. Falls back to GenericTemplate for unknown types.
 *
 * Props forwarded to every template:
 *   data        — full animationJson object
 *   playState   — 'playing' | 'paused' | 'idle'
 *   currentStep — 0-indexed step number
 *   onStepChange — callback(newStep: number)
 */
export function TemplateSelector({ data, playState, currentStep, onStepChange }) {
  const type = data?.type ?? '';
  const props = { data, playState, currentStep, onStepChange };

  if (CHEMISTRY_TYPES.has(type)) return <ChemistryTemplate {...props} />;
  if (MATH_TYPES.has(type))      return <MathTemplate      {...props} />;
  if (PHYSICS_TYPES.has(type))   return <PhysicsTemplate   {...props} />;
  if (BIOLOGY_TYPES.has(type))   return <BiologyTemplate   {...props} />;
  return <GenericTemplate {...props} />;
}

export default TemplateSelector;
