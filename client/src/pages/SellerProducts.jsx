import { Boxes, ClipboardList, Edit3, ImageIcon, LayoutDashboard, PackagePlus, Plus, Search, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../api/axios.js';
import ErrorAlert from '../components/ErrorAlert.jsx';
import Loader from '../components/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { adminLinks } from '../utils/dashboardLinks.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import Pagination from '../components/Pagination.jsx';

const links = [
  { to: '/seller', label: 'Dashboard', description: 'Store pulse', end: true, icon: LayoutDashboard },
  { to: '/seller/products', label: 'Products', description: 'Create and edit listings', icon: ShoppingBag },
  { to: '/seller/orders', label: 'Orders', description: 'Fulfillment queue', icon: ClipboardList },
  { to: '/seller/inventory', label: 'Inventory', description: 'Stock health', icon: Boxes }
];

const emptyForm = { name: '', description: '', price: '', compareAtPrice: '', category: '', brand: '', inventory: 10, images: [''], featured: false };

export default function SellerProducts({ admin = false }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [stockFilter, setStockFilter] = useState('all');
  const [sort, setSort] = useState('name');
  const [page, setPage] = useState(1);
  const [pendingArchive, setPendingArchive] = useState(null);

  const layoutLinks = admin ? adminLinks : links;

  const filteredProducts = products.filter((product) => {
    const matchesQuery = `${product.name} ${product.brand || ''} ${product.category?.name || ''}`.toLowerCase().includes(query.toLowerCase());
    const matchesStock =
      stockFilter === 'all' ||
      (stockFilter === 'low' && product.inventory <= 8) ||
      (stockFilter === 'healthy' && product.inventory > 8);
    return matchesQuery && matchesStock;
  });
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sort === 'stock-low') return a.inventory - b.inventory;
    if (sort === 'stock-high') return b.inventory - a.inventory;
    if (sort === 'price-high') return b.price - a.price;
    if (sort === 'price-low') return a.price - b.price;
    if (sort === 'sales') return (b.salesCount || 0) - (a.salesCount || 0);
    return a.name.localeCompare(b.name);
  });
  const pageSize = 8;
  const totalPages = Math.ceil(sortedProducts.length / pageSize);
  const pagedProducts = sortedProducts.slice((page - 1) * pageSize, page * pageSize);

  function load() {
    setLoading(true);
    Promise.all([api.get('/products', { params: admin ? {} : { seller: user?._id } }), api.get('/categories')])
      .then(([productsRes, categoriesRes]) => {
        setProducts(productsRes.data.products);
        setCategories(categoriesRes.data.categories);
      })
      .finally(() => setLoading(false));
  }

  useEffect(load, [admin, user?._id]);

  function edit(product) {
    setEditing(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      compareAtPrice: product.compareAtPrice || '',
      category: product.category?._id,
      brand: product.brand || '',
      inventory: product.inventory,
      images: product.images?.length ? product.images : [''],
      featured: product.featured
    });
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    const payload = { ...form, price: Number(form.price), compareAtPrice: Number(form.compareAtPrice || 0), inventory: Number(form.inventory), images: form.images.filter(Boolean) };
    try {
      if (editing) await api.put(`/products/${editing}`, payload);
      else await api.post('/products', payload);
      showToast({ title: editing ? 'Product updated' : 'Product created', message: form.name });
      setForm(emptyForm);
      setEditing(null);
      load();
    } catch (err) {
      setError(err.response?.data?.errors?.[0]?.message || err.friendlyMessage);
    }
  }

  async function remove(productId) {
    await api.delete(`/products/${productId}`);
    showToast({ title: 'Product archived', message: pendingArchive?.name, type: 'info' });
    setPendingArchive(null);
    load();
  }

  function resetForm() {
    setForm(emptyForm);
    setEditing(null);
    setError('');
  }

  return (
    <DashboardLayout
      title={admin ? 'Product Management' : 'Seller Products'}
      eyebrow={admin ? 'Administrator' : 'Seller workspace'}
      description={admin ? 'Review and manage every listing in the marketplace.' : 'Create listings, tune pricing, update stock, and keep your catalog ready for checkout.'}
      links={layoutLinks}
      actions={!admin && <button className="btn-primary bg-white text-slate-950 hover:bg-slate-200" onClick={resetForm}><PackagePlus className="h-4 w-4" /> New listing</button>}
    >
      <div className="grid gap-6 xl:grid-cols-[390px_minmax(0,1fr)] 2xl:grid-cols-[440px_minmax(0,1fr)]">
        <form onSubmit={submit} className="panel h-fit space-y-4 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-950">{editing ? 'Edit product' : 'Add product'}</h2>
              <p className="mt-1 text-sm text-slate-600">Keep product details sharp and inventory accurate.</p>
            </div>
            {editing && <button type="button" className="btn-secondary px-3" onClick={resetForm} title="Cancel edit"><X className="h-4 w-4" /></button>}
          </div>
          <ErrorAlert message={error} />
          <label className="block space-y-2">
            <span className="label">Product name</span>
            <input className="input" required placeholder="Aura Wireless Headphones" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </label>
          <label className="block space-y-2">
            <span className="label">Description</span>
            <textarea className="input min-h-24" required placeholder="Describe the product, benefits, and details." value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-2"><span className="label">Price</span><input className="input" required type="number" min="0" step="0.01" placeholder="0.00" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} /></label>
            <label className="block space-y-2"><span className="label">Compare price</span><input className="input" type="number" min="0" step="0.01" placeholder="0.00" value={form.compareAtPrice} onChange={(event) => setForm({ ...form, compareAtPrice: event.target.value })} /></label>
          </div>
          <label className="block space-y-2">
            <span className="label">Category</span>
            <select className="input" required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
              <option value="">Choose category</option>
              {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
            </select>
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-2"><span className="label">Brand</span><input className="input" placeholder="Brand" value={form.brand} onChange={(event) => setForm({ ...form, brand: event.target.value })} /></label>
            <label className="block space-y-2"><span className="label">Inventory</span><input className="input" required type="number" min="0" placeholder="Inventory" value={form.inventory} onChange={(event) => setForm({ ...form, inventory: event.target.value })} /></label>
          </div>
          <label className="block space-y-2">
            <span className="label">Image URL</span>
            <input className="input" placeholder="https://..." value={form.images[0]} onChange={(event) => setForm({ ...form, images: [event.target.value] })} />
          </label>
          {form.images[0] && (
            <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-50">
              <img src={form.images[0]} alt="Product preview" className="h-36 w-full object-cover" />
            </div>
          )}
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} /> Featured</label>
          <button className="btn-primary w-full"><Plus className="h-4 w-4" /> {editing ? 'Save product' : 'Add product'}</button>
        </form>

        <section className="panel overflow-hidden">
          <div className="border-b border-slate-100 p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-950">Catalog</h2>
                <p className="mt-1 text-sm text-slate-600">{filteredProducts.length} of {products.length} listings shown</p>
              </div>
              <div className="grid gap-2 sm:grid-cols-[minmax(220px,1fr)_150px_170px] xl:min-w-[640px]">
                <label className="relative block">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input className="input pl-9" placeholder="Search catalog" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
                </label>
                <select className="input" value={stockFilter} onChange={(event) => { setStockFilter(event.target.value); setPage(1); }}>
                  <option value="all">All stock</option>
                  <option value="healthy">Healthy</option>
                  <option value="low">Low stock</option>
                </select>
                <select className="input" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}>
                  <option value="name">Name</option>
                  <option value="sales">Best selling</option>
                  <option value="stock-low">Stock: low first</option>
                  <option value="stock-high">Stock: high first</option>
                  <option value="price-low">Price: low first</option>
                  <option value="price-high">Price: high first</option>
                </select>
              </div>
            </div>
          </div>
          {loading ? <Loader label="Loading products" /> : (
            <div className="divide-y divide-slate-100">
              {pagedProducts.map((product) => (
                <article key={product._id} className="grid gap-4 p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center 2xl:grid-cols-[minmax(0,1fr)_260px]">
                  <div className="flex min-w-0 gap-3">
                    {product.images?.[0] ? (
                      <img src={product.images[0]} alt={product.name} className="h-16 w-16 shrink-0 rounded-md object-cover" />
                    ) : (
                      <span className="grid h-16 w-16 shrink-0 place-items-center rounded-md bg-slate-100"><ImageIcon className="h-5 w-5" /></span>
                    )}
                    <div className="min-w-0">
                      <p className="line-clamp-1 font-black text-slate-950">{product.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{product.brand || 'No brand'} &middot; {product.salesCount || 0} sold</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-black text-slate-700">{product.category?.name}</span>
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-black text-slate-700">${product.price.toFixed(2)}</span>
                        <span className={`rounded-md px-2 py-1 text-xs font-black ${product.inventory <= 8 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                          {product.inventory} units
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 md:justify-end 2xl:justify-self-end">
                    <button className="btn-secondary flex-1 px-3 py-2 md:flex-none" onClick={() => edit(product)} title="Edit product">
                      <Edit3 className="h-4 w-4" /> Edit
                    </button>
                    <button className="btn-secondary flex-1 px-3 py-2 md:flex-none" onClick={() => setPendingArchive(product)} title="Archive product">
                      <Trash2 className="h-4 w-4 text-rose-600" /> Archive
                    </button>
                  </div>
                </article>
              ))}
              {filteredProducts.length === 0 && (
                <div className="p-8 text-center">
                  <p className="font-black text-slate-950">No products found</p>
                  <p className="mt-1 text-sm text-slate-600">Try a different search or stock filter.</p>
                </div>
              )}
              <div className="p-4">
                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            </div>
          )}
        </section>
      </div>
      <ConfirmModal
        open={Boolean(pendingArchive)}
        title="Archive product?"
        message={pendingArchive ? `Archive "${pendingArchive.name}"? It will be removed from active storefront listings.` : ''}
        confirmLabel="Archive"
        cancelLabel="Cancel"
        onCancel={() => setPendingArchive(null)}
        onConfirm={() => remove(pendingArchive._id)}
      />
    </DashboardLayout>
  );
}
