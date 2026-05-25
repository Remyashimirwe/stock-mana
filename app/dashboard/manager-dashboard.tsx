import { BarChartComponent } from '@/components/charts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, ShoppingCart, Truck, Package, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { AuthUser } from '@/lib/auth';
import {
  getDashboardStats,
  getSalesStats,
  getPurchaseStats,
  getStockMovementStats,
  getLowStockProducts,
  getExpiringProducts,
} from './utils';

interface ManagerDashboardProps {
  user: AuthUser;
}

interface Stats {
  dashboardStats: Awaited<ReturnType<typeof getDashboardStats>>;
  salesStats: Awaited<ReturnType<typeof getSalesStats>>;
  purchaseStats: Awaited<ReturnType<typeof getPurchaseStats>>;
  stockMovementStats: Awaited<ReturnType<typeof getStockMovementStats>>;
  lowStockProducts: Awaited<ReturnType<typeof getLowStockProducts>>;
  expiringProducts: Awaited<ReturnType<typeof getExpiringProducts>>;
}

async function fetchAllStats(): Promise<Stats> {
  const [
    dashboardStats,
    salesStats,
    purchaseStats,
    stockMovementStats,
    lowStockProducts,
    expiringProducts,
  ] = await Promise.all([
    getDashboardStats(),
    getSalesStats(),
    getPurchaseStats(),
    getStockMovementStats(),
    getLowStockProducts(),
    getExpiringProducts(),
  ]);

  return {
    dashboardStats,
    salesStats,
    purchaseStats,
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

export default async function ManagerDashboard({ user }: ManagerDashboardProps) {
  const stats = await fetchAllStats();

  const chartData = [
    { name: 'Mon', sales: 4000, cost: 2400 },
    { name: 'Tue', sales: 3000, cost: 1398 },
    { name: 'Wed', sales: 2000, cost: 9800 },
    { name: 'Thu', sales: 2780, cost: 3908 },
    { name: 'Fri', sales: 1890, cost: 4800 },
    { name: 'Sat', sales: 2390, cost: 3800 },
    { name: 'Sun', sales: 2490, cost: 4300 },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Manager Dashboard</h1>
        <p className="text-slate-600">Business metrics and operations overview for {user.name ?? user.email}</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<ShoppingCart className="w-6 h-6" />}
          title="Total Revenue"
          value={`$${stats.salesStats.totalRevenue.toFixed(2)}`}
          subtitle={`${stats.salesStats.totalSales} sales`}
          color="green"
        />
        <StatCard
          icon={<Package className="w-6 h-6" />}
          title="Total Products"
          value={stats.dashboardStats.totalProducts}
          subtitle={`${stats.dashboardStats.lowStockProducts} low stock`}
          color="blue"
        />
        <StatCard
          icon={<Truck className="w-6 h-6" />}
          title="Total Purchases"
          value={`$${stats.purchaseStats.totalSpent.toFixed(2)}`}
          subtitle={`${stats.purchaseStats.pendingPurchases} pending`}
          color="amber"
        />
        <StatCard
          icon={<TrendingUp className="w-6 h-6" />}
          title="Avg Order Value"
          value={`$${stats.salesStats.averageOrderValue.toFixed(2)}`}
          subtitle="Per transaction"
          color="blue"
        />
      </div>

      {/* Alerts */}
      <div className="grid gap-4 md:grid-cols-2">
        {stats.lowStockProducts.length > 0 && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>{stats.lowStockProducts.length} products</strong> need restocking.
              <Link href="/dashboard/products" className="underline ml-1">View products</Link>
            </AlertDescription>
          </Alert>
        )}
        {stats.expiringProducts.length > 0 && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>{stats.expiringProducts.length} products</strong> are expiring.
              <Link href="/dashboard/products" className="underline ml-1">View products</Link>
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* Sales Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Sales Trend (This Week)</CardTitle>
          <CardDescription>Revenue and cost comparison</CardDescription>
        </CardHeader>
        <CardContent>
          <BarChartComponent
            data={chartData}
            dataKeys={[
              { key: 'sales', name: 'Sales ($)', color: '#3b82f6' },
              { key: 'cost', name: 'Cost ($)', color: '#f59e0b' },
            ]}
          />
        </CardContent>
      </Card>

      {/* Data Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Sales */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Sales</CardTitle>
            <CardDescription>Latest transactions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.salesStats.recentSales.slice(0, 5).map((sale) => (
                <div key={sale.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div>
                    <p className="font-medium text-slate-900">Order #{sale.id.slice(0, 8)}</p>
                    <p className="text-sm text-slate-500">{new Date(sale.createdAt).toLocaleDateString()}</p>
                  </div>
                  <p className="font-semibold text-slate-900">${sale.total.toFixed(2)}</p>
                </div>
              ))}
            </div>
            <Link href="/dashboard/sales" className="text-blue-600 text-sm mt-4 block hover:underline">
              View all sales →
            </Link>
          </CardContent>
        </Card>

        {/* Recent Purchases */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Purchases</CardTitle>
            <CardDescription>Latest supplier orders</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.purchaseStats.recentPurchases.slice(0, 5).map((purchase) => (
                <div key={purchase.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                  <div>
                    <p className="font-medium text-slate-900">{purchase.supplier.name}</p>
                    <p className="text-sm text-slate-500">{new Date(purchase.createdAt).toLocaleDateString()}</p>
                  </div>
                  <p className="font-semibold text-slate-900">${purchase.total.toFixed(2)}</p>
                </div>
              ))}
            </div>
            <Link href="/dashboard/purchases" className="text-blue-600 text-sm mt-4 block hover:underline">
              View all purchases →
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Inventory Status */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              Low Stock Products
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.lowStockProducts.slice(0, 8).map((product) => (
                <div key={product.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                  <div>
                    <p className="font-medium text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">{product.sku}</p>
                  </div>
                  <p className="text-sm font-semibold text-red-600">{product.quantity} units</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              Expiring Products
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.expiringProducts.slice(0, 8).map((product) => (
                <div key={product.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                  <div>
                    <p className="font-medium text-slate-900">{product.name}</p>
                    <p className="text-xs text-slate-500">
                      Expires: {product.expiryDate ? new Date(product.expiryDate).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">{product.quantity} units</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-3">
            <Link
              href="/dashboard/sales"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
            >
              <ShoppingCart size={16} />
              Create Sale
            </Link>
            <Link
              href="/dashboard/purchases"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 transition"
            >
              <Truck size={16} />
              New Purchase
            </Link>
            <Link
              href="/dashboard/products"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition"
            >
              <Package size={16} />
              Add Product
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
