import { GenerateSimulation } from '@/components/admin/GenerateSimulation';

// Admin page host for the "Generate New Simulation" authoring flow. Rendered
// inside AdminLayout (super_admin only).
export default function GenerateSimulationPage() {
  return (
    <div className="p-6">
      <GenerateSimulation />
    </div>
  );
}
