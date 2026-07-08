import { Check, Heart, ShoppingCart, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api from '../api/axios.js';
import ConfirmModal from './ConfirmModal.jsx';

export default function ProductCard({ product, onWishlist, isWishlisted = false }) {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [saved, setSaved] = useState(isWishlisted);
  const [confirmRemove, setConfirmRemove] = useState(false);

  useEffect(() => {
    setSaved(isWishlisted);
  }, [isWishlisted]);

  async function handleWishlist() {
    if (!user) return navigate('/login');

    if (saved) {
      setConfirmRemove(true);
      return;
    }

    await api.post(`/wishlist/${product._id}`);
    setSaved(true);
    setStatus('Saved');
    showToast({ title: 'Saved to wishlist', message: product.name });
    window.setTimeout(() => setStatus(''), 1600);
    if (onWishlist) onWishlist(product._id, true);
  }

  async function handleAddToCart() {
    if (!user) return navigate('/login');
    await addToCart(product._id);
    setStatus('Added');
    showToast({ title: 'Added to cart', message: product.name });
    window.setTimeout(() => setStatus(''), 1600);
  }

  async function removeFromWishlist() {
    await api.delete(`/wishlist/${product._id}`);
    setSaved(false);
    setConfirmRemove(false);
    setStatus('Removed');
    showToast({ title: 'Removed from wishlist', message: product.name, type: 'info' });
    window.setTimeout(() => setStatus(''), 1600);
    if (onWishlist) onWishlist(product._id, false);
  }

  return (
    <>
      <article className="group overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-soft">
        <Link to={`/products/${product._id}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
          <img src={product.images?.[0]} alt={product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2.5 py-1 text-xs font-black text-slate-950 shadow-sm">
            {product.inventory > 0 ? `${product.inventory} left` : 'Sold out'}
          </span>
          {status && (
            <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-emerald-700 px-2.5 py-1 text-xs font-black text-white shadow-sm">
              <Check className="h-3.5 w-3.5" /> {status}
            </span>
          )}
        </Link>
        <div className="space-y-4 p-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.14em] text-emerald-700">{product.category?.name}</p>
            <Link to={`/products/${product._id}`} className="mt-1 line-clamp-2 min-h-12 text-base font-black leading-6 text-slate-950 hover:text-emerald-800">
              {product.name}
            </Link>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-lg font-black text-slate-950">${product.price?.toFixed(2)}</span>
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-xs font-black text-amber-700">
              <Star className="h-4 w-4 fill-amber-500" /> {product.rating || 0}
            </span>
          </div>
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <button
              className="btn-primary py-2"
              disabled={user?.role && user.role !== 'customer' || product.inventory === 0}
              onClick={handleAddToCart}
              title={!user ? 'Log in as a customer to add items' : 'Add to cart'}
            >
              <ShoppingCart className="h-4 w-4" /> Add to cart
            </button>
            <button
              className={`btn-secondary px-3 py-2 ${saved ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100' : ''}`}
              disabled={user?.role && user.role !== 'customer'}
              onClick={handleWishlist}
              title={saved ? 'Saved to wishlist' : 'Save to wishlist'}
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-rose-600 text-rose-600' : ''}`} />
            </button>
          </div>
        </div>
      </article>
      <ConfirmModal
        open={confirmRemove}
        title="Remove from wishlist?"
        message={`Remove "${product.name}" from your saved products? You can add it again anytime.`}
        confirmLabel="Remove"
        cancelLabel="Keep saved"
        onCancel={() => setConfirmRemove(false)}
        onConfirm={removeFromWishlist}
      />
    </>
  );
}
