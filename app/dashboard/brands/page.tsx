import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DataCard, EmptyState, SectionPage } from '../section-page';

export default async function BrandsPage() {
  await requireRole(['ADMIN', 'MANAGER']);
  const brands = await prisma.brand.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { products: true } } } });

  return (
    <SectionPage title="Brands" description="Manage product brands and their inventory coverage.">
      <DataCard title="All Brands">
        {brands.length === 0 ? <EmptyState label="No brands found." /> : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {brands.map((brand) => (
              <div key={brand.id} className="rounded-lg border border-slate-200 p-4">
                <p className="font-semibold">{brand.name}</p>
                <p className="text-sm text-slate-500">{brand._count.products} products</p>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </SectionPage>
  );
}
