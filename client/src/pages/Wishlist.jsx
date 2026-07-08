import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/axios.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import Loader from '../components/Loader.jsx';
import ProductCard from '../components/ProductCard.jsx';

export default function Wishlist() {
  const [wishlist, setWishlist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pendingRemove, setPendingRemove] = useState(null);

  function load() {
    api.get('/wishlist').then(({ data }) => setWishlist(data.wishlist)).finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function remove(productId) {
    const { data } = await api.delete(`/wishlist/${productId}`);
    setWishlist(data.wishlist);
    setPendingRemove(null);
  }

  return (
    <main className="page-shell py-8">
      <section className="mb-6 overflow-hidden rounded-md bg-slate-950 text-white">
        <div className="grid gap-4 p-6 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-emerald-300"><Heart className="h-4 w-4" /> Saved products</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">Wishlist</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Keep favorites close and move them into your cart whenever you are ready.</p>
          </div>
          <div className="rounded-md bg-white/10 px-4 py-3 text-sm font-black ring-1 ring-white/15">{wishlist?.products?.length || 0} saved</div>
        </div>
      </section>
      {loading ? <Loader label="Loading wishlist" /> : (
        wishlist?.products?.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {wishlist.products.map((product) => (
            <div key={product._id} className="relative">
              <ProductCard product={product} onWishlist={load} isWishlisted />
              <button className="absolute right-3 top-3 rounded-md bg-white p-2 shadow-soft" onClick={() => setPendingRemove(product)} title="Remove">
                <Trash2 className="h-4 w-4 text-rose-600" />
              </button>
            </div>
            ))}
          </div>
        ) : (
          <div className="panel grid min-h-80 place-items-center p-8 text-center">
            <div>
              <ShoppingBag className="mx-auto h-12 w-12 text-emerald-700" />
              <h2 className="mt-4 text-2xl font-black text-slate-950">No saved products yet</h2>
              <p className="mt-2 text-sm text-slate-600">Use the heart button on products to build your wishlist.</p>
            </div>
          </div>
        )
      )}
      <ConfirmModal
        open={Boolean(pendingRemove)}
        title="Remove from wishlist?"
        message={pendingRemove ? `Remove "${pendingRemove.name}" from your saved products?` : ''}
        confirmLabel="Remove"
        cancelLabel="Keep saved"
        onCancel={() => setPendingRemove(null)}
        onConfirm={() => remove(pendingRemove._id)}
      />
    </main>
  );
}
