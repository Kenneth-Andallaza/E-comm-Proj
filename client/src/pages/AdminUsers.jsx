import { Search, ShieldCheck, UserCheck, UserRound, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import Loader from '../components/Loader.jsx';
import Pagination from '../components/Pagination.jsx';
import { useToast } from '../context/ToastContext.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { adminLinks } from '../utils/dashboardLinks.js';

const roles = ['customer', 'seller', 'admin'];

export default function AdminUsers() {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sort, setSort] = useState('name');
  const [page, setPage] = useState(1);
  const [pendingAction, setPendingAction] = useState(null);

  function load() {
    setLoading(true);
    api.get('/admin/users').then(({ data }) => setUsers(data.users)).finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function update(id, payload, toastTitle = 'User updated') {
    await api.put(`/admin/users/${id}`, payload);
    showToast({ title: toastTitle, message: 'User account changes were saved.' });
    load();
  }

  async function confirmAction() {
    if (!pendingAction) return;
    await update(pendingAction.user._id, pendingAction.payload, pendingAction.toastTitle);
    setPendingAction(null);
  }

  const filteredUsers = useMemo(() => users.filter((user) => {
    const matchesQuery = `${user.name} ${user.email}`.toLowerCase().includes(query.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' ? user.isActive : !user.isActive);
    return matchesQuery && matchesRole && matchesStatus;
  }), [users, query, roleFilter, statusFilter]);
  const sortedUsers = useMemo(() => [...filteredUsers].sort((a, b) => {
    if (sort === 'role') return a.role.localeCompare(b.role) || a.name.localeCompare(b.name);
    if (sort === 'status') return Number(b.isActive) - Number(a.isActive) || a.name.localeCompare(b.name);
    if (sort === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
    return a.name.localeCompare(b.name);
  }), [filteredUsers, sort]);
  const pageSize = 8;
  const totalPages = Math.ceil(sortedUsers.length / pageSize);
  const pagedUsers = sortedUsers.slice((page - 1) * pageSize, page * pageSize);

  const counts = {
    total: users.length,
    active: users.filter((user) => user.isActive).length,
    admins: users.filter((user) => user.role === 'admin').length,
    sellers: users.filter((user) => user.role === 'seller').length
  };

  return (
    <DashboardLayout
      title="User Management"
      eyebrow="Administrator workspace"
      description="Manage demo accounts, account status, and role access for the marketplace."
      links={adminLinks}
    >
      {loading ? <Loader label="Loading users" /> : (
        <div className="space-y-5">
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: 'Total users', value: counts.total, icon: Users, tone: 'bg-emerald-50 text-emerald-800' },
              { label: 'Active accounts', value: counts.active, icon: UserCheck, tone: 'bg-sky-50 text-sky-800' },
              { label: 'Administrators', value: counts.admins, icon: ShieldCheck, tone: 'bg-amber-50 text-amber-800' },
              { label: 'Sellers', value: counts.sellers, icon: UserRound, tone: 'bg-rose-50 text-rose-800' }
            ].map((item) => (
              <div key={item.label} className={`rounded-md border border-current/10 p-5 ${item.tone}`}>
                <item.icon className="h-5 w-5" />
                <p className="mt-3 text-2xl font-black">{item.value}</p>
                <p className="text-sm font-semibold opacity-80">{item.label}</p>
              </div>
            ))}
          </section>

          <section className="panel p-5">
            <div className="grid gap-3 lg:grid-cols-[minmax(260px,1fr)_180px_180px_180px]">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input className="input pl-9" placeholder="Search users by name or email" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
              </label>
              <select className="input" value={roleFilter} onChange={(event) => { setRoleFilter(event.target.value); setPage(1); }}>
                <option value="all">All roles</option>
                {roles.map((role) => <option key={role} value={role}>{role}</option>)}
              </select>
              <select className="input" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}>
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Disabled</option>
              </select>
              <select className="input" value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}>
                <option value="name">Name</option>
                <option value="role">Role</option>
                <option value="status">Status</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            {pagedUsers.map((user) => (
              <article key={user._id} className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
                <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-start">
                  <div className="flex min-w-0 gap-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-slate-950 text-sm font-black text-white">
                      {user.name?.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h2 className="line-clamp-1 font-black text-slate-950">{user.name}</h2>
                      <p className="mt-1 truncate text-sm text-slate-600">{user.email}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-black capitalize text-slate-700">{user.role}</span>
                        <span className={`rounded-md px-2 py-1 text-xs font-black ${user.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                          {user.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 md:w-72">
                    <select
                      className="input"
                      value={user.role}
                      onChange={(event) => setPendingAction({
                        user,
                        payload: { role: event.target.value },
                        title: 'Change user role?',
                        message: `Change ${user.name}'s role from ${user.role} to ${event.target.value}?`,
                        confirmLabel: 'Change role',
                        toastTitle: 'Role updated'
                      })}
                    >
                      {roles.map((role) => <option key={role}>{role}</option>)}
                    </select>
                    <button
                      className={user.isActive ? 'btn-secondary' : 'btn-primary'}
                      onClick={() => setPendingAction({
                        user,
                        payload: { isActive: !user.isActive },
                        title: user.isActive ? 'Disable account?' : 'Enable account?',
                        message: `${user.isActive ? 'Disable' : 'Enable'} ${user.name}'s account access?`,
                        confirmLabel: user.isActive ? 'Disable' : 'Enable',
                        toastTitle: user.isActive ? 'User disabled' : 'User enabled'
                      })}
                    >
                      {user.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          <ConfirmModal
            open={Boolean(pendingAction)}
            title={pendingAction?.title}
            message={pendingAction?.message}
            confirmLabel={pendingAction?.confirmLabel}
            cancelLabel="Cancel"
            tone={pendingAction?.payload?.isActive === false ? 'danger' : 'default'}
            onCancel={() => setPendingAction(null)}
            onConfirm={confirmAction}
          />
        </div>
      )}
    </DashboardLayout>
  );
}
