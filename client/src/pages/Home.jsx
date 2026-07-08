import { ArrowRight, BadgeCheck, PackageCheck, ShieldCheck, Sparkles, Star, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';
import ProductCard from '../components/ProductCard.jsx';

function SectionHeader({ eyebrow, title, action, to }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700">{eyebrow}</p>
        <h2 className="font-display mt-2 max-w-2xl text-2xl leading-tight text-slate-950 sm:text-4xl">{title}</h2>
      </div>
      {action && (
        <Link to={to} className="inline-flex items-center gap-2 text-sm font-black text-emerald-800 hover:text-emerald-950">
          {action} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const [data, setData] = useState({ products: [], categories: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/products?limit=24'), api.get('/categories')])
      .then(([productsRes, categoriesRes]) => {
        setData({ products: productsRes.data.products, categories: categoriesRes.data.categories });
      })
      .finally(() => setLoading(false));
  }, []);

  const featured = data.products.filter((product) => product.featured).slice(0, 4);
  const bestSellers = [...data.products].sort((a, b) => b.salesCount - a.salesCount).slice(0, 4);
  const latest = data.products.slice(0, 8);
  const heroPicks = data.products.slice(0, 3);
  const reviews = data.products.flatMap((product) => product.reviews?.slice(0, 1).map((review) => ({ ...review, product: product.name })) || []).slice(0, 3);

  return (
    <main className="overflow-hidden">
      <section className="bg-slate-950 text-white">
        <div className="page-shell py-3">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-200">
            <span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4 text-emerald-300" /> Curated marketplace</span>
            <span className="inline-flex items-center gap-2"><Truck className="h-4 w-4 text-sky-300" /> Free shipping over $100</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-amber-300" /> Secure checkout</span>
          </div>
        </div>
      </section>

      <section className="relative bg-[#f7f6f2]">
        <div className="absolute inset-x-0 top-0 h-48 bg-slate-950" />
        <div className="page-shell relative grid min-h-[650px] gap-8 py-8 lg:grid-cols-[1.03fr_0.97fr] lg:items-stretch">
          <div
            className="relative flex min-h-[560px] overflow-hidden rounded-md bg-cover bg-center"
            style={{
              backgroundImage:
                'linear-gradient(90deg, rgba(15,23,42,.88), rgba(15,23,42,.48), rgba(15,23,42,.16)), url(https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1800&q=80)'
            }}
          >
            <div className="flex max-w-2xl flex-col justify-end p-6 text-white sm:p-10 lg:p-12">
              <p className="inline-flex w-fit items-center gap-2 rounded-md bg-white/12 px-3 py-2 text-xs font-black uppercase tracking-[0.18em] text-emerald-100 ring-1 ring-white/20">
                <BadgeCheck className="h-4 w-4" /> MarketLane Commerce
              </p>
              <h1 className="font-display mt-5 text-5xl leading-none sm:text-7xl lg:text-8xl">A storefront that feels alive.</h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-100 sm:text-lg">
                Discover seeded collections, fast cart flows, role-aware dashboards, and a retail experience with real product energy from the first click.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/products" className="btn-primary bg-emerald-400 text-slate-950 hover:bg-emerald-300">
                  Shop the edit <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/login" className="btn-secondary border-white/30 bg-white/10 text-white hover:bg-white/20">
                  Try demo accounts
                </Link>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <Link to="/products?featured=true" className="group relative min-h-[270px] overflow-hidden rounded-md bg-slate-900">
              <img
                src="https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1200&q=80"
                alt="Featured electronics"
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-slate-950/42" />
              <span className="absolute left-5 top-5 rounded-md bg-white px-3 py-1.5 text-xs font-black uppercase tracking-[0.16em] text-slate-950">Featured</span>
              <span className="absolute bottom-5 left-5 right-5 text-2xl font-black text-white">Smart picks with best-seller momentum</span>
            </Link>

            <div className="grid gap-4 sm:grid-cols-2">
              {heroPicks.map((product) => (
                <Link key={product._id} to={`/products/${product._id}`} className="group min-h-[210px] overflow-hidden rounded-md bg-white shadow-soft">
                  <div className="relative h-32 overflow-hidden bg-slate-100">
                    <img src={product.images?.[0]} alt={product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-black uppercase tracking-[0.14em] text-emerald-700">{product.category?.name}</p>
                    <p className="mt-1 line-clamp-2 text-sm font-extrabold text-slate-950">{product.name}</p>
                    <p className="mt-2 text-sm font-black text-slate-700">${product.price?.toFixed(2)}</p>
                  </div>
                </Link>
              ))}
              <div className="flex min-h-[210px] flex-col justify-between rounded-md bg-emerald-800 p-5 text-white">
                <PackageCheck className="h-8 w-8 text-emerald-200" />
                <div>
                  <p className="text-3xl font-black">{data.products.length || 24}</p>
                  <p className="text-sm font-semibold text-emerald-50">seeded products ready to test</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <Loader label="Loading marketplace" />
      ) : (
        <>
          <section className="page-shell py-14">
            <div className="grid gap-4 md:grid-cols-4">
              {[
                ['Verified catalog', 'Real products, stock, ratings, and seeded reviews.'],
                ['Fast checkout', 'Cart, address, order confirmation, and history.'],
                ['Seller ready', 'Inventory, product CRUD, and shipment tools.'],
                ['Admin depth', 'Users, roles, reports, and order operations.']
              ].map(([title, text]) => (
                <div key={title} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-sm font-black text-slate-950">{title}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="page-shell py-8">
            <SectionHeader eyebrow="Featured edit" title="A tighter, more intentional shelf than a default template." action="View featured" to="/products?featured=true" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          </section>

          <section className="bg-white py-14">
            <div className="page-shell">
              <SectionHeader eyebrow="Departments" title="Shop by visual mood, not just menu labels." action="Browse all products" to="/products" />
              <div className="grid auto-rows-[210px] gap-4 sm:grid-cols-2 lg:grid-cols-6">
                {data.categories.map((category) => (
                  <Link
                    key={category._id}
                    to={`/products?category=${category._id}`}
                    className="group relative overflow-hidden rounded-md first:sm:col-span-2 first:lg:col-span-3 first:lg:row-span-2 even:lg:col-span-3 odd:lg:col-span-2"
                  >
                    <img src={category.image} alt={category.name} className="absolute inset-0 h-full w-full object-cover transition group-hover:scale-105" />
                    <span className="absolute inset-0 bg-slate-950/38" />
                    <span className="absolute left-4 top-4 rounded-md bg-white px-3 py-1.5 text-xs font-black uppercase tracking-[0.14em] text-slate-950">
                      {category.name}
                    </span>
                    <span className="absolute bottom-4 left-4 right-4 line-clamp-2 text-sm font-semibold leading-6 text-white">{category.description}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          <section className="page-shell py-14">
            <SectionHeader eyebrow="Best sellers" title="Products customers keep choosing." action="Shop best sellers" to="/products" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          </section>

          <section className="bg-slate-950 py-14 text-white">
            <div className="page-shell grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-300">The weekend kit</p>
                <h2 className="font-display mt-3 text-4xl leading-tight sm:text-6xl">One cart can cover coffee, tech, recovery, and the desk reset.</h2>
                <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300">
                  A more editorial shop pattern gives the project personality while still keeping the real e-commerce flows front and center.
                </p>
                <Link to="/products" className="btn-primary mt-7 bg-white text-slate-950 hover:bg-slate-200">
                  Build a cart <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {latest.slice(0, 4).map((product) => (
                  <Link key={product._id} to={`/products/${product._id}`} className="group overflow-hidden rounded-md bg-white text-slate-950">
                    <img src={product.images?.[0]} alt={product.name} className="h-40 w-full object-cover transition duration-500 group-hover:scale-105" />
                    <div className="p-4">
                      <p className="line-clamp-1 text-sm font-black">{product.name}</p>
                      <p className="mt-1 text-sm font-bold text-emerald-800">${product.price.toFixed(2)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-slate-100 py-14">
            <div className="page-shell">
              <SectionHeader eyebrow="Latest arrivals" title="Freshly stocked products with inventory behind every item." action="View catalog" to="/products" />
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {latest.map((product) => <ProductCard key={product._id} product={product} />)}
              </div>
            </div>
          </section>

          <section className="page-shell py-14">
            <SectionHeader eyebrow="Customer notes" title="Reviews that make the storefront feel populated from day one." />
            <div className="grid gap-5 md:grid-cols-3">
              {reviews.map((review) => (
                <blockquote key={`${review.product}-${review.name}`} className="rounded-md border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-3 flex text-amber-500">{Array.from({ length: review.rating }).map((_, index) => <Star key={index} className="h-4 w-4 fill-current" />)}</div>
                  <p className="text-sm leading-6 text-slate-700">"{review.comment}"</p>
                  <footer className="mt-4 text-sm font-bold text-slate-950">{review.name} &middot; {review.product}</footer>
                </blockquote>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}
