import { useState } from 'react';
import { trackOrder } from '../lib/api';
import { money, dateLong, ORDER_STATUS } from '../lib/format';
import { Breadcrumb, Alert, ProductImage } from '../components/ui/Bits';
import { OrderTimeline } from './OrderConfirmation';

export default function TrackOrder() {
  const [form, setForm] = useState({ order_number: '', phone: '' });
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setOrder(null); setBusy(true);
    try {
      const found = await trackOrder(form.order_number, form.phone);
      if (!found) setError('We could not find an order with that number and phone. Check both and try again.');
      else setOrder(found);
    } catch {
      setError('Something went wrong looking that up. Please try again.');
    } finally { setBusy(false); }
  };

  return (
    <div className="shell py-10">
      <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: 'Track your order' }]} />
      <h1 className="display mt-4 text-4xl text-maroon">Track your order</h1>
      <p className="mt-3 max-w-lg text-sm leading-relaxed text-charcoal/60">
        Enter the order number from your confirmation along with the phone number you
        gave at checkout. You do not need an account.
      </p>

      <form onSubmit={submit} className="mt-9 grid max-w-xl gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="order-number">Order number</label>
          <input id="order-number" className="field" required placeholder="ZRN-1002"
                 value={form.order_number}
                 onChange={(e) => setForm({ ...form, order_number: e.target.value.toUpperCase() })} />
        </div>
        <div>
          <label className="label" htmlFor="track-phone">Phone number</label>
          <input id="track-phone" className="field" required type="tel" placeholder="03XX XXXXXXX"
                 value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? 'Looking…' : 'Track order'}
          </button>
        </div>
      </form>

      {error && <div className="mt-7 max-w-xl"><Alert tone="error">{error}</Alert></div>}

      {order && (
        <section className="mt-12 max-w-3xl border border-charcoal/12 p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-serif text-2xl text-maroon">{order.order_number}</h2>
            <p className="text-sm text-charcoal/50">Placed on {dateLong(order.created_at)}</p>
          </div>

          <div className="mt-9"><OrderTimeline status={order.status} /></div>
          <p className="mt-7 text-sm text-charcoal/60">{ORDER_STATUS[order.status]?.hint}</p>
          {order.tracking_note && (
            <p className="mt-3 border-l-2 border-gold pl-4 text-sm text-charcoal/70">{order.tracking_note}</p>
          )}

          <ul className="mt-8 divide-y divide-charcoal/10 border-t border-charcoal/10">
            {(order.order_items ?? []).map((i) => (
              <li key={i.id} className="flex gap-4 py-4">
                <div className="w-14 shrink-0"><ProductImage src={i.image_url} alt="" label="" /></div>
                <div className="flex flex-1 justify-between gap-4 text-sm">
                  <span>
                    <span className="block font-serif text-maroon">{i.title}</span>
                    <span className="text-xs text-charcoal/45">Qty {i.quantity}</span>
                  </span>
                  <span className="whitespace-nowrap">{money(i.line_total)}</span>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-6 flex justify-between border-t border-charcoal/10 pt-5 font-serif text-xl text-maroon">
            <span>Total</span><span>{money(order.total)}</span>
          </p>
        </section>
      )}
    </div>
  );
}
