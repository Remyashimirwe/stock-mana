import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DataCard, EmptyState, SectionPage } from '../section-page';

export default async function UsersPage() {
  await requireRole(['ADMIN']);
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });

  return (
    <SectionPage title="Users" description="Manage team members and their access roles.">
      <DataCard title="Team Members">
        {users.length === 0 ? (
          <EmptyState label="No users found." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((teamUser) => (
                  <tr key={teamUser.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-4 font-semibold">{teamUser.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{teamUser.email}</td>
                    <td className="py-3 pr-4"><span className="badge bg-slate-100 text-slate-700">{teamUser.role}</span></td>
                    <td className="py-3 text-slate-600">{teamUser.createdAt.toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DataCard>
    </SectionPage>
  );
}
