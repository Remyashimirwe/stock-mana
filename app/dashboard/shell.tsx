'use client';

import { ReactNode, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  Activity,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  BadgePercent,
  Banknote,
  BarChart3,
  Barcode,
  Bell,
  Boxes,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Coins,
  CreditCard,
  DatabaseBackup,
  History,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  PackagePlus,
  PackageX,
  Percent,
  Receipt,
  Ruler,
  ScanBarcode,
  Search,
  Settings,
  Settings2,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Tags,
  Truck,
  Undo2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { Notification } from '@prisma/client';

type UserRole = 'ADMIN' | 'MANAGER' | 'STAFF' | 'STOREKEEPER';

type ShellUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  role: UserRole;
};

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  roles: UserRole[];
  badge?: string;
  children?: Omit<NavItem, 'children'>[];
}

const allRoles: UserRole[] = ['ADMIN', 'MANAGER', 'STAFF', 'STOREKEEPER'];
const adminManager: UserRole[] = ['ADMIN', 'MANAGER'];

const navigation: NavItem[] = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard size={18} />,
    roles: allRoles,
  },
  {
    href: '/dashboard/products',
    label: 'Products',
    icon: <Boxes size={18} />,
    roles: ['ADMIN', 'MANAGER', 'STOREKEEPER'],
    children: [
      { href: '/dashboard/products/all', label: 'All Products', icon: <Boxes size={16} />, roles: ['ADMIN', 'MANAGER', 'STOREKEEPER'] },
      { href: '/dashboard/products/add', label: 'Add Product', icon: <PackagePlus size={16} />, roles: adminManager },
      { href: '/dashboard/categories', label: 'Categories', icon: <Tags size={16} />, roles: adminManager },
      { href: '/dashboard/brands', label: 'Brands', icon: <Building2 size={16} />, roles: adminManager },
      { href: '/dashboard/products/units', label: 'Product Units', icon: <Ruler size={16} />, roles: adminManager },
      { href: '/dashboard/products/barcodes', label: 'Barcode Generator', icon: <Barcode size={16} />, roles: adminManager },
    ],
  },
  {
    href: '/dashboard/stock-movements',
    label: 'Inventory',
    icon: <Package size={18} />,
    roles: ['ADMIN', 'MANAGER', 'STOREKEEPER'],
    badge: 'Live',
    children: [
      { href: '/dashboard/stock-movements/current-stock', label: 'Current Stock', icon: <Package size={16} />, roles: ['ADMIN', 'MANAGER', 'STOREKEEPER'] },
      { href: '/dashboard/stock-movements/stock-in', label: 'Stock In', icon: <ArrowDownToLine size={16} />, roles: ['ADMIN', 'MANAGER', 'STOREKEEPER'] },
      { href: '/dashboard/stock-movements/stock-out', label: 'Stock Out', icon: <ArrowUpFromLine size={16} />, roles: ['ADMIN', 'MANAGER', 'STOREKEEPER'] },
      { href: '/dashboard/stock-movements/adjustments', label: 'Stock Adjustments', icon: <SlidersHorizontal size={16} />, roles: ['ADMIN', 'MANAGER', 'STOREKEEPER'] },
      { href: '/dashboard/stock-movements/damaged', label: 'Damaged Products', icon: <PackageX size={16} />, roles: ['ADMIN', 'MANAGER', 'STOREKEEPER'] },
      { href: '/dashboard/stock-movements/transfers', label: 'Transfers', icon: <ArrowLeftRight size={16} />, roles: ['ADMIN', 'MANAGER', 'STOREKEEPER'] },
      { href: '/dashboard/stock-movements/history', label: 'Stock History', icon: <History size={16} />, roles: ['ADMIN', 'MANAGER', 'STOREKEEPER'] },
    ],
  },
  {
    href: '/dashboard/sales',
    label: 'Sales',
    icon: <ShoppingCart size={18} />,
    roles: ['ADMIN', 'MANAGER', 'STAFF'],
    children: [
      { href: '/dashboard/sales/new', label: 'New Sale / POS', icon: <ScanBarcode size={16} />, roles: ['ADMIN', 'MANAGER', 'STAFF'] },
      { href: '/dashboard/sales/history', label: 'Sales History', icon: <History size={16} />, roles: ['ADMIN', 'MANAGER', 'STAFF'] },
      { href: '/dashboard/sales/invoices', label: 'Invoices', icon: <Receipt size={16} />, roles: ['ADMIN', 'MANAGER'] },
      { href: '/dashboard/sales/returns', label: 'Returns', icon: <Undo2 size={16} />, roles: ['ADMIN', 'MANAGER', 'STAFF'] },
      { href: '/dashboard/sales/discounts', label: 'Discounts', icon: <BadgePercent size={16} />, roles: adminManager },
      { href: '/dashboard/sales/payments', label: 'Payments', icon: <CreditCard size={16} />, roles: adminManager },
    ],
  },
  {
    href: '/dashboard/purchases',
    label: 'Purchases',
    icon: <ClipboardList size={18} />,
    roles: adminManager,
    children: [
      { href: '/dashboard/purchases/orders', label: 'Purchase Orders', icon: <ClipboardList size={16} />, roles: adminManager },
      { href: '/dashboard/purchases/new', label: 'New Purchase', icon: <PackagePlus size={16} />, roles: adminManager },
      { href: '/dashboard/purchases/receive-stock', label: 'Receive Stock', icon: <ClipboardCheck size={16} />, roles: adminManager },
      { href: '/dashboard/purchases/history', label: 'Purchase History', icon: <History size={16} />, roles: adminManager },
      { href: '/dashboard/purchases/pending', label: 'Pending Orders', icon: <Truck size={16} />, roles: adminManager },
    ],
  },
  {
    href: '/dashboard/suppliers',
    label: 'Suppliers',
    icon: <Truck size={18} />,
    roles: ['ADMIN', 'MANAGER', 'STOREKEEPER'],
    children: [
      { href: '/dashboard/suppliers/directory', label: 'Supplier Directory', icon: <Truck size={16} />, roles: ['ADMIN', 'MANAGER', 'STOREKEEPER'] },
      { href: '/dashboard/suppliers/add', label: 'Add Supplier', icon: <PackagePlus size={16} />, roles: adminManager },
      { href: '/dashboard/suppliers/balances', label: 'Supplier Balance', icon: <Banknote size={16} />, roles: adminManager },
      { href: '/dashboard/suppliers/products', label: 'Supplier Products', icon: <Boxes size={16} />, roles: adminManager },
      { href: '/dashboard/suppliers/purchase-records', label: 'Purchase Records', icon: <Receipt size={16} />, roles: adminManager },
      { href: '/dashboard/suppliers/deliveries', label: 'Deliveries', icon: <ArrowDownToLine size={16} />, roles: ['STOREKEEPER'] },
    ],
  },
  {
    href: '/dashboard/customers',
    label: 'Customers',
    icon: <Users size={18} />,
    roles: ['ADMIN', 'MANAGER', 'STAFF'],
    children: [
      { href: '/dashboard/customers/profiles', label: 'Customer Profiles', icon: <Users size={16} />, roles: ['ADMIN', 'MANAGER', 'STAFF'] },
      { href: '/dashboard/customers/add', label: 'Add Customer', icon: <UserPlus size={16} />, roles: ['ADMIN', 'MANAGER', 'STAFF'] },
      { href: '/dashboard/customers/purchase-history', label: 'Purchase History', icon: <History size={16} />, roles: adminManager },
      { href: '/dashboard/customers/loyalty', label: 'Loyalty Points', icon: <BadgePercent size={16} />, roles: adminManager },
      { href: '/dashboard/customers/credit', label: 'Credit Tracking', icon: <Coins size={16} />, roles: adminManager },
    ],
  },
  {
    href: '/dashboard/users',
    label: 'Users & Roles',
    icon: <ShieldCheck size={18} />,
    roles: ['ADMIN'],
    children: [
      { href: '/dashboard/users/all', label: 'All Users', icon: <Users size={16} />, roles: ['ADMIN'] },
      { href: '/dashboard/users/add', label: 'Add User', icon: <UserPlus size={16} />, roles: ['ADMIN'] },
      { href: '/dashboard/users/roles-permissions', label: 'Roles & Permissions', icon: <ShieldCheck size={16} />, roles: ['ADMIN'] },
      { href: '/dashboard/audit-logs', label: 'Activity Logs', icon: <Activity size={16} />, roles: ['ADMIN'] },
    ],
  },
  {
    href: '/dashboard/reports',
    label: 'Reports',
    icon: <BarChart3 size={18} />,
    roles: adminManager,
    children: [
      { href: '/dashboard/reports/daily-sales', label: 'Daily Sales', icon: <BarChart3 size={16} />, roles: adminManager },
      { href: '/dashboard/reports/monthly-sales', label: 'Monthly Sales', icon: <BarChart3 size={16} />, roles: adminManager },
      { href: '/dashboard/reports/profit', label: 'Profit Reports', icon: <Banknote size={16} />, roles: adminManager },
      { href: '/dashboard/reports/product-performance', label: 'Product Performance', icon: <Boxes size={16} />, roles: adminManager },
      { href: '/dashboard/reports/inventory-valuation', label: 'Inventory Valuation', icon: <Package size={16} />, roles: adminManager },
      { href: '/dashboard/reports/supplier', label: 'Supplier Reports', icon: <Truck size={16} />, roles: adminManager },
      { href: '/dashboard/reports/customer', label: 'Customer Reports', icon: <Users size={16} />, roles: adminManager },
      { href: '/dashboard/reports/staff-monitoring', label: 'Staff Monitoring', icon: <Activity size={16} />, roles: ['MANAGER'] },
    ],
  },
  {
    href: '/dashboard/notifications',
    label: 'Notifications',
    icon: <Bell size={18} />,
    roles: allRoles,
  },
  {
    href: '/dashboard/settings',
    label: 'Settings',
    icon: <Settings size={18} />,
    roles: ['ADMIN'],
    children: [
      { href: '/dashboard/settings/business', label: 'Business Settings', icon: <Settings2 size={16} />, roles: ['ADMIN'] },
      { href: '/dashboard/settings/tax', label: 'Tax Settings', icon: <Percent size={16} />, roles: ['ADMIN'] },
      { href: '/dashboard/settings/currency', label: 'Currency', icon: <Coins size={16} />, roles: ['ADMIN'] },
      { href: '/dashboard/settings/receipt-template', label: 'Receipt Template', icon: <Receipt size={16} />, roles: ['ADMIN'] },
      { href: '/dashboard/settings/backup-restore', label: 'Backup & Restore', icon: <DatabaseBackup size={16} />, roles: ['ADMIN'] },
      { href: '/dashboard/settings/email-sms', label: 'Email/SMS Settings', icon: <Mail size={16} />, roles: ['ADMIN'] },
    ],
  },
];

