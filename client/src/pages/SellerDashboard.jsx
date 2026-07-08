import { ArrowRight, Boxes, ClipboardList, DollarSign, LayoutDashboard, PackagePlus, ShoppingBag, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';
import StatCard from '../components/StatCard.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';

const links = [
  { to: '/seller', label: 'Dashboard', description: 'Store pulse', end: true, icon: LayoutDashboard },
  { to: '/seller/products', label: 'Products', description: 'Create and edit listings', icon: ShoppingBag },
  { to: '/seller/orders', label: 'Orders', description: 'Fulfillment queue', icon: ClipboardList },
  { to: '/seller/inventory', label: 'Inventory', description: 'Stock health', icon: Boxes }
];

export default function SellerDashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/dashboard/seller').then(({ data }) => setData(data)); }, []);

  return (
    <DashboardLayout
      title="Seller Dashboard"
      eyebrow="Seller workspace"
      description="Track product performance, inventory pressure, and fulfillment work from one clean operations view."
      links={links}
      actions={<Link to="/seller/products" className="btn-primary bg-white text-slate-950 hover:bg-slate-200"><PackagePlus className="h-4 w-4" /> Add product</Link>}
    >
      {!data ? <Loader label="Loading seller stats" /> : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Active Products" value={data.stats.products} />
            <StatCard label="Inventory Units" value={data.stats.inventoryUnits} tone="sky" />
            <StatCard label="Seller Revenue" value={`$${data.stats.revenue.toFixed(2)}`} tone="amber" />
            <StatCard label="Open Shipments" value={data.stats.pendingShipments} tone="rose" />
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <section className="panel overflow-hidden">
              <div className="border-b border-slate-100 p-5">
                <h2 className="text-xl font-black text-slate-950">Store momentum</h2>
                <p className="mt-1 text-sm text-slate-600">A quick view of where your seller account needs attention.</p>
              </div>
              <div className="grid gap-0 md:grid-cols-3">
                {[
                  { label: 'Revenue per product', value: data.stats.products ? `$${(data.stats.revenue / data.stats.products).toFixed(2)}` : '$0.00', icon: DollarSign },
                  { label: 'Units per listing', value: data.stats.products ? Math.round(data.stats.inventoryUnits / data.stats.products) : 0, icon: Boxes },
                  { label: 'Fulfillment load', value: `${data.stats.pendingShipments} items`, icon: Truck }
                ].map((item) => (
                  <div key={item.label} className="border-b border-slate-100 p-5 md:border-b-0 md:border-r last:border-r-0">
                    <item.icon className="h-5 w-5 text-emerald-700" />
                    <p className="mt-4 text-2xl font-black text-slate-950">{item.value}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-500">{item.label}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black text-slate-950">Low stock watchlist</h2>
                  <p className="mt-1 text-sm text-slate-600">Restock these before they slow checkout.</p>
                </div>
                <Link to="/seller/inventory" className="text-sm font-black text-emerald-800">View all</Link>
              </div>
              <div className="mt-4 grid gap-3">
                {data.lowStock.length === 0 && <p className="rounded-md bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">All products have healthy inventory.</p>}
                {data.lowStock.map((product) => (
                  <div key={product._id} className="rounded-md border border-slate-100 bg-slate-50 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <strong className="line-clamp-1 text-sm text-slate-950">{product.name}</strong>
                      <span className="rounded-md bg-amber-100 px-2 py-1 text-xs font-black text-amber-800">{product.inventory} left</span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-amber-500" style={{ width: `${Math.max(8, Math.min(100, product.inventory * 10))}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black text-slate-950">Recent fulfillment</h2>
                <p className="mt-1 text-sm text-slate-600">Latest customer orders containing your products.</p>
              </div>
              <Link to="/seller/orders" className="inline-flex items-center gap-2 text-sm font-black text-emerald-800">
                Manage orders <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              {data.recentOrders.map((order) => (
                <div key={order._id} className="rounded-md border border-slate-100 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <strong className="text-sm text-slate-950">Order #{order._id.slice(-8)}</strong>
                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-black capitalize text-slate-700">{order.status}</span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{new Date(order.createdAt).toLocaleDateString()}</p>
                  <p className="mt-3 text-sm font-semibold text-slate-800">{order.items.length} seller item{order.items.length === 1 ? '' : 's'}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
