import { AlertTriangle, Boxes, ClipboardList, LayoutDashboard, PackageCheck, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';
import StatCard from '../components/StatCard.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { adminLinks } from '../utils/dashboardLinks.js';

const sellerLinks = [
  { to: '/seller', label: 'Dashboard', description: 'Store pulse', end: true, icon: LayoutDashboard },
  { to: '/seller/products', label: 'Products', description: 'Create and edit listings', icon: ShoppingBag },
  { to: '/seller/orders', label: 'Orders', description: 'Fulfillment queue', icon: ClipboardList },
  { to: '/seller/inventory', label: 'Inventory', description: 'Stock health', icon: Boxes }
];

export default function Inventory({ admin = false }) {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/dashboard/inventory').then(({ data }) => setData(data)); }, []);

  const maxInventory = data ? Math.max(...data.products.map((product) => product.inventory), 1) : 1;

  return (
    <DashboardLayout
      title={admin ? 'Inventory Management' : 'Inventory'}
      eyebrow={admin ? 'Administrator' : 'Seller workspace'}
      description={admin ? 'Audit marketplace stock levels and identify products needing attention.' : 'See which listings are healthy, low, or out of stock before customers hit checkout.'}
      links={admin ? adminLinks : sellerLinks}
    >
      {!data ? <Loader label="Loading inventory" /> : (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="SKUs" value={data.summary.totalSkus} />
            <StatCard label="Units" value={data.summary.totalUnits} tone="sky" />
            <StatCard label="Low Stock" value={data.summary.lowStock} tone="amber" />
            <StatCard label="Out of Stock" value={data.summary.outOfStock} tone="rose" />
          </div>
          <section className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-md border border-emerald-200 bg-emerald-50 p-5">
              <PackageCheck className="h-5 w-5 text-emerald-800" />
              <p className="mt-3 text-lg font-black text-emerald-950">Healthy stock</p>
              <p className="mt-1 text-sm leading-6 text-emerald-800">{data.products.filter((product) => product.inventory > 8).length} products have comfortable inventory.</p>
            </div>
            <div className="rounded-md border border-amber-200 bg-amber-50 p-5">
              <AlertTriangle className="h-5 w-5 text-amber-800" />
              <p className="mt-3 text-lg font-black text-amber-950">Restock watch</p>
              <p className="mt-1 text-sm leading-6 text-amber-800">{data.summary.lowStock} products are low or need a restock plan.</p>
            </div>
          </section>

          <section className="panel overflow-hidden">
            <div className="border-b border-slate-100 p-5">
              <h2 className="text-xl font-black text-slate-950">Stock ledger</h2>
              <p className="mt-1 text-sm text-slate-600">Sorted from lowest stock to highest.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-slate-100"><tr><th className="p-3">Product</th><th className="p-3">Category</th>{admin && <th className="p-3">Seller</th>}<th className="p-3">Inventory</th><th className="p-3">Stock depth</th><th className="p-3">Status</th></tr></thead>
              <tbody>
                {data.products.map((product) => (
                  <tr key={product._id} className="border-t border-slate-100">
                    <td className="p-3 font-semibold">{product.name}</td>
                    <td className="p-3">{product.category?.name}</td>
                    {admin && <td className="p-3">{product.seller?.name}</td>}
                    <td className="p-3 font-black text-slate-950">{product.inventory}</td>
                    <td className="p-3">
                      <div className="h-2 w-40 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full ${product.inventory <= 8 ? 'bg-amber-500' : 'bg-emerald-600'}`}
                          style={{ width: `${Math.max(4, (product.inventory / maxInventory) * 100)}%` }}
                        />
                      </div>
                    </td>
                    <td className="p-3">
                      <span className={`rounded-md px-2 py-1 text-xs font-black ${product.inventory === 0 ? 'bg-rose-100 text-rose-800' : product.inventory <= 8 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {product.inventory === 0 ? 'Out' : product.inventory <= 8 ? 'Low' : 'Healthy'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
