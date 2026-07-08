import { Check } from 'lucide-react';

const orderSteps = ['paid', 'processing', 'shipped', 'completed'];
const shippingSteps = ['processing', 'packed', 'shipped', 'delivered'];

export default function OrderTimeline({ status, type = 'order' }) {
  const steps = type === 'shipping' ? shippingSteps : orderSteps;
  const normalizedStatus = status === 'delivered' && type === 'order' ? 'completed' : status;
  const currentIndex = steps.indexOf(normalizedStatus);
  const isCancelled = status === 'cancelled';

  return (
    <div className="mt-4">
      <div className="grid gap-2 sm:grid-cols-4">
        {steps.map((step, index) => {
          const complete = !isCancelled && index <= currentIndex;
          return (
            <div key={step} className="flex items-center gap-2">
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black ${
                complete ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-400'
              }`}>
                {complete ? <Check className="h-4 w-4" /> : index + 1}
              </span>
              <span className={`text-xs font-black capitalize ${complete ? 'text-slate-950' : 'text-slate-400'}`}>{step}</span>
            </div>
          );
        })}
      </div>
      {isCancelled && <p className="mt-2 text-xs font-black text-rose-700">This order was cancelled.</p>}
    </div>
  );
}

