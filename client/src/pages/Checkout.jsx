import { useEffect, useState } from 'react';
import { CreditCard, LockKeyhole, MapPin, PackageCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import ErrorAlert from '../components/ErrorAlert.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Checkout() {
  const { user } = useAuth();
  const { cart, refreshCart, setCart } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [address, setAddress] = useState(user?.address || { street: '', city: '', state: '', postalCode: '', country: 'United States' });

  useEffect(() => { refreshCart(); }, []);

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/orders/checkout', { shippingAddress: address });
      setCart({ items: [] });
      navigate(`/orders?confirmed=${data.order._id}`);
    } catch (err) {
      setError(err.friendlyMessage);
    }
  }

  const subtotal = cart?.items?.reduce((sum, item) => sum + item.product.price * item.quantity, 0) || 0;
  const shipping = subtotal > 100 || subtotal === 0 ? 0 : 8.99;
  const tax = subtotal * 0.0825;
  const total = subtotal + shipping + tax;

  return (
    <main className="page-shell py-8">
      <section className="mb-6 overflow-hidden rounded-md bg-slate-950 text-white">
        <div className="p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-300">Secure demo checkout</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">Checkout</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Place a seeded demo order, clear your cart, and view confirmation in order history.</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <form onSubmit={submit} className="panel space-y-5 p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-md bg-emerald-50 text-emerald-800"><MapPin className="h-5 w-5" /></span>
            <div>
              <h2 className="text-2xl font-black text-slate-950">Shipping address</h2>
              <p className="mt-1 text-sm text-slate-600">Use the demo profile address or enter a new one.</p>
            </div>
          </div>
          <ErrorAlert message={error} />
          <div className="grid gap-4 sm:grid-cols-2">
            {['street', 'city', 'state', 'postalCode'].map((field) => (
              <label key={field} className={`block space-y-2 ${field === 'street' ? 'sm:col-span-2' : ''}`}>
                <span className="label">{field === 'postalCode' ? 'Postal code' : field[0].toUpperCase() + field.slice(1)}</span>
                <input className="input" required value={address[field] || ''} onChange={(event) => setAddress({ ...address, [field]: event.target.value })} />
              </label>
            ))}
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-sm font-black text-slate-950"><CreditCard className="h-4 w-4 text-emerald-700" /> Demo payment</p>
            <p className="mt-1 text-sm leading-6 text-slate-600">No real payment is collected. Orders are created with the seeded demo payment method.</p>
          </div>

          <button className="btn-primary w-full" disabled={!cart?.items?.length}>
            <LockKeyhole className="h-4 w-4" /> Place order
          </button>
        </form>

        <aside className="sticky top-24 h-fit rounded-md border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="text-xl font-black text-slate-950">Order total</h2>
          <div className="mt-4 max-h-72 space-y-3 overflow-auto pr-1">
            {cart?.items?.map((item) => (
              <div key={item.product._id} className="flex gap-3 rounded-md bg-slate-50 p-3">
                <img src={item.product.images?.[0]} alt={item.product.name} className="h-14 w-14 rounded-md object-cover" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="line-clamp-1 font-black text-slate-950">{item.product.name}</p>
                  <p className="text-slate-600">Qty {item.quantity}</p>
                </div>
                <strong className="text-sm">${(item.product.price * item.quantity).toFixed(2)}</strong>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-600">Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
            <div className="flex justify-between"><span className="text-slate-600">Shipping</span><strong>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</strong></div>
            <div className="flex justify-between"><span className="text-slate-600">Estimated tax</span><strong>${tax.toFixed(2)}</strong></div>
            <div className="border-t border-slate-100 pt-3 flex justify-between text-base"><span className="font-black">Total</span><strong>${total.toFixed(2)}</strong></div>
          </div>
          <p className="mt-5 flex items-center gap-2 rounded-md bg-emerald-50 p-3 text-sm font-bold text-emerald-800">
            <PackageCheck className="h-4 w-4" /> Inventory updates when the order is placed.
          </p>
      </aside>
      </div>
    </main>
  );
}
