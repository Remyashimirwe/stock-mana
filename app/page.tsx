import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BadgeDollarSign,
  BarChart3,
  Bell,
  Boxes,
  BriefcaseBusiness,
  Building2,
  ChartNoAxesCombined,
  Check,
  ClipboardList,
  CreditCard,
  Headphones,
  HomeIcon,
  LockKeyhole,
  PackageCheck,
  ReceiptText,
  ScanBarcode,
  ShieldCheck,
  Sparkles,
  Tags,
  Truck,
  Users,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";

const navItems = [
  { href: "#home", label: "Home", icon: HomeIcon },
  { href: "#services", label: "Services", icon: BriefcaseBusiness },
  { href: "#pricing", label: "Pricing", icon: Tags },
  { href: "#analytics", label: "Analytics", icon: BarChart3 },
];

const services = [
  { icon: Boxes, title: "Inventory Control", text: "Products, SKU/barcode, categories, brands, suppliers, images, cost price, selling price, and expiry dates." },
  { icon: Activity, title: "Stock Movement", text: "Track stock in, stock out, adjustments, damaged items, and every change by user, time, and reason." },
  { icon: ReceiptText, title: "Sales & POS", text: "Create invoices, manage carts, checkout, receipts, discounts, taxes, and multiple payment methods." },
  { icon: Truck, title: "Purchasing", text: "Purchase orders, supplier invoices, receiving, pending orders, debt tracking, and purchase history." },
  { icon: Users, title: "Customers", text: "Customer profiles, purchase history, loyalty points, credit tracking, and payment reminders." },
  { icon: Bell, title: "Smart Alerts", text: "Low-stock alerts, expiry reminders, new orders, payment reminders, and in-app notifications." },
];

const plans = [
  {
    name: "Starter",
    price: "$19",
    text: "For small shops getting inventory organized.",
    points: ["Products and categories", "Low-stock dashboard", "Stock movement history"],
  },
  {
    name: "Business",
    price: "$49",
    text: "For growing teams that need sales and supplier control.",
    points: ["POS and invoices", "Suppliers and purchases", "Reports and exports"],
  },
  {
    name: "Scale",
    price: "$99",
    text: "For multi-branch operations with advanced controls.",
    points: ["Multi-store inventory", "Audit logs and roles", "AI restock suggestions"],
  },
];

const previewRows = [
  ["Espresso beans", "DRK-1021", "124", "In stock"],
  ["Receipt rolls", "OPS-4480", "8", "Low stock"],
  ["Paper bags", "PKG-9012", "0", "Out"],
];

