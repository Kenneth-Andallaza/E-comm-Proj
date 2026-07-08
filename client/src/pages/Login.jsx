import { LogIn } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import ErrorAlert from '../components/ErrorAlert.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const demos = [
  ['Administrator', 'admin@example.com', 'Admin123!'],
  ['Seller', 'seller@example.com', 'Seller123!'],
  ['Customer 1', 'customer1@example.com', 'Customer123!'],
  ['Customer 2', 'customer2@example.com', 'Customer123!'],
  ['Customer 3', 'customer3@example.com', 'Customer123!']
];

export default function Login() {
  const { login, loading } = useAuth();
  const [form, setForm] = useState({ email: 'customer1@example.com', password: 'Customer123!' });
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      await login(form.email, form.password);
    } catch (err) {
      setError(err.friendlyMessage);
    }
  }

  return (
    <main className="page-shell grid gap-8 py-10 lg:grid-cols-[1fr_420px]">
      <section className="overflow-hidden rounded-md bg-slate-950 text-white">
        <div className="min-h-[520px] bg-cover bg-center p-8 sm:p-10" style={{ backgroundImage: 'linear-gradient(rgba(15,23,42,.82), rgba(15,23,42,.82)), url(https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1500&q=80)' }}>
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-300">Demo Accounts</p>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">Log in as any role and start testing immediately.</h1>
          <div className="mt-8 grid gap-3">
            {demos.map(([role, email, password]) => (
              <button
                key={email}
                className="rounded-md border border-white/15 bg-white/10 p-4 text-left transition hover:bg-white/15"
                onClick={() => setForm({ email, password })}
              >
                <span className="block font-bold">{role}</span>
                <span className="mt-1 block text-sm text-slate-200">{email} &middot; {password}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="panel h-fit p-6">
        <h2 className="text-2xl font-black text-slate-950">Login</h2>
        <p className="mt-2 text-sm text-slate-600">Use a demo account or your registered customer account.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <ErrorAlert message={error} />
          <label className="block space-y-2">
            <span className="label">Email</span>
            <input className="input" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </label>
          <label className="block space-y-2">
            <span className="label">Password</span>
            <input className="input" type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          </label>
          <button className="btn-primary w-full" disabled={loading}>
            <LogIn className="h-4 w-4" /> {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <p className="mt-5 text-sm text-slate-600">
          Need a customer account? <Link className="font-bold text-emerald-800" to="/register">Register</Link>
        </p>
      </section>
    </main>
  );
}
