export default function StatCard({ label, value, tone = 'emerald' }) {
  const tones = {
    emerald: 'bg-emerald-50 text-emerald-800 border-emerald-100',
    amber: 'bg-amber-50 text-amber-800 border-amber-100',
    rose: 'bg-rose-50 text-rose-800 border-rose-100',
    sky: 'bg-sky-50 text-sky-800 border-sky-100'
  };
  return (
    <div className={`rounded-md border p-4 ${tones[tone] || tones.emerald}`}>
      <p className="text-sm font-semibold opacity-80">{label}</p>
      <p className="mt-2 text-2xl font-black">{value}</p>
    </div>
  );
}

