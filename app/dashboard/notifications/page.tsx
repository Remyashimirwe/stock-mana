import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DataCard, EmptyState, SectionPage } from '../section-page';

export default async function NotificationsPage() {
  const user = await requireUser();
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return (
    <SectionPage title="Notifications" description="All alerts and system messages for your account.">
      <DataCard title="Notification Center">
        {notifications.length === 0 ? (
          <EmptyState label="You do not have notifications yet." />
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div key={notification.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold">{notification.title}</p>
                    <p className="mt-1 text-sm text-slate-600">{notification.message}</p>
                  </div>
                  <span className={notification.readAt ? 'badge bg-slate-100 text-slate-600' : 'badge badge-warning'}>
                    {notification.readAt ? 'Read' : 'Unread'}
                  </span>
                </div>
                <p className="mt-3 text-xs text-slate-500">{notification.createdAt.toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </SectionPage>
  );
}
