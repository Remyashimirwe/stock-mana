import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DataCard, EmptyState, SectionPage } from '../section-page';

export default async function AuditLogsPage() {
  await requireRole(['ADMIN']);
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { user: true },
  });

  return (
    <SectionPage title="Audit Logs" description="Trace important system activity and data changes.">
      <DataCard title="Recent Activity">
        {logs.length === 0 ? (
          <EmptyState label="No audit logs found." />
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <div key={log.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-semibold">{log.action}</p>
                  <p className="text-xs text-slate-500">{log.createdAt.toLocaleString()}</p>
                </div>
                <p className="mt-1 text-sm text-slate-600">{log.detail ?? `${log.entity} ${log.entityId ?? ''}`}</p>
                <p className="mt-2 text-xs font-semibold text-slate-500">By {log.user.name}</p>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </SectionPage>
  );
}
