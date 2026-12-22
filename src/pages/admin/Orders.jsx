import { useEffect, useState } from 'react';
import { adminListOrders, adminUpdateOrder } from '../../lib/adminApi';
import { money, dateLong, ORDER_STATUS, STATUS_FLOW } from '../../lib/format';
import { PageLoader, Badge, EmptyState, ProductImage } from '../../components/ui/Bits';
import Icon from '../../components/ui/Icon';
import { useToast } from '../../context/ToastContext';

const FILTERS = ['', ...STATUS_FLOW, 'cancelled'];

export default function AdminOrders() {
  const [rows, setRows] = useState(null);
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState(null);
  const { push } = useToast();

  const load = () => adminListOrders(filter || undefined).then(setRows).catch(() => setRows([]));
  useEffect(() => { setRows(null); load(); /* eslint-disable-next-line */ }, [filter]);

  if (!rows) return <PageLoader label="Loading orders" />;

  const setStatus = async (order, status) => {
    await adminUpdateOrder(order.id, { status });
    push(`${order.order_number} marked ${ORDER_STATUS[status].label.toLowerCase()}.`);
    load();
  };

  const setNote = async (order, tracking_note) => {
    await adminUpdateOrder(order.id, { tracking_note });
    push('Tracking note saved.');
    load();
  };

  return (
    <div>
      <h1 className="display text-3xl text-maroon">Orders</h1>

      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto">
        {FILTERS.map((f) => (
          <button key={f || 'all'} type="button" onClick={() => setFilter(f)}
                  className={`whitespace-nowrap border px-4 py-2 text-[11px] uppercase tracking-wide2 transition-colors ${
                    filter === f ? 'border-maroon bg-maroon text-ivory' : 'border-charcoal/20 text-charcoal/60 hover:border-maroon'}`}>
            {f ? ORDER_STATUS[f].label : 'All'}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <EmptyState icon="truck" title="No orders here" copy="Orders appear as customers place them." />
      ) : (
        <ul className="mt-8 space-y-4">
          {rows.map((o) => {
            const open = openId === o.id;
            return (
              <li key={o.id} className="border border-charcoal/12 bg-ivory">
                <button type="button" onClick={() => setOpenId(open ? null : o.id)}
                        aria-expanded={open}
                        className="flex w-full flex-wrap items-center justify-between gap-4 p-5 text-left">
                  <div>
                    <p className="font-serif text-lg text-maroon">{o.order_number}</p>
                    <p className="mt-0.5 text-xs text-charcoal/45">
                      {o.customer_name} · {o.city} · {dateLong(o.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge tone={o.status === 'delivered' ? 'gold' : o.status === 'cancelled' ? 'muted' : 'maroon'}>
                      {ORDER_STATUS[o.status]?.label ?? o.status}
                    </Badge>
                    <span className="font-serif text-lg text-maroon">{money(o.total)}</span>
                    <Icon name="chevronDown" size={16}
                          className={`text-charcoal/35 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </div>
                </button>

                {open && (
                  <div className="grid gap-8 border-t border-charcoal/10 p-6 lg:grid-cols-[1.4fr_1fr]">
                    <div>
                      <h3 className="text-[11px] uppercase tracking-wide2 text-charcoal/45">Items</h3>
                      <ul className="mt-4 divide-y divide-charcoal/8">
                        {(o.order_items ?? []).map((i) => (
                          <li key={i.id} className="flex gap-3 py-3">
                            <div className="w-12 shrink-0"><ProductImage src={i.image_url} alt="" label="" /></div>
                            <div className="flex flex-1 justify-between gap-3 text-sm">
                              <span>
                                <span className="block font-serif text-maroon">{i.title}</span>
                                <span className="text-xs text-charcoal/45">{i.sku} · Qty {i.quantity}</span>
                              </span>
                              <span className="whitespace-nowrap">{money(i.line_total)}</span>
                            </div>
                          </li>
                        ))}
                      </ul>

                      <dl className="mt-5 space-y-2 border-t border-charcoal/10 pt-4 text-sm">
                        <Row k="Subtotal" v={money(o.subtotal)} />
                        {Number(o.discount) > 0 && <Row k={`Discount ${o.coupon_code ? `(${o.coupon_code})` : ''}`} v={`− ${money(o.discount)}`} />}
                        <Row k="Delivery" v={Number(o.delivery_charge) === 0 ? 'Free' : money(o.delivery_charge)} />
                        <div className="flex justify-between border-t border-charcoal/10 pt-3 font-serif text-lg text-maroon">
                          <dt>Total</dt><dd>{money(o.total)}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <h3 className="text-[11px] uppercase tracking-wide2 text-charcoal/45">Deliver to</h3>
                        <address className="mt-3 text-sm not-italic leading-relaxed text-charcoal/70">
                          {o.customer_name}<br />{o.address}<br />{o.city}<br />
                          <a href={`tel:${o.phone}`} className="text-maroon underline">{o.phone}</a>
                        </address>
                        {o.notes && <p className="mt-3 border-l-2 border-gold pl-3 text-sm text-charcoal/65">{o.notes}</p>}
                      </div>

                      <div>
                        <label className="label" htmlFor={`status-${o.id}`}>Order status</label>
                        <select id={`status-${o.id}`} className="field" value={o.status}
                                onChange={(e) => setStatus(o, e.target.value)}>
                          {[...STATUS_FLOW, 'cancelled'].map((s) => (
                            <option key={s} value={s}>{ORDER_STATUS[s].label}</option>
                          ))}
                        </select>
                      </div>

                      <form onSubmit={(e) => { e.preventDefault(); setNote(o, e.target.elements.note.value); }}>
                        <label className="label" htmlFor={`note-${o.id}`}>Tracking note (shown to the customer)</label>
                        <textarea id={`note-${o.id}`} name="note" className="field min-h-20"
                                  defaultValue={o.tracking_note ?? ''}
                                  placeholder="Leopards CN 1234567 — expected Thursday" />
                        <button type="submit" className="btn-outline mt-3 w-full">Save note</button>
                      </form>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

const Row = ({ k, v }) => (
  <div className="flex justify-between"><dt className="text-charcoal/55">{k}</dt><dd>{v}</dd></div>
);
