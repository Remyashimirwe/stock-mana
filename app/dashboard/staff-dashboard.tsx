import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShoppingCart, TrendingUp, Clock } from 'lucide-react';
import Link from 'next/link';
import { AuthUser } from '@/lib/auth';
import {
  getSalesStats,
  getStockMovementStats,
} from './utils';

interface StaffDashboardProps {
  user: AuthUser;
}

interface Stats {
  salesStats: Awaited<ReturnType<typeof getSalesStats>>;
  stockMovementStats: Awaited<ReturnType<typeof getStockMovementStats>>;
}

async function fetchAllStats(userId: string): Promise<Stats> {
  const [
    salesStats,
    stockMovementStats,
  ] = await Promise.all([
    getSalesStats(userId),
    getStockMovementStats(userId),
  ]);

  return {
    salesStats,
    stockMovementStats,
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

export default async function StaffDashboard({ user }: StaffDashboardProps) {
  const stats = await fetchAllStats(user.id);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Sales Dashboard</h1>
        <p className="text-slate-600">Your sales activities and performance</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard
          icon={<ShoppingCart className="w-6 h-6" />}
          title="Total Sales"
          value={stats.salesStats.totalSales}
          subtitle="transactions"
          color="green"
        />
        <StatCard
          icon={<TrendingUp className="w-6 h-6" />}
          title="Revenue"
          value={`$${stats.salesStats.totalRevenue.toFixed(2)}`}
          subtitle="Total earnings"
          color="green"
        />
        <StatCard
          icon={<Clock className="w-6 h-6" />}
          title="Avg Order Value"
          value={`$${stats.salesStats.averageOrderValue.toFixed(2)}`}
          subtitle="Per transaction"
          color="blue"
        />
      </div>

      {/* Recent Sales */}
      <Card>
        <CardHeader>
          <CardTitle>Your Recent Sales</CardTitle>
          <CardDescription>Sales transactions you have created</CardDescription>
        </CardHeader>
        <CardContent>
          {stats.salesStats.recentSales.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-slate-600">No sales recorded yet.</p>
              <Link href="/dashboard/sales" className="text-blue-600 text-sm mt-2 block hover:underline">
                Start creating sales →
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {stats.salesStats.recentSales.map((sale) => (
                  <div key={sale.id} className="flex items-center justify-between border-b pb-3 last:border-0 bg-blue-50 p-3 rounded">
                    <div>
                      <p className="font-medium text-slate-900">Order #{sale.id.slice(0, 8)}</p>
                      <p className="text-sm text-slate-500">{new Date(sale.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-slate-900">${sale.total.toFixed(2)}</p>
                      <p className={`text-xs font-medium ${
                        sale.status === 'PAID' ? 'text-green-600' : 
                        sale.status === 'VOID' ? 'text-red-600' : 
                        'text-amber-600'
                      }`}>
                        {sale.status}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/dashboard/sales" className="text-blue-600 text-sm mt-4 block hover:underline">
                View all sales →
              </Link>
            </>
          )}
        </CardContent>
      </Card>

      {/* Stock Movements */}
      <Card>
        <CardHeader>
          <CardTitle>Your Stock Movements</CardTitle>
          <CardDescription>Inventory adjustments you have made</CardDescription>
        </CardHeader>
        <CardContent>
          {stats.stockMovementStats.recentMovements.length === 0 ? (
            <p className="text-slate-600 text-sm">No stock movements recorded.</p>
          ) : (
            <>
              <div className="space-y-3">
                {stats.stockMovementStats.recentMovements.slice(0, 8).map((movement) => (
                  <div key={movement.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                    <div>
                      <p className="font-medium text-slate-900">{movement.product.name}</p>
                      <p className="text-xs text-slate-500">{new Date(movement.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-semibold ${
                        movement.type === 'SALE' || movement.type === 'DAMAGED' ? 'text-red-600' :
                        movement.type === 'RESTOCK' ? 'text-green-600' : 'text-blue-600'
                      }`}>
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
            </>
          )}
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
              href="/dashboard/sales"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition"
            >
              <ShoppingCart size={16} />
              Create Sale
            </Link>
            <Link
              href="/dashboard/products"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
            >
              <TrendingUp size={16} />
              Check Products
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Help Section */}
      <Card>
        <CardHeader>
          <CardTitle>Need Help?</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>• Use the Create Sale button to process customer transactions</li>
            <li>• Check product availability before making sales</li>
            <li>• View your sales history and performance metrics</li>
            <li>• Contact your manager for inventory or pricing questions</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
