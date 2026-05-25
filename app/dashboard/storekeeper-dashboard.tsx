import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Package, Activity, TrendingDown } from 'lucide-react';
import Link from 'next/link';
import { AuthUser } from '@/lib/auth';
import {
  getDashboardStats,
  getStockMovementStats,
  getLowStockProducts,
  getExpiringProducts,
} from './utils';

interface StorekeeperDashboardProps {
  user: AuthUser;
}

interface Stats {
  dashboardStats: Awaited<ReturnType<typeof getDashboardStats>>;
  stockMovementStats: Awaited<ReturnType<typeof getStockMovementStats>>;
  lowStockProducts: Awaited<ReturnType<typeof getLowStockProducts>>;
  expiringProducts: Awaited<ReturnType<typeof getExpiringProducts>>;
}

async function fetchAllStats(): Promise<Stats> {
  const [
    dashboardStats,
    stockMovementStats,
    lowStockProducts,
    expiringProducts,
  ] = await Promise.all([
    getDashboardStats(),
    getStockMovementStats(),
    getLowStockProducts(),
    getExpiringProducts(),
  ]);

  return {
    dashboardStats,
    stockMovementStats,
    lowStockProducts,
    expiringProducts,
  };
}

const StatCard = ({ 
  icon: Icon, 
  title, 
  value, 
  subtitle, 
  color = 'blue' 
}: { 
  icon: React.ReactNode; 
  title: string; 
  value: string | number; 
  subtitle?: string;
  color?: 'blue' | 'green' | 'red' | 'amber';
}) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    red: 'bg-red-50 text-red-600',
    amber: 'bg-amber-50 text-amber-600',
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-600">{title}</p>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
          </div>
          <div className={`${colorClasses[color]} p-3 rounded-lg`}>
            {Icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default async function StorekeeperDashboard({ user }: StorekeeperDashboardProps) {
  const stats = await fetchAllStats();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Warehouse Dashboard</h1>
        <p className="text-slate-600">Inventory and stock management for {user.name ?? user.email}</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard
          icon={<Package className="w-6 h-6" />}
          title="Total Products"
          value={stats.dashboardStats.totalProducts}
          subtitle="In inventory"
          color="blue"
        />
        <StatCard
          icon={<TrendingDown className="w-6 h-6" />}
          title="Low Stock Items"
          value={stats.dashboardStats.lowStockProducts}
          subtitle="Need restock"
          color="red"
        />
        <StatCard
          icon={<AlertCircle className="w-6 h-6" />}
          title="Expiring Soon"
          value={stats.dashboardStats.expiringProducts}
          subtitle="Within 30 days"
          color="amber"
        />
      </div>

      {/* Alerts */}
      {(stats.lowStockProducts.length > 0 || stats.expiringProducts.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {stats.lowStockProducts.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>{stats.lowStockProducts.length} items</strong> are low on stock and need restocking.
                <Link href="/dashboard/products" className="underline ml-1">View products</Link>
              </AlertDescription>
            </Alert>
          )}
          {stats.expiringProducts.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>{stats.expiringProducts.length} items</strong> are expiring soon.
                <Link href="/dashboard/products" className="underline ml-1">View products</Link>
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}

      {/* Stock Movement Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Stock Movement Summary</CardTitle>
          <CardDescription>Distribution of movement types</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-7">
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900">{stats.stockMovementStats.movementsByType.created}</p>
              <p className="text-xs text-slate-500">Created</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{stats.stockMovementStats.movementsByType.restock}</p>
              <p className="text-xs text-slate-500">Restocked</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.stockMovementStats.movementsByType.sale}</p>
              <p className="text-xs text-slate-500">Sold</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-600">{stats.stockMovementStats.movementsByType.adjustment}</p>
              <p className="text-xs text-slate-500">Adjusted</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{stats.stockMovementStats.movementsByType.damaged}</p>
              <p className="text-xs text-slate-500">Damaged</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-600">{stats.stockMovementStats.movementsByType.removed}</p>
              <p className="text-xs text-slate-500">Removed</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{stats.stockMovementStats.movementsByType.transfer}</p>
              <p className="text-xs text-slate-500">Transferred</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Low Stock Products */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-red-600" />
            Low Stock Products ({stats.lowStockProducts.length})
          </CardTitle>
          <CardDescription>Products that need immediate restocking</CardDescription>
        </CardHeader>
        <CardContent>
          {stats.lowStockProducts.length === 0 ? (
            <p className="text-slate-600 text-sm">No low stock items. All products are well stocked!</p>
          ) : (
            <div className="space-y-3">
              {stats.lowStockProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between border-b pb-3 last:border-0 bg-red-50 p-3 rounded">
                  <div>
                    <p className="font-medium text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">SKU: {product.sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-red-600">{product.quantity} units</p>
                    <p className="text-xs text-slate-500">Min: {product.reorderAt}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Link href="/dashboard/products" className="text-blue-600 text-sm mt-4 block hover:underline">
            View all products →
          </Link>
        </CardContent>
      </Card>

      {/* Expiring Products */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-600" />
            Expiring Products ({stats.expiringProducts.length})
          </CardTitle>
          <CardDescription>Products expiring within 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          {stats.expiringProducts.length === 0 ? (
            <p className="text-slate-600 text-sm">No products are expiring soon. Good inventory health!</p>
          ) : (
            <div className="space-y-3">
              {stats.expiringProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between border-b pb-3 last:border-0 bg-amber-50 p-3 rounded">
                  <div>
                    <p className="font-medium text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">SKU: {product.sku}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{product.quantity} units</p>
                    <p className="text-xs text-amber-600 font-medium">
                      {product.expiryDate ? new Date(product.expiryDate).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Link href="/dashboard/products" className="text-blue-600 text-sm mt-4 block hover:underline">
            View all products →
          </Link>
        </CardContent>
      </Card>

      {/* Recent Stock Movements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" />
            Recent Stock Movements
          </CardTitle>
          <CardDescription>Latest warehouse activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.stockMovementStats.recentMovements.slice(0, 10).map((movement) => (
              <div key={movement.id} className="flex items-start justify-between border-b pb-3 last:border-0">
                <div>
                  <p className="font-medium text-slate-900">{movement.product.name}</p>
                  <p className="text-xs text-slate-500">
                    {movement.user.name} • {new Date(movement.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-900">
                    {movement.type === 'SALE' || movement.type === 'DAMAGED' || movement.type === 'REMOVED' ? '-' : '+'}
                    {movement.quantity}
                  </p>
                  <p className="text-xs text-slate-500">{movement.type}</p>
                </div>
              </div>
            ))}
          </div>
          <Link href="/dashboard/stock-movements" className="text-blue-600 text-sm mt-4 block hover:underline">
            View all movements →
          </Link>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            <Link
              href="/dashboard/stock-movements"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition"
            >
              <Activity size={16} />
              Record Stock Movement
            </Link>
            <Link
              href="/dashboard/products"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
            >
              <Package size={16} />
              Check Inventory
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
