import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getOrderById } from '../lib/api';
import { money, dateLong, ORDER_STATUS, STATUS_FLOW } from '../lib/format';
import { WHATSAPP_NUMBER } from '../lib/config';
import { Breadcrumb, EmptyState, PageLoader, ProductImage } from '../components/ui/Bits';
import Icon from '../components/ui/Icon';
import { ZarenaMark } from '../components/brand/Logo';

export function OrderTimeline({ status }) {
  if (status === 'cancelled') {
    return <p className="text-sm text-red-800">This order was cancelled.</p>;
  }
  const current = STATUS_FLOW.indexOf(status);
  return (
    <ol className="flex flex-wrap gap-y-6">
      {STATUS_FLOW.map((s, i) => {
        const done = i <= current;
        return (
          <li key={s} className="flex flex-1 basis-28 flex-col items-center text-center">
            <span className="flex items-center" aria-hidden="true">
              {i > 0 && <span className={`h-px w-full min-w-6 flex-1 ${i <= current ? 'bg-gold' : 'bg-charcoal/15'}`} />}
            </span>
            <span className={`flex h-9 w-9 items-center justify-center rounded-full border text-xs ${
              done ? 'border-gold bg-gold text-white' : 'border-charcoal/20 text-charcoal/30'}`}>
              {done ? <Icon name="check" size={14} /> : i + 1}
            </span>
            <span className={`mt-2 text-[10px] uppercase tracking-wide2 ${done ? 'text-maroon' : 'text-charcoal/35'}`}>
              {ORDER_STATUS[s].label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default function OrderConfirmation() {
  const { id } = useParams();
  const { state } = useLocation();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    getOrderById(id)
      .then((o) => alive && setOrder(o))
      .catch(() => alive && setOrder(null))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [id]);

  if (loading) return <PageLoader label="Loading your order" />;
  if (!order) {
    return (
      <div className="shell">
        <EmptyState icon="box" title="We could not find that order"
          copy="Check the link, or track it with your order number and phone."
          action="Track an order" to="/track" />
      </div>
    );
  }

  const items = order.order_items ?? [];
  const wa = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello ZARÉNA, I would like to ask about my order ${order.order_number}.`)}`;

  return (
    <div className="shell py-10">
      <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: order.order_number }]} />

      {state?.justPlaced && (
        <div className="mt-8 flex flex-col items-center border border-gold/40 bg-beige/40 px-6 py-12 text-center">
          <ZarenaMark height={56} />
          <h1 className="display mt-7 text-3xl text-maroon sm:text-4xl">Thank you — your order is in</h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-charcoal/65">
            We have sent your order to our packing team. Keep your order number handy:
            you can track the parcel with it at any time.
          </p>
          <p className="mt-6 font-serif text-2xl tracking-wide2 text-maroon">{order.order_number}</p>
        </div>
      )}

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
        <div>
          {!state?.justPlaced && (
            <h1 className="display text-3xl text-maroon">Order {order.order_number}</h1>
          )}
          <p className="mt-2 text-sm text-charcoal/50">Placed on {dateLong(order.created_at)}</p>

          <section className="mt-9 border border-charcoal/12 p-7">
            <h2 className="mb-7 font-serif text-xl text-maroon">Progress</h2>
            <OrderTimeline status={order.status} />
            <p className="mt-7 text-sm text-charcoal/60">{ORDER_STATUS[order.status]?.hint}</p>
            {order.tracking_note && (
              <p className="mt-3 border-l-2 border-gold pl-4 text-sm text-charcoal/70">{order.tracking_note}</p>
            )}
          </section>

          <section className="mt-8">
            <h2 className="font-serif text-xl text-maroon">Items</h2>
            <ul className="mt-5 divide-y divide-charcoal/10 border-y border-charcoal/10">
              {items.map((i) => (
                <li key={i.id} className="flex gap-4 py-5">
                  <div className="w-16 shrink-0"><ProductImage src={i.image_url} alt="" label="" /></div>
                  <div className="flex flex-1 justify-between gap-4">
                    <span>
                      <span className="block font-serif text-base text-maroon">{i.title}</span>
                      <span className="text-xs text-charcoal/45">{i.sku} · Qty {i.quantity}</span>
                    </span>
                    <span className="whitespace-nowrap text-sm">{money(i.line_total)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="h-fit space-y-8">
          <section className="border border-charcoal/12 p-7">
            <h2 className="font-serif text-xl text-maroon">Summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-charcoal/55">Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
              {Number(order.discount) > 0 && (
                <div className="flex justify-between text-green-800">
                  <dt>Discount {order.coupon_code && `(${order.coupon_code})`}</dt>
                  <dd>− {money(order.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-charcoal/55">Delivery</dt>
                <dd>{Number(order.delivery_charge) === 0 ? <span className="text-green-800">Free</span> : money(order.delivery_charge)}</dd>
              </div>
              <div className="flex justify-between border-t border-charcoal/10 pt-4 font-serif text-xl text-maroon">
                <dt>Total</dt><dd>{money(order.total)}</dd>
              </div>
              <div className="flex justify-between pt-1 text-xs text-charcoal/45">
                <dt>Payment</dt><dd>Cash on delivery</dd>
              </div>
            </dl>
          </section>

          <section className="border border-charcoal/12 p-7 text-sm">
            <h2 className="font-serif text-xl text-maroon">Delivering to</h2>
            <address className="mt-4 not-italic leading-relaxed text-charcoal/70">
              {order.customer_name}<br />
              {order.address}<br />
              {order.city}<br />
              {order.phone}
            </address>
          </section>

          <a href={wa} target="_blank" rel="noreferrer" className="btn-outline w-full">
            <Icon name="chat" size={14} /> Ask about this order
          </a>
          <Link to="/collection/unstitched" className="btn-primary w-full">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
