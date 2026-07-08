import { Edit3, ImageIcon, Plus, Search, Tags, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { useToast } from '../context/ToastContext.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { adminLinks } from '../utils/dashboardLinks.js';

const emptyForm = { name: '', description: '', image: '' };

export default function AdminCategories() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);

  function load() {
    api.get('/categories').then(({ data }) => setCategories(data.categories));
  }

  useEffect(load, []);

  async function submit(event) {
    event.preventDefault();
    if (editing) await api.put(`/categories/${editing}`, form);
    else await api.post('/categories', form);
    showToast({ title: editing ? 'Category updated' : 'Category created', message: form.name });
    resetForm();
    load();
  }

  async function remove(id) {
    await api.delete(`/categories/${id}`);
    showToast({ title: 'Category deleted', message: pendingDelete?.name, type: 'info' });
    setPendingDelete(null);
    load();
  }

  function resetForm() {
    setForm(emptyForm);
    setEditing(null);
  }

  function edit(category) {
    setEditing(category._id);
    setForm({ name: category.name, description: category.description || '', image: category.image || '' });
  }

  const filteredCategories = useMemo(() => categories.filter((category) => (
    `${category.name} ${category.description || ''}`.toLowerCase().includes(query.toLowerCase())
  )), [categories, query]);

  return (
    <DashboardLayout
      title="Category Management"
      eyebrow="Administrator workspace"
      description="Shape the customer storefront departments and category imagery."
      links={adminLinks}
      actions={<button className="btn-primary bg-white text-slate-950 hover:bg-slate-200" onClick={resetForm}><Plus className="h-4 w-4" /> New category</button>}
    >
      <div className="grid gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <form onSubmit={submit} className="panel h-fit space-y-4 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-950">{editing ? 'Edit category' : 'Add category'}</h2>
              <p className="mt-1 text-sm text-slate-600">Use clear names and strong images for storefront browsing.</p>
            </div>
            {editing && <button type="button" className="btn-secondary px-3" onClick={resetForm} title="Cancel edit"><X className="h-4 w-4" /></button>}
          </div>
          <label className="block space-y-2">
            <span className="label">Category name</span>
            <input className="input" required placeholder="Electronics" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </label>
          <label className="block space-y-2">
            <span className="label">Description</span>
            <textarea className="input min-h-28" placeholder="Describe what belongs in this department." value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </label>
          <label className="block space-y-2">
            <span className="label">Image URL</span>
            <input className="input" placeholder="https://..." value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} />
          </label>
          {form.image ? (
            <img src={form.image} alt="Category preview" className="h-44 w-full rounded-md border border-slate-200 object-cover" />
          ) : (
            <div className="grid h-44 place-items-center rounded-md border border-dashed border-slate-300 bg-slate-50 text-slate-400">
              <ImageIcon className="h-8 w-8" />
            </div>
          )}
          <button className="btn-primary w-full"><Plus className="h-4 w-4" /> Save category</button>
        </form>

        <section className="space-y-5">
          <div className="panel p-5">
            <div className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <h2 className="text-xl font-black text-slate-950">Store departments</h2>
                <p className="mt-1 text-sm text-slate-600">{filteredCategories.length} of {categories.length} categories shown</p>
              </div>
              <label className="relative block lg:w-80">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input className="input pl-9" placeholder="Search categories" value={query} onChange={(event) => setQuery(event.target.value)} />
              </label>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {filteredCategories.map((category) => (
              <article key={category._id} className="group overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <img src={category.image} alt={category.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute left-4 top-4 rounded-md bg-white px-3 py-1.5 text-xs font-black uppercase tracking-[0.14em] text-slate-950">
                    <Tags className="mr-1 inline h-3.5 w-3.5" /> Category
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-black text-slate-950">{category.name}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{category.description}</p>
                  <div className="mt-4 flex gap-2">
                    <button className="btn-secondary flex-1" onClick={() => edit(category)}><Edit3 className="h-4 w-4" /> Edit</button>
                    <button className="btn-secondary flex-1" onClick={() => setPendingDelete(category)}><Trash2 className="h-4 w-4 text-rose-600" /> Delete</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete category?"
        message={pendingDelete ? `Delete "${pendingDelete.name}" from the marketplace categories?` : ''}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => remove(pendingDelete._id)}
      />
    </DashboardLayout>
  );
}
