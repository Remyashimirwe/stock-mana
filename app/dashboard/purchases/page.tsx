import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DataCard, EmptyState, formatMoney, SectionPage } from '../section-page';

export default async function PurchasesPage() {
  await requireRole(['ADMIN', 'MANAGER']);
  const purchases = await prisma.purchase.findMany({
    orderBy: { createdAt: 'desc' },
    take: 80,
    include: { supplier: true, _count: { select: { items: true } } },
  });

  return (
    <SectionPage title="Purchases" description="Track supplier orders, receipt status, and purchase totals.">
      <DataCard title="Supplier Orders" description={`${purchases.length} purchases shown`}>
        {purchases.length === 0 ? (
          <EmptyState label="No purchases found." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="py-3 pr-4">Order</th>
                  <th className="py-3 pr-4">Supplier</th>
                  <th className="py-3 pr-4">Items</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map((purchase) => (
                  <tr key={purchase.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-4 font-semibold">{purchase.orderNumber}</td>
                    <td className="py-3 pr-4 text-slate-600">{purchase.supplier.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{purchase._count.items}</td>
                    <td className="py-3 pr-4">
                      <span className={purchase.receivedAt ? 'badge badge-success' : 'badge badge-warning'}>
                        {purchase.receivedAt ? 'Received' : 'Pending'}
                      </span>
                    </td>
                    <td className="py-3 font-semibold">{formatMoney(purchase.total)}</td>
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