const roleLabels: Record<UserRole, string> = {
  ADMIN: 'System owner',
  MANAGER: 'Operations manager',
  STAFF: 'Cashier',
  STOREKEEPER: 'Storekeeper',
};

function initials(name?: string | null) {
  return (name ?? 'User')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function isActive(pathname: string, href: string) {
  return href === '/dashboard' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

function filterNavForRole(items: NavItem[], role: UserRole, query: string) {
  const normalizedQuery = query.trim().toLowerCase();

  return items
    .filter((item) => item.roles.includes(role))
    .map((item) => ({
      ...item,
      children: item.children?.filter((child) => child.roles.includes(role)),
    }))
    .filter((item) => {
      if (!normalizedQuery) {
        return true;
      }

      const childMatch = item.children?.some((child) => child.label.toLowerCase().includes(normalizedQuery));
      return item.label.toLowerCase().includes(normalizedQuery) || childMatch;
    });
}

export default function DashboardShell({
  children,
  user,
  notifications,
  unreadCount,
}: {
  children: ReactNode;
  user: ShellUser;
  notifications: Notification[];
  unreadCount: number;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [menuQuery, setMenuQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const pathname = usePathname();

  const visibleNavigation = useMemo(
    () => filterNavForRole(navigation, user.role, menuQuery),
    [menuQuery, user.role]
  );

  const handleSignOut = async () => {
    await signOut({ redirect: true, callbackUrl: '/login' });
  };

  return (
    <div className="flex h-screen bg-slate-100 text-slate-950">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          className="fixed inset-0 z-30 bg-slate-950/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex transform flex-col border-r border-slate-800 bg-slate-950 text-slate-100 shadow-2xl transition-all duration-200 lg:relative lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'lg:w-20' : 'w-80 lg:w-80'}`}
      >
        <div className="flex h-16 items-center gap-3 border-b border-slate-800 px-4">
          <Link href="/dashboard" className="flex min-w-0 flex-1 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-emerald-500 text-slate-950">
              <Package size={22} />
            </span>
            {!collapsed && (
              <span className="min-w-0">
                <span className="block truncate text-base font-bold">Stockroom</span>
                <span className="block truncate text-xs font-medium text-slate-400">Smart inventory suite</span>
              </span>
            )}
          </Link>
          <button
            type="button"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-slate-900 hover:text-white lg:grid"
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
          <button
            type="button"
            aria-label="Close sidebar"
            className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-slate-900 hover:text-white lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {!collapsed && (
          <div className="border-b border-slate-800 p-4">
            <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 text-sm text-slate-400 focus-within:border-emerald-500">
              <Search size={16} />
              <input
                value={menuQuery}
                onChange={(event) => setMenuQuery(event.target.value)}
                placeholder="Search menu"
                className="min-w-0 flex-1 bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
              />
            </label>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <div className="space-y-1">
            {visibleNavigation.map((item) => {
              const active = isActive(pathname, item.href);
              const visibleChildren = item.children ?? [];

              return (
                <div key={item.href}>
                  <Link
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    onClick={() => setSidebarOpen(false)}
                    className={`group flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition ${
                      active
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                    }`}
                  >
                    <span className={active ? 'text-slate-950' : 'text-slate-500 group-hover:text-emerald-300'}>
                      {item.icon}
                    </span>
                    {!collapsed && (
                      <>
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                        {item.badge && (
                          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                            {item.badge}
                          </span>
                        )}
                        {item.href === '/dashboard/notifications' && unreadCount > 0 && (
                          <span className="grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                            {unreadCount}
                          </span>
                        )}
                      </>
                    )}
                  </Link>

                  {!collapsed && visibleChildren.length > 0 && (active || menuQuery.trim()) && (
                    <div className="ml-5 mt-1 space-y-1 border-l border-slate-800 pl-3">
                      {visibleChildren.map((child) => {
                        const childActive = isActive(pathname, child.href);

                        return (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setSidebarOpen(false)}
                            className={`flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-semibold transition ${
                              childActive
                                ? 'bg-slate-800 text-emerald-300'
                                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100'
                            }`}
                          >
                            <span>{child.icon}</span>
                            <span className="truncate">{child.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-slate-800 p-3">
          {!collapsed ? (
            <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-xs font-bold text-slate-950">
                  {initials(user.name ?? user.email)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{user.name ?? user.email}</span>
                  <span className="block truncate text-xs text-slate-400">{roleLabels[user.role]}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-slate-800 text-sm font-semibold text-slate-200 hover:bg-red-500 hover:text-white"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          ) : (
            <button
              type="button"
              aria-label="Logout"
              onClick={handleSignOut}
              className="grid h-10 w-full place-items-center rounded-lg text-slate-400 hover:bg-red-500 hover:text-white"
            >
              <LogOut size={18} />
            </button>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              aria-label="Open sidebar"
              className="grid h-10 w-10 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase text-slate-400">{roleLabels[user.role]}</p>
              <p className="truncate text-sm font-semibold text-slate-950 sm:text-base">
                {user.role === 'ADMIN' ? 'Full business control center' : 'Your operational workspace'}
              </p>
            </div>

            <div className="hidden h-10 min-w-0 max-w-md flex-1 items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 xl:flex">
              <Search size={17} />
              <span className="truncate">Search products, invoices, suppliers...</span>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Link
                href={
                  user.role === 'STAFF'
                    ? '/dashboard/sales/new'
                    : user.role === 'STOREKEEPER'
                      ? '/dashboard/stock-movements/stock-in'
                      : '/dashboard/products/add'
                }
                className="hidden h-10 items-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-bold text-white hover:bg-emerald-700 sm:flex"
              >
                {user.role === 'STAFF' ? <ShoppingCart size={16} /> : <PackagePlus size={16} />}
                {user.role === 'STAFF' ? 'New Sale' : user.role === 'STOREKEEPER' ? 'Receive Stock' : 'Quick Add'}
              </Link>

              <div className="relative">
                <button
                  type="button"
                  aria-label="Open notifications"
                  onClick={() => setNotificationOpen((open) => !open)}
                  className="relative grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  <Bell size={19} />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notificationOpen && (
                  <div className="absolute right-0 mt-2 w-[min(24rem,calc(100vw-2rem))] rounded-lg border border-slate-200 bg-white shadow-xl">
                    <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                      <div>
                        <p className="font-semibold">Notifications</p>
                        <p className="text-xs text-slate-500">{unreadCount} unread alerts</p>
                      </div>
                      <Link href="/dashboard/notifications" className="text-xs font-bold text-emerald-700 hover:underline">
                        View all
                      </Link>
                    </div>
                    <div className="max-h-80 overflow-y-auto p-2">
                      {notifications.length === 0 ? (
                        <p className="px-3 py-6 text-center text-sm text-slate-500">No notifications yet.</p>
                      ) : (
                        notifications.map((notification) => (
                          <Link
                            key={notification.id}
                            href="/dashboard/notifications"
                            className="block rounded-lg px-3 py-3 hover:bg-slate-50"
                            onClick={() => setNotificationOpen(false)}
                          >
                            <div className="flex items-start gap-3">
                              <span
                                className={`mt-1 h-2 w-2 rounded-full ${
                                  notification.readAt ? 'bg-slate-300' : 'bg-emerald-600'
                                }`}
                              />
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold">{notification.title}</span>
                                <span className="line-clamp-2 block text-xs leading-5 text-slate-500">
                                  {notification.message}
                                </span>
                              </span>
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((open) => !open)}
                  className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-2 hover:bg-slate-50"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-600 text-xs font-bold text-white">
                    {initials(user.name ?? user.email)}
                  </span>
                  <span className="hidden max-w-36 truncate text-sm font-semibold sm:block">{user.name ?? user.email}</span>
                  <ChevronDown size={16} className="text-slate-400" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-lg border border-slate-200 bg-white p-1 shadow-xl">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-sm font-semibold">{user.name ?? 'User'}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                      <span className="mt-2 inline-flex rounded-full bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700">
                        {user.role}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      <LogOut size={16} />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
