import { Filter, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios.js';
import ErrorAlert from '../components/ErrorAlert.jsx';
import Loader from '../components/Loader.jsx';
import Pagination from '../components/Pagination.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Products() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const featured = searchParams.get('featured') || '';

  useEffect(() => {
    setPage(1);
    setLoading(true);
    setError('');
    Promise.all([
      api.get('/products', { params: { search, category, featured } }),
      api.get('/categories'),
      user?.role === 'customer' ? api.get('/wishlist') : Promise.resolve({ data: { wishlist: { products: [] } } })
    ])
      .then(([productsRes, categoriesRes, wishlistRes]) => {
        setProducts(productsRes.data.products);
        setCategories(categoriesRes.data.categories);
        setWishlistIds((wishlistRes.data.wishlist.products || []).map((product) => product._id));
      })
      .catch((err) => setError(err.friendlyMessage))
      .finally(() => setLoading(false));
  }, [search, category, featured, user?._id, user?.role]);

  const sortedProducts = [...products].sort((a, b) => {
    if (sort === 'price-low') return a.price - b.price;
    if (sort === 'price-high') return b.price - a.price;
    if (sort === 'rating') return (b.rating || 0) - (a.rating || 0);
    if (sort === 'best-selling') return (b.salesCount || 0) - (a.salesCount || 0);
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
  const pageSize = 10;
  const totalPages = Math.ceil(sortedProducts.length / pageSize);
  const pagedProducts = sortedProducts.slice((page - 1) * pageSize, page * pageSize);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  }

  return (
    <main className="page-shell py-8">
      <section className="mb-6 overflow-hidden rounded-md bg-slate-950 text-white">
        <div className="grid gap-6 p-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-emerald-300">
              <Sparkles className="h-4 w-4" /> Customer catalog
            </p>
            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">Browse products</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Search, filter, save favorites, and add seeded products to your cart in one polished shopping flow.</p>
          </div>
          <div className="rounded-md bg-white/10 px-4 py-3 text-sm font-bold ring-1 ring-white/15">
            {products.length} product{products.length === 1 ? '' : 's'} shown
          </div>
        </div>
      </section>

      <div className="mb-6 rounded-md border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 lg:grid-cols-[minmax(260px,1fr)_230px_190px_auto]">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" value={search} placeholder="Search by product, brand, or detail" onChange={(event) => updateParam('search', event.target.value)} />
          </label>
          <select className="input" value={category} onChange={(event) => updateParam('category', event.target.value)}>
            <option value="">All categories</option>
            {categories.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
          </select>
          <select className="input" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}>
            <option value="newest">Newest</option>
            <option value="best-selling">Best selling</option>
            <option value="rating">Top rated</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
          <button className="btn-secondary" onClick={() => updateParam('featured', featured ? '' : 'true')}>
            {featured ? <SlidersHorizontal className="h-4 w-4" /> : <Filter className="h-4 w-4" />} {featured ? 'Show all' : 'Featured'}
          </button>
        </div>
      </div>
      <ErrorAlert message={error} />
      {loading ? <Loader label="Loading products" /> : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {pagedProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                isWishlisted={wishlistIds.includes(product._id)}
                onWishlist={(productId, saved) => {
                  setWishlistIds((ids) => (
                    saved
                      ? Array.from(new Set([...ids, productId]))
                      : ids.filter((id) => id !== productId)
                  ));
                }}
              />
            ))}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </main>
  );
}
