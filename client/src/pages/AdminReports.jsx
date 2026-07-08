import { BarChart3, ClipboardList, DollarSign, ShoppingBag, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';
import StatCard from '../components/StatCard.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { adminLinks } from '../utils/dashboardLinks.js';

export default function AdminReports() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/dashboard/reports/sales').then(({ data }) => setData(data)); }, []);

  const maxProductSales = data ? Math.max(...data.topProducts.map((product) => product.salesCount), 1) : 1;
  const maxMonthlyRevenue = data ? Math.max(...Object.values(data.monthly), 1) : 1;

  return (
    <DashboardLayout
      title="Sales Reports"
      eyebrow="Administrator workspace"
      description="Review marketplace revenue, order status mix, product performance, and monthly sales trends."
      links={adminLinks}
    >
      {!data ? <Loader label="Loading reports" /> : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total revenue" value={`$${data.totalRevenue.toFixed(2)}`} />
            <StatCard label="Total orders" value={data.totalOrders} tone="sky" />
            <StatCard label="Top products" value={data.topProducts.length} tone="amber" />
            <StatCard label="Revenue months" value={Object.keys(data.monthly).length} tone="rose" />
          </div>

          <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="panel p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-md bg-emerald-50 text-emerald-800"><TrendingUp className="h-5 w-5" /></span>
                <div>
                  <h2 className="text-xl font-black text-slate-950">Revenue by month</h2>
                  <p className="mt-1 text-sm text-slate-600">A compact view of seeded order revenue over time.</p>
                </div>
              </div>
              <div className="mt-5 grid gap-3">
                {Object.entries(data.monthly).map(([month, revenue]) => (
                  <div key={month} className="grid gap-2">
                    <div className="flex justify-between text-sm">
                      <strong className="text-slate-950">{month}</strong>
                      <span className="font-bold text-slate-600">${revenue.toFixed(2)}</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-emerald-700" style={{ width: `${Math.max(5, (revenue / maxMonthlyRevenue) * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-md bg-sky-50 text-sky-800"><ClipboardList className="h-5 w-5" /></span>
                <div>
                  <h2 className="text-xl font-black text-slate-950">Order status mix</h2>
                  <p className="mt-1 text-sm text-slate-600">Revenue and volume grouped by order state.</p>
                </div>
              </div>
              <div className="mt-5 grid gap-3">
                {data.byStatus.map((status) => (
                  <div key={status._id} className="rounded-md border border-slate-100 bg-slate-50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <strong className="capitalize text-slate-950">{status._id}</strong>
                      <span className="rounded-md bg-white px-2 py-1 text-xs font-black text-slate-700 ring-1 ring-slate-200">{status.count} orders</span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-emerald-800">${status.revenue.toFixed(2)} revenue</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="panel p-5">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-md bg-amber-50 text-amber-800"><ShoppingBag className="h-5 w-5" /></span>
              <div>
                <h2 className="text-xl font-black text-slate-950">Top products</h2>
                <p className="mt-1 text-sm text-slate-600">Best-performing products by seeded sales count.</p>
              </div>
            </div>
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {data.topProducts.map((product, index) => (
                <article key={product._id} className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-slate-950 text-sm font-black text-white">#{index + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="line-clamp-1 font-black text-slate-950">{product.name}</h3>
                          <p className="mt-1 text-sm text-slate-600">{product.category?.name}</p>
                        </div>
                        <strong>${product.price.toFixed(2)}</strong>
                      </div>
                      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full rounded-full bg-amber-500" style={{ width: `${Math.max(5, (product.salesCount / maxProductSales) * 100)}%` }} />
                      </div>
                      <p className="mt-2 text-xs font-black text-slate-500">{product.salesCount} sold</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-md border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-start gap-3">
              <DollarSign className="mt-1 h-5 w-5 text-emerald-800" />
              <div>
                <h2 className="font-black text-emerald-950">Report summary</h2>
                <p className="mt-1 text-sm leading-6 text-emerald-800">
                  The marketplace has processed {data.totalOrders} non-cancelled orders for ${data.totalRevenue.toFixed(2)} in total tracked revenue.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}

