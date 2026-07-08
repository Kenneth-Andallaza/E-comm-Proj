import { useState } from 'react';
import { MapPin, UserRound } from 'lucide-react';
import ErrorAlert from '../components/ErrorAlert.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || { street: '', city: '', state: '', postalCode: '', country: 'United States' }
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      await updateProfile(form);
      setMessage('Profile updated.');
      showToast({ title: 'Profile updated', message: 'Your account details were saved.' });
    } catch (err) {
      setError(err.friendlyMessage);
    }
  }

  return (
    <main className="page-shell py-8">
      <section className="mb-6 overflow-hidden rounded-md bg-slate-950 text-white">
        <div className="p-6">
          <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-emerald-300"><UserRound className="h-4 w-4" /> Customer profile</p>
          <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">Profile</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Keep your contact and default shipping address ready for checkout.</p>
        </div>
      </section>
      <form onSubmit={submit} className="panel mx-auto max-w-4xl space-y-5 p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-emerald-50 text-emerald-800"><MapPin className="h-5 w-5" /></span>
          <div>
            <h2 className="text-2xl font-black text-slate-950">Account details</h2>
            <p className="mt-1 text-sm text-slate-600">These details prefill the customer checkout form.</p>
          </div>
        </div>
        <ErrorAlert message={error} />
        {message && <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{message}</div>}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-2"><span className="label">Name</span><input className="input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
          <label className="block space-y-2"><span className="label">Phone</span><input className="input" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
          {['street', 'city', 'state', 'postalCode'].map((field) => (
            <label key={field} className="block space-y-2">
              <span className="label">{field === 'postalCode' ? 'Postal code' : field[0].toUpperCase() + field.slice(1)}</span>
              <input className="input" value={form.address?.[field] || ''} onChange={(event) => setForm({ ...form, address: { ...form.address, [field]: event.target.value } })} />
            </label>
          ))}
        </div>
        <button className="btn-primary">Save profile</button>
      </form>
    </main>
  );
}
