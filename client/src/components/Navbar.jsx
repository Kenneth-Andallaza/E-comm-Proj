import { Heart, LayoutDashboard, LogOut, Menu, Search, ShoppingCart, Store, UserRound, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import ConfirmModal from './ConfirmModal.jsx';

const baseLink = 'rounded-md px-3 py-2 text-sm font-semibold transition hover:bg-slate-100';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [confirmLogout, setConfirmLogout] = useState(false);
  const navigate = useNavigate();

  function submitSearch(event) {
    event.preventDefault();
    navigate(`/products${query ? `?search=${encodeURIComponent(query)}` : ''}`);
    setOpen(false);
  }

  const dashboard = user?.role === 'admin' ? '/admin' : user?.role === 'seller' ? '/seller' : '/profile';

  function confirmAndLogout() {
    setConfirmLogout(false);
    setOpen(false);
    logout();
  }

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="page-shell flex h-16 items-center gap-4">
        <Link to="/" className="flex items-center gap-2 text-lg font-black text-slate-950">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-emerald-700 text-white">
            <Store className="h-5 w-5" />
          </span>
          MarketLane
        </Link>

        <form onSubmit={submitSearch} className="hidden flex-1 md:block">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-9"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products"
            />
          </label>
        </form>

        <nav className="ml-auto hidden items-center gap-1 lg:flex">
          <NavLink to="/products" className={baseLink}>Products</NavLink>
          {user?.role === 'customer' && <NavLink to="/orders" className={baseLink}>Orders</NavLink>}
          {user?.role === 'seller' && <NavLink to="/seller/products" className={baseLink}>Seller Tools</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin/users" className={baseLink}>Admin Tools</NavLink>}
        </nav>

        <div className="hidden items-center gap-2 sm:flex">
          {user?.role === 'customer' && (
            <>
              <Link className="btn-secondary px-3" to="/wishlist" title="Wishlist"><Heart className="h-4 w-4" /></Link>
              <Link className="btn-secondary px-3" to="/cart" title="Cart">
                <ShoppingCart className="h-4 w-4" />
                {itemCount > 0 && <span className="text-xs">{itemCount}</span>}
              </Link>
            </>
          )}
          {user ? (
            <>
              <Link className="btn-secondary px-3" to={dashboard} title="Dashboard"><LayoutDashboard className="h-4 w-4" /></Link>
              <button className="btn-secondary px-3" onClick={() => setConfirmLogout(true)} title="Logout"><LogOut className="h-4 w-4" /></button>
            </>
          ) : (
            <Link className="btn-primary" to="/login"><UserRound className="h-4 w-4" /> Login</Link>
          )}
        </div>

        <button className="btn-secondary px-3 lg:hidden" onClick={() => setOpen((value) => !value)} title="Menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white lg:hidden">
          <div className="page-shell space-y-3 py-4">
            <form onSubmit={submitSearch}>
              <input className="input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products" />
            </form>
            <div className="grid gap-2">
              <Link className={baseLink} to="/products" onClick={() => setOpen(false)}>Products</Link>
              {user?.role === 'customer' && <Link className={baseLink} to="/cart" onClick={() => setOpen(false)}>Cart ({itemCount})</Link>}
              {user?.role === 'customer' && <Link className={baseLink} to="/wishlist" onClick={() => setOpen(false)}>Wishlist</Link>}
              {user?.role === 'customer' && <Link className={baseLink} to="/orders" onClick={() => setOpen(false)}>Orders</Link>}
              {user && <Link className={baseLink} to={dashboard} onClick={() => setOpen(false)}>Dashboard</Link>}
              {user ? <button className="btn-secondary" onClick={() => setConfirmLogout(true)}>Logout</button> : <Link className="btn-primary" to="/login">Login</Link>}
            </div>
          </div>
        </div>
      )}
    </header>
    <ConfirmModal
      open={confirmLogout}
      title="Log out?"
      message="Are you sure you want to log out of your MarketLane account?"
      confirmLabel="Log out"
      cancelLabel="Stay logged in"
      tone="danger"
      onCancel={() => setConfirmLogout(false)}
      onConfirm={confirmAndLogout}
    />
    </>
  );
}
