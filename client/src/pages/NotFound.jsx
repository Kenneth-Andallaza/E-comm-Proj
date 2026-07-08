import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="page-shell py-16 text-center">
      <h1 className="text-4xl font-black text-slate-950">Page not found</h1>
      <Link className="btn-primary mt-6" to="/">Go home</Link>
    </main>
  );
}

