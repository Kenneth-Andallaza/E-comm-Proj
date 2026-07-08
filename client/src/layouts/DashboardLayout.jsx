import { NavLink } from 'react-router-dom';

export default function DashboardLayout({ title, eyebrow = 'Workspace', description, links, children, actions }) {
  return (
    <main className="page-shell py-8">
      <div className="mb-6 overflow-hidden rounded-md bg-slate-950 text-white">
        <div className="grid gap-6 p-6 md:grid-cols-[1fr_auto] md:items-end">
        <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-300">{eyebrow}</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{title}</h1>
            {description && <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] 2xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="sticky top-24 h-fit rounded-md border border-slate-200 bg-white p-2 shadow-soft">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `group flex items-start gap-3 rounded-md px-3 py-3 transition ${
                  isActive ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              {link.icon && (
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-md bg-white/15 ring-1 ring-current/10">
                  <link.icon className="h-4 w-4" />
                </span>
              )}
              <span>
                <span className="block text-sm font-black">{link.label}</span>
                {link.description && <span className="mt-0.5 block text-xs leading-5 opacity-75">{link.description}</span>}
              </span>
            </NavLink>
          ))}
        </aside>
        <section className="min-w-0">{children}</section>
      </div>
    </main>
  );
}
