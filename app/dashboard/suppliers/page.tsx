import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DataCard, EmptyState, formatMoney, SectionPage } from '../section-page';

export default async function SuppliersPage() {
  await requireRole(['ADMIN', 'MANAGER']);
  const suppliers = await prisma.supplier.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { products: true, purchases: true } } },
  });

  return (
    <SectionPage title="Suppliers" description="Monitor supplier contacts, balances, products, and orders.">
      <DataCard title="Supplier Directory">
        {suppliers.length === 0 ? (
          <EmptyState label="No suppliers found." />
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {suppliers.map((supplier) => (
              <div key={supplier.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{supplier.name}</p>
                    <p className="text-sm text-slate-500">{supplier.email ?? supplier.phone ?? 'No contact saved'}</p>
                  </div>
                  <span className="text-sm font-bold">{formatMoney(supplier.balance)}</span>
                </div>
                <p className="mt-3 text-xs text-slate-500">{supplier._count.products} products, {supplier._count.purchases} purchases</p>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </SectionPage>
  );
}
