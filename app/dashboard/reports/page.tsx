import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DataCard, formatMoney, SectionPage } from '../section-page';

export default async function ReportsPage() {
  await requireRole(['ADMIN', 'MANAGER']);
  const [products, sales, purchases, lowStock] = await Promise.all([
    prisma.product.count(),
    prisma.sale.findMany({ select: { total: true } }),
    prisma.purchase.findMany({ select: { total: true } }),
    prisma.product.count({ where: { quantity: { lte: 5 } } }),
  ]);
  const revenue = sales.reduce((sum, sale) => sum + Number(sale.total), 0);
  const spending = purchases.reduce((sum, purchase) => sum + Number(purchase.total), 0);

  return (
    <SectionPage title="Reports" description="High-level totals for inventory, sales, purchasing, and stock health.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DataCard title="Products"><p className="text-3xl font-bold">{products}</p></DataCard>
        <DataCard title="Revenue"><p className="text-3xl font-bold">{formatMoney(revenue)}</p></DataCard>
        <DataCard title="Purchases"><p className="text-3xl font-bold">{formatMoney(spending)}</p></DataCard>
        <DataCard title="Low Stock"><p className="text-3xl font-bold">{lowStock}</p></DataCard>
      </div>
    </SectionPage>
  );
}
