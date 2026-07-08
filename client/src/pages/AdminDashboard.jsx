import { AlertTriangle, ArrowRight, Boxes, ClipboardList, DollarSign, ShoppingBag, Tags, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';
import StatCard from '../components/StatCard.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { adminLinks } from '../utils/dashboardLinks.js';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/dashboard/admin').then(({ data }) => setData(data)); }, []);

  return (
    <DashboardLayout
      title="Admin Dashboard"
      eyebrow="Administrator workspace"
      description="Monitor marketplace health across users, products, revenue, inventory, and fulfillment."
      links={adminLinks}
      actions={<Link to="/admin/reports" className="btn-primary bg-white text-slate-950 hover:bg-slate-200"><DollarSign className="h-4 w-4" /> View reports</Link>}
    >
      {!data ? <Loader label="Loading admin analytics" /> : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            <StatCard label="Users" value={data.stats.users} />
            <StatCard label="Products" value={data.stats.products} tone="sky" />
            <StatCard label="Categories" value={data.stats.categories} tone="amber" />
            <StatCard label="Orders" value={data.stats.orders} />
            <StatCard label="Revenue" value={`$${data.stats.revenue.toFixed(2)}`} tone="sky" />
            <StatCard label="Pending Orders" value={data.stats.pendingOrders} tone="rose" />
          </div>

          <section className="grid gap-4 lg:grid-cols-4">
            {[
              { label: 'User base', value: data.stats.users, icon: Users, tone: 'text-emerald-700 bg-emerald-50' },
              { label: 'Catalog depth', value: data.stats.products, icon: ShoppingBag, tone: 'text-sky-700 bg-sky-50' },
              { label: 'Departments', value: data.stats.categories, icon: Tags, tone: 'text-amber-700 bg-amber-50' },
              { label: 'Stock alerts', value: data.lowStock.length, icon: AlertTriangle, tone: 'text-rose-700 bg-rose-50' }
            ].map((item) => (
              <div key={item.label} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
                <span className={`grid h-10 w-10 place-items-center rounded-md ${item.tone}`}>
                  <item.icon className="h-5 w-5" />
                </span>
                <p className="mt-4 text-2xl font-black text-slate-950">{item.value}</p>
                <p className="mt-1 text-sm font-semibold text-slate-500">{item.label}</p>
              </div>
            ))}
          </section>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <section className="panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-slate-950">Latest orders</h2>
                  <p className="mt-1 text-sm text-slate-600">Newest marketplace transactions and fulfillment states.</p>
                </div>
                <Link to="/admin/orders" className="inline-flex items-center gap-2 text-sm font-black text-emerald-800">
                  Manage orders <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-4 grid gap-3">
                {data.latestOrders.map((order) => (
                  <div key={order._id} className="grid gap-3 rounded-md border border-slate-100 bg-slate-50 p-4 text-sm md:grid-cols-[1fr_auto] md:items-center">
                    <div>
                      <strong className="text-slate-950">Order #{order._id.slice(-8)}</strong>
                      <p className="mt-1 text-slate-600">{order.customer?.name || 'Customer'} &middot; {new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-2 md:justify-end">
                      <span className="rounded-md bg-white px-2 py-1 text-xs font-black capitalize text-slate-700 ring-1 ring-slate-200">{order.status}</span>
                      <strong>${order.total.toFixed(2)}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-black text-slate-950">Inventory watch</h2>
                  <p className="mt-1 text-sm text-slate-600">Products near the restock threshold.</p>
                </div>
                <Link to="/admin/inventory" className="inline-flex items-center gap-2 text-sm font-black text-emerald-800">
                  View stock <Boxes className="h-4 w-4" />
                </Link>
              </div>
              <div className="mt-4 grid gap-3">
                {data.lowStock.map((product) => (
                  <div key={product._id} className="rounded-md border border-amber-100 bg-amber-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <strong className="line-clamp-1 text-sm text-amber-950">{product.name}</strong>
                      <span className="rounded-md bg-white px-2 py-1 text-xs font-black text-amber-800">{product.inventory} left</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-amber-700">{product.category?.name}</p>
                  </div>
                ))}
                {data.lowStock.length === 0 && (
                  <p className="rounded-md bg-emerald-50 p-4 text-sm font-bold text-emerald-800">No low-stock products right now.</p>
                )}
              </div>
            </section>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

