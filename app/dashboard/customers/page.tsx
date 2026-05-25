import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DataCard, EmptyState, formatMoney, SectionPage } from '../section-page';

export default async function CustomersPage() {
  await requireRole(['ADMIN', 'MANAGER', 'STAFF']);
  const customers = await prisma.customer.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { sales: true } } },
  });

  return (
    <SectionPage title="Customers" description="View customer profiles, sales counts, loyalty points, and balances.">
      <DataCard title="Customer Directory">
        {customers.length === 0 ? (
          <EmptyState label="No customers found." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Contact</th>
                  <th className="py-3 pr-4">Sales</th>
                  <th className="py-3 pr-4">Points</th>
                  <th className="py-3">Credit</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-4 font-semibold">{customer.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{customer.email ?? customer.phone ?? 'No contact'}</td>
                    <td className="py-3 pr-4 text-slate-600">{customer._count.sales}</td>
                    <td className="py-3 pr-4 text-slate-600">{customer.loyaltyPoints}</td>
                    <td className="py-3 font-semibold">{formatMoney(customer.creditBalance)}</td>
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
