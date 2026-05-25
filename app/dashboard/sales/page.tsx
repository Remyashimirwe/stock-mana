import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DataCard, EmptyState, formatMoney, SectionPage } from '../section-page';

export default async function SalesPage() {
  const user = await requireRole(['ADMIN', 'MANAGER', 'STAFF']);
  const sales = await prisma.sale.findMany({
    where: user.role === 'STAFF' ? { cashierId: user.id } : undefined,
    orderBy: { createdAt: 'desc' },
    take: 80,
    include: { cashier: true, customer: true, _count: { select: { items: true } } },
  });

  return (
    <SectionPage title="Sales" description="Review invoices, payment status, cashier activity, and totals.">
      <DataCard title="Recent Sales" description={`${sales.length} sales shown`}>
        {sales.length === 0 ? (
          <EmptyState label="No sales found." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="py-3 pr-4">Invoice</th>
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Cashier</th>
                  <th className="py-3 pr-4">Items</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => (
                  <tr key={sale.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-4 font-semibold">{sale.invoiceNumber}</td>
                    <td className="py-3 pr-4 text-slate-600">{sale.customer?.name ?? 'Walk-in'}</td>
                    <td className="py-3 pr-4 text-slate-600">{sale.cashier.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{sale._count.items}</td>
                    <td className="py-3 pr-4"><span className="badge badge-success">{sale.status}</span></td>
                    <td className="py-3 font-semibold">{formatMoney(sale.total)}</td>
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