export default async function Home() {
  const user = await getCurrentUser();

  return (
    <main className="min-h-screen bg-[#f7f8f4] text-zinc-950">
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="#home" className="flex items-center gap-2 font-semibold">
            <span className="grid size-10 place-items-center rounded-lg bg-zinc-950 text-white">
              <PackageCheck size={21} />
            </span>
            <span className="text-lg">Stockroom</span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-1 text-sm font-semibold text-zinc-600 lg:flex">
            {navItems.map(({ href, label, icon: Icon }) => (
              <a
                href={href}
                key={label}
                className="inline-flex h-10 items-center gap-2 rounded-md px-3 hover:bg-white hover:text-zinc-950"
              >
                <Icon size={16} />
                {label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <Link className="btn btn-dark h-10 gap-2 px-4" href="/dashboard">
                <BarChart3 size={17} />
                Dashboard
              </Link>
            ) : (
              <>
                <Link className="btn btn-ghost hidden h-10 px-4 sm:inline-flex" href="/login">
                  Sign in
                </Link>
                <Link className="btn btn-dark h-10 gap-2 px-4" href="/signup">
                  Get started
                  <ArrowRight size={16} />
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6 lg:hidden">
          {navItems.map(({ href, label, icon: Icon }) => (
            <a
              href={href}
              key={label}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-700"
            >
              <Icon size={16} />
              {label}
            </a>
          ))}
        </div>
      </header>

      <section
        id="home"
        className="mx-auto grid min-h-[calc(100vh-112px)] max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 lg:min-h-[calc(100vh-64px)] lg:grid-cols-[0.92fr_1.08fr]"
      >
        <div className="max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3 py-2 text-sm font-semibold text-teal-800">
            <ShieldCheck size={16} />
            Role-based stock, sales, and reporting
          </div>
          <h1 className="text-4xl font-semibold leading-tight tracking-normal sm:text-5xl lg:text-6xl">
            A cleaner way to manage inventory for serious shops.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-600">
            Stockroom brings inventory, purchasing, POS, customers, audit logs, and alerts into one responsive workspace that feels ready for daily business.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link className="btn btn-dark h-12 gap-2 px-6" href={user ? "/dashboard" : "/signup"}>
              <LockKeyhole size={18} />
              Start securely
            </Link>
            <Link className="btn btn-light h-12 gap-2 px-6" href="#services">
              <ClipboardList size={18} />
              View services
            </Link>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              ["99.9%", "Uptime-ready"],
              ["3 roles", "Admin, manager, staff"],
              ["24/7", "Stock visibility"],
            ].map(([value, label]) => (
              <div className="rounded-lg border border-zinc-200 bg-white p-4" key={label}>
                <p className="text-2xl font-semibold">{value}</p>
                <p className="mt-1 text-sm text-zinc-500">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-xl shadow-zinc-900/5">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
            <div>
              <p className="text-sm font-semibold text-teal-700">Business pulse</p>
              <h2 className="text-2xl font-semibold">Today&apos;s overview</h2>
            </div>
            <span className="badge badge-success">Live</span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              [Boxes, "1,248", "Total products"],
              [Bell, "18", "Low stock alerts"],
              [CreditCard, "$8,430", "Today revenue"],
              [ChartNoAxesCombined, "31%", "Profit margin"],
            ].map(([Icon, value, label]) => (
              <div className="rounded-lg border border-zinc-100 bg-zinc-50 p-4" key={String(label)}>
                <div className="mb-4 grid size-10 place-items-center rounded-lg bg-white text-teal-700">
                  <Icon size={20} />
                </div>
                <p className="text-2xl font-semibold">{String(value)}</p>
                <p className="mt-1 text-sm text-zinc-500">{String(label)}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 overflow-hidden rounded-lg border border-zinc-100">
            <div className="grid grid-cols-[1fr_92px_72px_92px] bg-zinc-100 px-4 py-3 text-xs font-bold uppercase text-zinc-500">
              <span>Product</span>
              <span>SKU</span>
              <span>Qty</span>
              <span>Status</span>
            </div>
            {previewRows.map(([name, sku, qty, state]) => (
              <div className="grid grid-cols-[1fr_92px_72px_92px] border-t border-zinc-100 px-4 py-3 text-sm" key={sku}>
                <span className="font-semibold">{name}</span>
                <span className="text-zinc-500">{sku}</span>
                <span>{qty}</span>
                <span className="text-zinc-500">{state}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="services" className="border-y border-zinc-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">Services</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-normal">Everything your stock team needs.</h2>
            </div>
            <Link className="btn btn-light h-11 gap-2 px-4" href="/signup">
              <Sparkles size={18} />
              Build workspace
            </Link>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {services.map(({ icon: Icon, title, text }) => (
              <article className="rounded-lg border border-zinc-200 p-5" key={title}>
                <div className="grid size-11 place-items-center rounded-lg bg-teal-50 text-teal-700">
                  <Icon size={22} />
                </div>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-3 leading-7 text-zinc-600">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="analytics" className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">Analytics</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-normal">Reports that help businesses decide faster.</h2>
          <p className="mt-4 leading-7 text-zinc-600">
            Track revenue, low stock, dead stock, inventory valuation, purchases, and best-selling products from one dashboard.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            [BadgeDollarSign, "Revenue reports", "Daily sales, monthly revenue, profit, and payment methods."],
            [ScanBarcode, "Barcode workflows", "Scan products, generate labels, and keep checkout moving."],
            [Building2, "Multi-store ready", "Separate branch inventories with transfer and branch reporting."],
            [Headphones, "Alerts and support", "Notifications for stock, expiry, orders, and payments."],
          ].map(([Icon, title, text]) => (
            <article className="rounded-lg border border-zinc-200 bg-white p-5" key={String(title)}>
              <Icon className="text-teal-700" size={24} />
              <h3 className="mt-4 font-semibold">{String(title)}</h3>
              <p className="mt-2 leading-7 text-zinc-600">{String(text)}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="pricing" className="border-t border-zinc-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">Pricing</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-normal">Start small, grow into the full system.</h2>
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {plans.map((plan) => (
              <article className="rounded-lg border border-zinc-200 p-6" key={plan.name}>
                <h3 className="text-xl font-semibold">{plan.name}</h3>
                <p className="mt-3 text-zinc-600">{plan.text}</p>
                <p className="mt-6 text-4xl font-semibold">
                  {plan.price}
                  <span className="text-base font-medium text-zinc-500">/mo</span>
                </p>
                <div className="mt-6 grid gap-3">
                  {plan.points.map((point) => (
                    <p className="flex items-center gap-2 text-sm font-semibold text-zinc-700" key={point}>
                      <Check className="text-teal-700" size={17} />
                      {point}
                    </p>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-zinc-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-normal">Ready for a cleaner inventory workspace?</h2>
            <p className="mt-2 text-zinc-300">Open the dashboard, invite roles, and start tracking stock with confidence.</p>
          </div>
          <Link className="btn h-12 gap-2 bg-white px-6 text-zinc-950 hover:bg-zinc-200" href={user ? "/dashboard" : "/signup"}>
            <Building2 size={18} />
            Open workspace
          </Link>
        </div>
      </section>
    </main>
  );
}
