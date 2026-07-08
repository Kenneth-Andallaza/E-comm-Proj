import { useState } from 'react';
import ErrorAlert from '../components/ErrorAlert.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register, loading } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      await register(form);
    } catch (err) {
      setError(err.response?.data?.errors?.[0]?.message || err.friendlyMessage);
    }
  }

  return (
    <main className="page-shell max-w-2xl py-10">
      <section className="panel p-6">
        <h1 className="text-3xl font-black text-slate-950">Create customer account</h1>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <ErrorAlert message={error} />
          <label className="block space-y-2">
            <span className="label">Name</span>
            <input className="input" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </label>
          <label className="block space-y-2">
            <span className="label">Email</span>
            <input className="input" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </label>
          <label className="block space-y-2">
            <span className="label">Password</span>
            <input className="input" type="password" minLength="8" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          </label>
          <button className="btn-primary w-full" disabled={loading}>{loading ? 'Creating account...' : 'Register'}</button>
        </form>
      </section>
    </main>
  );
}

