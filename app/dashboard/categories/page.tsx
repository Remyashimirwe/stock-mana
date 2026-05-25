import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DataCard, EmptyState, SectionPage } from '../section-page';

export default async function CategoriesPage() {
  await requireRole(['ADMIN', 'MANAGER']);
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { products: true } } } });

  return (
    <SectionPage title="Categories" description="Organize products into clear inventory groups.">
      <DataCard title="All Categories">
        {categories.length === 0 ? <EmptyState label="No categories found." /> : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <div key={category.id} className="rounded-lg border border-slate-200 p-4">
                <p className="font-semibold">{category.name}</p>
                <p className="text-sm text-slate-500">{category._count.products} products</p>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </SectionPage>
  );
}
