import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DataCard, EmptyState, SectionPage } from '../section-page';

export default async function StockMovementsPage() {
  const user = await requireUser();
  const movements = await prisma.stockMovement.findMany({
    where: user.role === 'STAFF' || user.role === 'STOREKEEPER' ? { userId: user.id } : undefined,
    orderBy: { createdAt: 'desc' },
    take: 80,
    include: { product: true, user: true },
  });

  return (
    <SectionPage title="Stock Movements" description="Review inventory changes by product, user, and movement type.">
      <DataCard title="Recent Movements" description={`${movements.length} movements shown`}>
        {movements.length === 0 ? (
          <EmptyState label="No stock movements found." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="py-3 pr-4">Product</th>
                  <th className="py-3 pr-4">Type</th>
                  <th className="py-3 pr-4">Quantity</th>
                  <th className="py-3 pr-4">User</th>
                  <th className="py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {movements.map((movement) => (
                  <tr key={movement.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-4 font-semibold">{movement.product.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{movement.type}</td>
                    <td className="py-3 pr-4 font-semibold">{movement.quantity}</td>
                    <td className="py-3 pr-4 text-slate-600">{movement.user.name}</td>
                    <td className="py-3 text-slate-600">{movement.createdAt.toLocaleDateString()}</td>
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
