import { requireRole } from '@/lib/auth';
import { DataCard, SectionPage } from '../section-page';

export default async function SettingsPage() {
  await requireRole(['ADMIN']);

  return (
    <SectionPage title="Settings" description="System preferences and administrative controls.">
      <DataCard title="Workspace Settings" description="Core settings page is ready for configuration controls.">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="font-semibold">Inventory Rules</p>
            <p className="mt-1 text-sm text-slate-500">Configure reorder thresholds and stock policies here.</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="font-semibold">Access Control</p>
            <p className="mt-1 text-sm text-slate-500">Manage role permissions and account security here.</p>
          </div>
        </div>
      </DataCard>
    </SectionPage>
  );
}
