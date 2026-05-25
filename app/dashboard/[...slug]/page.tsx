import type { ReactNode } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowRight,
  Barcode,
  Boxes,
  ClipboardList,
  FileText,
  PackagePlus,
  Settings,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react';
import { requireUser } from '@/lib/auth';
import { DataCard, SectionPage } from '../section-page';

type UserRole = 'ADMIN' | 'MANAGER' | 'STAFF' | 'STOREKEEPER';

const routeAccess: Record<string, UserRole[]> = {
  products: ['ADMIN', 'MANAGER', 'STOREKEEPER'],
  'stock-movements': ['ADMIN', 'MANAGER', 'STOREKEEPER'],
  sales: ['ADMIN', 'MANAGER', 'STAFF'],
  purchases: ['ADMIN', 'MANAGER'],
  suppliers: ['ADMIN', 'MANAGER', 'STOREKEEPER'],
  customers: ['ADMIN', 'MANAGER', 'STAFF'],
  users: ['ADMIN'],
  reports: ['ADMIN', 'MANAGER'],
  settings: ['ADMIN'],
};

const routeFeatures: Record<string, string[]> = {
  products: ['CRUD operations', 'Import/export products', 'Upload product images', 'Search and filter inventory', 'Barcode generation'],
  'stock-movements': ['Real-time stock updates', 'Inventory logs', 'Warehouse transfer tracking', 'Damaged product records'],
  sales: ['Receipt generation', 'Tax handling', 'Profit tracking', 'Returns and refund workflow'],
  purchases: ['Purchase order creation', 'Stock receiving', 'Pending order follow-up', 'Supplier purchase history'],
  suppliers: ['Supplier balances', 'Contact information', 'Supplier products', 'Purchase records'],
  customers: ['Customer profiles', 'Purchase history', 'Loyalty points', 'Customer debts and credit tracking'],
  users: ['All users', 'Add user', 'Roles and permissions', 'Activity logs'],
  reports: ['Daily sales', 'Monthly sales', 'Profit reports', 'Product performance', 'Inventory valuation'],
  settings: ['Business settings', 'Tax settings', 'Currency', 'Receipt template', 'Backup and restore', 'Email/SMS settings'],
};

const routeIcons: Record<string, ReactNode> = {
  products: <Boxes size={18} />,
  'stock-movements': <ClipboardList size={18} />,
  sales: <ShoppingCart size={18} />,
  purchases: <PackagePlus size={18} />,
  suppliers: <ClipboardList size={18} />,
  customers: <ShieldCheck size={18} />,
  users: <ShieldCheck size={18} />,
  reports: <FileText size={18} />,
  settings: <Settings size={18} />,
};

function titleCase(value: string) {
  return value
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export default async function DashboardNestedPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const user = await requireUser();
  const { slug } = await params;
  const section = slug[0];
  const feature = slug[slug.length - 1];
  const allowedRoles = routeAccess[section];

  if (!allowedRoles || !allowedRoles.includes(user.role)) {
    redirect('/dashboard');
  }

  const title = `${titleCase(section)} / ${titleCase(feature)}`;
  const features = routeFeatures[section] ?? [];

  return (
    <SectionPage
      title={title}
      description="This workspace is connected to the dashboard navigation and ready for the full workflow."
    >
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <DataCard title="Workspace" description="Planned capability set for this module">
          <div className="grid gap-3 sm:grid-cols-2">
            {features.map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                  {routeIcons[section] ?? <Barcode size={18} />}
                </span>
                <p className="text-sm font-semibold">{item}</p>
              </div>
            ))}
          </div>
        </DataCard>

        <DataCard title="Next Action" description="Use the parent module for current data">
          <div className="rounded-lg bg-slate-950 p-5 text-white">
            <p className="text-sm leading-6 text-slate-300">
              The page is active for every permitted role. Detailed forms, approvals, printing, and exports can be added here without changing the sidebar again.
            </p>
            <Link
              href={`/dashboard/${section}`}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-500 px-4 text-sm font-bold text-slate-950 hover:bg-emerald-400"
            >
              Open {titleCase(section)}
              <ArrowRight size={16} />
            </Link>
          </div>
        </DataCard>
      </div>
    </SectionPage>
  );
}
