import { ArrowRight, Minus, PackageCheck, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Cart() {
  const { cart, loading, refreshCart, updateQuantity, removeFromCart } = useCart();
  useEffect(() => { refreshCart(); }, []);

  const items = cart?.items || [];
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal > 100 || subtotal === 0 ? 0 : 8.99;
  const tax = subtotal * 0.0825;
  const total = subtotal + shipping + tax;

  return (
    <main className="page-shell py-8">
      <section className="mb-6 overflow-hidden rounded-md bg-slate-950 text-white">
        <div className="grid gap-4 p-6 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-300">Customer checkout</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">Shopping cart</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Review quantities, remove items, and move into checkout when your cart is ready.</p>
          </div>
          <div className="rounded-md bg-white/10 px-4 py-3 text-sm font-black ring-1 ring-white/15">{items.length} item group{items.length === 1 ? '' : 's'}</div>
        </div>
      </section>
      {loading ? <Loader label="Loading cart" /> : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
          <section className="space-y-3">
            {items.length === 0 && (
              <div className="panel grid min-h-80 place-items-center p-8 text-center">
                <div>
                  <ShoppingBag className="mx-auto h-12 w-12 text-emerald-700" />
                  <h2 className="mt-4 text-2xl font-black text-slate-950">Your cart is empty</h2>
                  <p className="mt-2 text-sm text-slate-600">Add products from the catalog to start a checkout flow.</p>
                  <Link className="btn-primary mt-5" to="/products">Browse products</Link>
                </div>
              </div>
            )}
            {items.map((item) => (
              <article key={item.product._id} className="panel grid gap-4 p-4 sm:grid-cols-[132px_minmax(0,1fr)_auto]">
                <img src={item.product.images?.[0]} alt={item.product.name} className="h-32 w-full rounded-md object-cover sm:w-32" />
                <div className="min-w-0">
                  <h2 className="line-clamp-2 text-lg font-black text-slate-950">{item.product.name}</h2>
                  <p className="mt-1 text-sm font-semibold text-slate-500">${item.product.price.toFixed(2)} each</p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center overflow-hidden rounded-md border border-slate-200 bg-white">
                      <button className="p-2 transition hover:bg-slate-50" onClick={() => updateQuantity(item.product._id, Math.max(1, item.quantity - 1))} title="Decrease quantity"><Minus className="h-4 w-4" /></button>
                      <span className="w-12 text-center text-sm font-black">{item.quantity}</span>
                      <button className="p-2 transition hover:bg-slate-50" onClick={() => updateQuantity(item.product._id, item.quantity + 1)} title="Increase quantity"><Plus className="h-4 w-4" /></button>
                    </div>
                    <span className="rounded-md bg-emerald-50 px-2 py-1 text-xs font-black text-emerald-800">{item.product.inventory} in stock</span>
                  </div>
                </div>
                <div className="flex flex-col items-start gap-3 sm:items-end">
                  <strong className="text-lg text-slate-950">${(item.product.price * item.quantity).toFixed(2)}</strong>
                  <button className="btn-secondary h-fit px-3" onClick={() => removeFromCart(item.product._id)} title="Remove">
                    <Trash2 className="h-4 w-4 text-rose-600" /> Remove
                  </button>
                </div>
              </article>
            ))}
          </section>
          <aside className="sticky top-24 h-fit rounded-md border border-slate-200 bg-white p-5 shadow-soft">
            <h2 className="text-xl font-black text-slate-950">Order summary</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-slate-600">Subtotal</span><strong>${subtotal.toFixed(2)}</strong></div>
              <div className="flex justify-between"><span className="text-slate-600">Shipping</span><strong>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</strong></div>
              <div className="flex justify-between"><span className="text-slate-600">Estimated tax</span><strong>${tax.toFixed(2)}</strong></div>
              <div className="border-t border-slate-100 pt-3 flex justify-between text-base"><span className="font-black">Total</span><strong>${total.toFixed(2)}</strong></div>
            </div>
            <div className="mt-5 space-y-2 rounded-md bg-slate-50 p-4 text-sm font-semibold text-slate-700">
              <p className="flex items-center gap-2"><Truck className="h-4 w-4 text-emerald-700" /> Free shipping over $100</p>
              <p className="flex items-center gap-2"><PackageCheck className="h-4 w-4 text-emerald-700" /> Stock checked during checkout</p>
            </div>
            <Link className={`btn-primary mt-5 w-full ${!items.length ? 'pointer-events-none opacity-60' : ''}`} to="/checkout">
              Checkout <ArrowRight className="h-4 w-4" />
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
