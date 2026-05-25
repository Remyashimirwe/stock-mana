import Link from 'next/link';
import { Barcode, Boxes, Download, PackagePlus, Search, Upload } from 'lucide-react';
import { requireRole } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DataCard, EmptyState, formatMoney, SectionPage } from '../section-page';
import { getProductDashboardStats } from '../utils';

function ProductMetric({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | number;
  detail: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-950">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </div>
  );
}

export default async function ProductsPage() {
  await requireRole(['ADMIN', 'MANAGER', 'STOREKEEPER']);
  const [products, productStats] = await Promise.all([
    prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { category: true, brand: true, supplier: true },
    }),
    getProductDashboardStats(),
  ]);

  return (
    <SectionPage title="Products" description="Inventory item control, product health, pricing, units, images, and barcodes.">
      <section className="rounded-lg bg-slate-950 p-5 text-white">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase text-emerald-300">Product mini dashboard</p>
            <h2 className="mt-2 text-2xl font-bold">Manage every inventory item from one focused workspace</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
              Add products, categorize stock, generate barcodes, upload product images, and track restock pressure before it becomes a sales problem.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Link href="/dashboard/products/add" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-emerald-500 px-4 text-sm font-bold text-slate-950 hover:bg-emerald-400">
              <PackagePlus size={16} />
              Add Product
            </Link>
            <Link href="/dashboard/products/barcodes" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-white px-4 text-sm font-bold text-slate-950 hover:bg-slate-100">
              <Barcode size={16} />
              Barcodes
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ProductMetric label="Total Products" value={productStats.totalProducts} detail={`${productStats.categories} categories`} />
        <ProductMetric label="Inventory Value" value={formatMoney(productStats.inventoryValue)} detail="Based on cost price and stock" />
        <ProductMetric label="Low Stock" value={productStats.lowStock} detail={`${productStats.restockNeeded} below reorder point`} />
        <ProductMetric label="Expiring Soon" value={productStats.expiringProducts} detail={`${productStats.brands} brands, ${productStats.suppliers} suppliers`} />
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <DataCard title="Product Actions" description="Common inventory workflows">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { href: '/dashboard/products/add', label: 'Add Product', icon: <PackagePlus size={18} /> },
              { href: '/dashboard/products/all', label: 'All Products', icon: <Boxes size={18} /> },
              { href: '/dashboard/products/units', label: 'Product Units', icon: <Boxes size={18} /> },
              { href: '/dashboard/products/barcodes', label: 'Barcode Generator', icon: <Barcode size={18} /> },
              { href: '/dashboard/products/import', label: 'Import Products', icon: <Upload size={18} /> },
              { href: '/dashboard/products/export', label: 'Export Products', icon: <Download size={18} /> },
            ].map((action) => (
              <Link key={action.href} href={action.href} className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 font-semibold hover:border-emerald-200 hover:bg-emerald-50">
                <span className="text-emerald-700">{action.icon}</span>
                {action.label}
              </Link>
            ))}
          </div>
        </DataCard>

        <DataCard title="Search & Filters" description="Prepared controls for fast product lookup">
          <div className="grid gap-3 md:grid-cols-[1fr_12rem_12rem]">
            <div className="flex h-11 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500">
              <Search size={17} />
              <span>Search by name, SKU, barcode, brand...</span>
            </div>
            <div className="flex h-11 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-500">
              Category filter
            </div>
            <div className="flex h-11 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-500">
              Stock status
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-red-50 p-4">
              <p className="text-sm font-bold text-red-700">Restock Queue</p>
              <p className="mt-1 text-2xl font-bold">{productStats.restockNeeded}</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-4">
              <p className="text-sm font-bold text-amber-700">Expiring Items</p>
              <p className="mt-1 text-2xl font-bold">{productStats.expiringProducts}</p>
            </div>
            <div className="rounded-lg bg-blue-50 p-4">
              <p className="text-sm font-bold text-blue-700">Supplier Links</p>
              <p className="mt-1 text-2xl font-bold">{productStats.suppliers}</p>
            </div>
          </div>
        </DataCard>
      </section>

      <DataCard title="Product Inventory" description={`${products.length} products shown`}>
        {products.length === 0 ? (
          <EmptyState label="No products have been added yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr className="border-b border-slate-200">
                  <th className="py-3 pr-4">Product</th>
                  <th className="py-3 pr-4">SKU</th>
                  <th className="py-3 pr-4">Stock</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Brand</th>
                  <th className="py-3 pr-4">Supplier</th>
                  <th className="py-3">Price</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-slate-100 text-slate-500">
                          {product.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={product.imageUrl} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <Boxes size={18} />
                          )}
                        </span>
                        <span>
                          <span className="block font-semibold text-slate-900">{product.name}</span>
                          <span className="text-xs text-slate-500">{product.barcode ?? 'No barcode'}</span>
                        </span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{product.sku}</td>
                    <td className="py-3 pr-4">
                      <span className={product.quantity <= product.reorderAt ? 'badge badge-danger' : 'badge badge-success'}>
                        {product.quantity}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{product.category?.name ?? 'Unassigned'}</td>
                    <td className="py-3 pr-4 text-slate-600">{product.brand?.name ?? 'No brand'}</td>
                    <td className="py-3 pr-4 text-slate-600">{product.supplier?.name ?? 'No supplier'}</td>
                    <td className="py-3 font-semibold">{formatMoney(product.sellingPrice)}</td>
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
