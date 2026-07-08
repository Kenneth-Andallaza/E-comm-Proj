import { CheckCircle2, PackageCheck, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';
import OrderTimeline from '../components/OrderTimeline.jsx';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [params] = useSearchParams();

  useEffect(() => {
    api.get('/orders/my').then(({ data }) => setOrders(data.orders)).finally(() => setLoading(false));
  }, []);

  return (
    <main className="page-shell py-8">
      <section className="mb-6 overflow-hidden rounded-md bg-slate-950 text-white">
        <div className="grid gap-4 p-6 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-emerald-300"><PackageCheck className="h-4 w-4" /> Customer orders</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">Order history</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Track checkout confirmations, order totals, and shipping status for every seeded purchase.</p>
          </div>
          <div className="rounded-md bg-white/10 px-4 py-3 text-sm font-black ring-1 ring-white/15">{orders.length} order{orders.length === 1 ? '' : 's'}</div>
        </div>
      </section>
      {params.get('confirmed') && (
        <div className="mt-4 flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5" /> Order confirmed.
        </div>
      )}
      {loading ? <Loader label="Loading orders" /> : (
        orders.length ? (
          <div className="mt-6 space-y-4">
            {orders.map((order) => (
            <article key={order._id} className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 p-5">
                <div>
                  <h2 className="font-black text-slate-950">Order #{order._id.slice(-8)}</h2>
                  <p className="text-sm text-slate-600">{new Date(order.createdAt).toLocaleDateString()} &middot; {order.status}</p>
                </div>
                <strong className="rounded-md bg-white px-3 py-2 text-slate-950 ring-1 ring-slate-200">${order.total.toFixed(2)}</strong>
              </div>
              <div className="px-5 pt-5">
                <OrderTimeline status={order.status} />
              </div>
              <div className="grid gap-3 p-5 md:grid-cols-2 xl:grid-cols-3">
                {order.items.map((item) => (
                  <div key={`${order._id}-${item.product?._id}`} className="flex gap-3 rounded-md bg-slate-50 p-3">
                    <img src={item.image} alt={item.name} className="h-16 w-16 rounded-md object-cover" />
                    <div className="text-sm">
                      <strong className="text-slate-950">{item.name}</strong>
                      <p className="mt-1 text-slate-600">Qty {item.quantity}</p>
                      <span className="mt-2 inline-flex rounded-md bg-emerald-50 px-2 py-1 text-xs font-black capitalize text-emerald-800">{item.shippingStatus}</span>
                      <OrderTimeline status={item.shippingStatus} type="shipping" />
                    </div>
                  </div>
                ))}
              </div>
            </article>
            ))}
          </div>
        ) : (
          <div className="panel grid min-h-80 place-items-center p-8 text-center">
            <div>
              <ShoppingBag className="mx-auto h-12 w-12 text-emerald-700" />
              <h2 className="mt-4 text-2xl font-black text-slate-950">No orders yet</h2>
              <p className="mt-2 text-sm text-slate-600">Checkout from your cart to create your first demo order.</p>
            </div>
          </div>
        )
      )}
    </main>
  );
}
