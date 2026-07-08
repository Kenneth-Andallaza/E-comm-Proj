import { Store } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-950 text-white">
      <div className="page-shell grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2 text-lg font-black">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-emerald-600"><Store className="h-5 w-5" /></span>
            MarketLane
          </div>
          <p className="mt-3 max-w-md text-sm leading-6 text-slate-300">
            A demo commerce marketplace with customer shopping, seller operations, and administrator controls.
          </p>
        </div>
        <div>
          <h3 className="font-bold">Shop</h3>
          <p className="mt-3 text-sm text-slate-300">Featured products, latest arrivals, wishlists, checkout, and order tracking.</p>
        </div>
        <div>
          <h3 className="font-bold">Operate</h3>
          <p className="mt-3 text-sm text-slate-300">Inventory, orders, analytics, role management, reports, and seeded demo data.</p>
        </div>
      </div>
    </footer>
  );
}

