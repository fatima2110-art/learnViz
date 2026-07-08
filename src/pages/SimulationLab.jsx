import { Link, Navigate, useParams } from 'react-router-dom';
import { FlaskConical } from 'lucide-react';
import { cn } from '@/lib/cn';
import { DiffusionSimulation } from '@/simulations/DiffusionSimulation';
import { OsmosisSimulation } from '@/simulations/OsmosisSimulation';
import { TorqueSimulation } from '@/simulations/TorqueSimulation';

// Registry of available simulations. Adding a sim = one entry here plus its
// model + container under src/simulations/.
const SIMS = {
  diffusion: {
    title: 'Diffusion',
    description:
      "All particles start on the left. Watch them spread until both halves hold roughly the same number — that's diffusion. Raise the temperature and see how much faster they mix.",
    Component: DiffusionSimulation,
  },
  osmosis: {
    title: 'Osmosis',
    description:
      'A semi-permeable membrane lets water through its pores but traps the larger solute. Solute blocks the pores from its own side, so water drifts toward the saltier half. Move the solute sliders and watch the balance shift.',
    Component: OsmosisSimulation,
  },
  torque: {
    title: 'Torque',
    description:
      'A lever turns around a pivot. The turning effect (torque) is Force × Moment arm — increase either slider and the lever visibly rotates faster. This is a live simulation: the motion comes from the values, not a pre-recorded clip.',
    Component: TorqueSimulation,
  },
};

export default function SimulationLab() {
  const { simId } = useParams();
  const sim = SIMS[simId];
  if (!sim) return <Navigate to="/sim/diffusion" replace />;

  return (
    <div className="min-h-screen bg-canvas px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-ink-muted shadow-soft">
              <FlaskConical className="h-3.5 w-3.5 text-accent" />
              Simulation Lab
            </div>
            {Object.entries(SIMS).map(([id, s]) => (
              <Link
                key={id}
                to={`/sim/${id}`}
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-medium transition-colors',
                  id === simId
                    ? 'bg-accent text-white shadow-soft'
                    : 'border border-border bg-surface text-ink-muted hover:text-ink',
                )}
              >
                {s.title}
              </Link>
            ))}
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
            {sim.title}
          </h1>
          <p className="mt-2 max-w-2xl text-ink-muted">{sim.description}</p>
        </header>
        {/* key remounts the container on switch so each sim gets a fresh model */}
        <sim.Component key={simId} />
      </div>
    </div>
  );
}
