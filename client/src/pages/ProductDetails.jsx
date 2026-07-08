import { CheckCircle2, Heart, ShieldCheck, ShoppingCart, Star, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios.js';
import ErrorAlert from '../components/ErrorAlert.jsx';
import Loader from '../components/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  function load() {
    api.get(`/products/${id}`)
      .then(({ data }) => setProduct(data.product))
      .catch((err) => setError(err.friendlyMessage))
      .finally(() => setLoading(false));
  }

  useEffect(load, [id]);

  async function submitReview(event) {
    event.preventDefault();
    await api.post(`/products/${id}/reviews`, review);
    setReview({ rating: 5, comment: '' });
    setNotice('Review submitted.');
    showToast({ title: 'Review submitted', message: product.name });
    window.setTimeout(() => setNotice(''), 1800);
    load();
  }

  async function handleAddToCart() {
    if (!user) return navigate('/login');
    await addToCart(product._id, quantity);
    setNotice(`${quantity} item${quantity === 1 ? '' : 's'} added to cart.`);
    showToast({ title: 'Added to cart', message: `${quantity} x ${product.name}` });
    window.setTimeout(() => setNotice(''), 1800);
  }

  async function handleWishlist() {
    if (!user) return navigate('/login');
    await api.post(`/wishlist/${product._id}`);
    setNotice('Saved to wishlist.');
    showToast({ title: 'Saved to wishlist', message: product.name });
    window.setTimeout(() => setNotice(''), 1800);
  }

  if (loading) return <Loader label="Loading product" />;
  if (!product) return <main className="page-shell py-10"><ErrorAlert message={error || 'Product not found.'} /></main>;

  return (
    <main className="page-shell py-8">
      {notice && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-md bg-emerald-700 px-4 py-3 text-sm font-black text-white shadow-soft">
          <CheckCircle2 className="h-5 w-5" /> {notice}
        </div>
      )}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(420px,0.85fr)]">
        <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
          <img src={product.images?.[0]} alt={product.name} className="h-full max-h-[720px] min-h-[420px] w-full object-cover" />
        </div>
        <section className="h-fit rounded-md border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-emerald-700">{product.category?.name}</p>
            <h1 className="mt-2 text-3xl font-black leading-tight text-slate-950 sm:text-5xl">{product.name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 font-black text-amber-700"><Star className="h-4 w-4 fill-amber-500" /> {product.rating}</span>
              <span>{product.reviewCount} reviews</span>
              <span>{product.inventory} in stock</span>
            </div>
          </div>
          <div className="mt-6 flex items-end justify-between gap-4">
            <p className="text-4xl font-black text-slate-950">${product.price.toFixed(2)}</p>
            {product.compareAtPrice && <p className="text-sm font-bold text-slate-400 line-through">${product.compareAtPrice.toFixed(2)}</p>}
          </div>
          <p className="mt-5 leading-7 text-slate-700">{product.description}</p>

          <div className="mt-6 grid gap-2 rounded-md bg-slate-50 p-4 sm:grid-cols-2">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-700"><Truck className="h-4 w-4 text-emerald-700" /> Fast demo checkout</span>
            <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-700"><ShieldCheck className="h-4 w-4 text-emerald-700" /> JWT protected orders</span>
          </div>

          <div className="mt-6 grid gap-2 sm:grid-cols-[120px_1fr_auto]">
            <input className="input" type="number" min="1" max={product.inventory} value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(product.inventory, Number(event.target.value))))} />
            <button className="btn-primary" disabled={user?.role && user.role !== 'customer' || product.inventory === 0} onClick={handleAddToCart}>
              <ShoppingCart className="h-4 w-4" /> Add to cart
            </button>
            <button className="btn-secondary px-3" disabled={user?.role && user.role !== 'customer'} onClick={handleWishlist} title="Wishlist">
              <Heart className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>

      <section className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="panel p-5">
          <h2 className="text-xl font-black text-slate-950">Reviews</h2>
          <div className="mt-4 space-y-4">
            {product.reviews.map((item) => (
              <article key={item._id} className="border-b border-slate-100 pb-4 last:border-0">
                <div className="flex items-center justify-between">
                  <strong>{item.name}</strong>
                  <span className="text-sm text-amber-600">{item.rating}/5</span>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-700">{item.comment}</p>
              </article>
            ))}
          </div>
        </div>
        {user?.role === 'customer' && (
          <form onSubmit={submitReview} className="panel h-fit space-y-4 p-5">
            <h2 className="text-xl font-black text-slate-950">Write a review</h2>
            <select className="input" value={review.rating} onChange={(event) => setReview({ ...review, rating: Number(event.target.value) })}>
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}
            </select>
            <textarea className="input min-h-28" required value={review.comment} onChange={(event) => setReview({ ...review, comment: event.target.value })} />
            <button className="btn-primary w-full">Submit review</button>
          </form>
        )}
      </section>
    </main>
  );
}
