import { ReactNode } from 'react';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';
import DashboardShell from './shell';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 6,
  });
  const unreadCount = notifications.filter((notification) => !notification.readAt).length;

  return (
    <DashboardShell user={user} notifications={notifications} unreadCount={unreadCount}>
      {children}
    </DashboardShell>
  );
}
