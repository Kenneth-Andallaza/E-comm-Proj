import { Boxes, ClipboardList, LayoutDashboard, ShoppingBag, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';
import OrderTimeline from '../components/OrderTimeline.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { adminLinks } from '../utils/dashboardLinks.js';

const sellerLinks = [
  { to: '/seller', label: 'Dashboard', description: 'Store pulse', end: true, icon: LayoutDashboard },
  { to: '/seller/products', label: 'Products', description: 'Create and edit listings', icon: ShoppingBag },
  { to: '/seller/orders', label: 'Orders', description: 'Fulfillment queue', icon: ClipboardList },
  { to: '/seller/inventory', label: 'Inventory', description: 'Stock health', icon: Boxes }
];

const shippingStatuses = ['processing', 'packed', 'shipped', 'delivered', 'cancelled'];

function statusClass(status) {
  if (status === 'delivered') return 'bg-emerald-100 text-emerald-800';
  if (status === 'shipped') return 'bg-sky-100 text-sky-800';
  if (status === 'cancelled') return 'bg-rose-100 text-rose-800';
  return 'bg-amber-100 text-amber-800';
}

export default function SellerOrders({ admin = false }) {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  function load() {
    setLoading(true);
    api.get(admin ? '/orders' : '/orders/seller').then(({ data }) => setOrders(data.orders)).finally(() => setLoading(false));
  }

  useEffect(load, [admin]);

  async function update(orderId, payload) {
    await api.put(`/orders/${orderId}/status`, payload);
    showToast({ title: 'Order updated', message: payload.status ? `Order status changed to ${payload.status}.` : `Shipping status changed to ${payload.shippingStatus}.` });
    load();
  }

  const visibleOrders = orders.filter((order) => {
    if (statusFilter === 'all') return true;
    return order.status === statusFilter || order.items.some((item) => item.shippingStatus === statusFilter);
  });
  const openItems = orders.reduce(
    (sum, order) => sum + order.items.filter((item) => !['delivered', 'cancelled'].includes(item.shippingStatus)).length,
    0
  );
  const lineItems = orders.reduce((sum, order) => sum + order.items.length, 0);

  return (
    <DashboardLayout
      title={admin ? 'Order Management' : 'Seller Orders'}
      eyebrow={admin ? 'Administrator' : 'Seller workspace'}
      description={admin ? 'Monitor every order and update marketplace order status.' : 'Review customer orders for your products and move each item through fulfillment.'}
      links={admin ? adminLinks : sellerLinks}
    >
      {loading ? <Loader label="Loading orders" /> : (
        <div className="space-y-5">
          <section className="grid gap-4 md:grid-cols-3">
            <div className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
              <Truck className="h-5 w-5 text-emerald-700" />
              <p className="mt-3 text-2xl font-black text-slate-950">{openItems}</p>
              <p className="text-sm font-semibold text-slate-500">Open fulfillment items</p>
            </div>
            <div className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
              <ClipboardList className="h-5 w-5 text-sky-700" />
              <p className="mt-3 text-2xl font-black text-slate-950">{orders.length}</p>
              <p className="text-sm font-semibold text-slate-500">Orders in view</p>
            </div>
            <div className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
              <ShoppingBag className="h-5 w-5 text-amber-700" />
              <p className="mt-3 text-2xl font-black text-slate-950">{lineItems}</p>
              <p className="text-sm font-semibold text-slate-500">Seller line items</p>
            </div>
          </section>

          <section className="panel p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-950">Fulfillment queue</h2>
                <p className="mt-1 text-sm text-slate-600">Update shipping status per product line item.</p>
              </div>
              <select className="input max-w-56" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="all">All statuses</option>
                {shippingStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
              </select>
            </div>
          </section>

          {visibleOrders.map((order) => (
            <article key={order._id} className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 p-5">
                <div>
                  <h2 className="font-black text-slate-950">Order #{order._id.slice(-8)}</h2>
                  <p className="text-sm text-slate-600">
                    {order.customer?.name || 'Customer'} &middot; {new Date(order.createdAt).toLocaleDateString()} &middot; ${order.total.toFixed(2)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-white px-3 py-2 text-xs font-black capitalize text-slate-700 ring-1 ring-slate-200">{order.status}</span>
                  {admin && (
                    <select className="input w-44" value={order.status} onChange={(event) => update(order._id, { status: event.target.value })}>
                      {['pending', 'paid', 'processing', 'shipped', 'completed', 'cancelled'].map((status) => <option key={status}>{status}</option>)}
                    </select>
                  )}
                </div>
              </div>
              <div className="space-y-3 p-5">
                {order.items.map((item) => (
                  <div key={`${order._id}-${item.product?._id || item.name}`} className="grid gap-4 rounded-md border border-slate-100 bg-white p-3 md:grid-cols-[1fr_190px] md:items-center">
                    <div className="flex gap-3">
                      <img src={item.image} alt={item.name} className="h-14 w-14 rounded-md object-cover" />
                      <div className="text-sm">
                        <strong className="text-slate-950">{item.name}</strong>
                        <p className="text-slate-600">Qty {item.quantity} &middot; ${item.price.toFixed(2)}</p>
                        <span className={`mt-2 inline-flex rounded-md px-2 py-1 text-xs font-black capitalize ${statusClass(item.shippingStatus)}`}>
                          {item.shippingStatus}
                        </span>
                        <OrderTimeline status={item.shippingStatus} type="shipping" />
                      </div>
                    </div>
                    <select className="input" value={item.shippingStatus} onChange={(event) => update(order._id, { shippingStatus: event.target.value, productId: item.product?._id })}>
                      {shippingStatuses.map((status) => <option key={status}>{status}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
