import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder, validateCoupon, deliveryFor } from '../lib/api';
import { money } from '../lib/format';
import { PK_CITIES } from '../lib/config';
import { Breadcrumb, EmptyState, Alert, ProductImage } from '../components/ui/Bits';
import Icon from '../components/ui/Icon';

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();

  const [form, setForm] = useState({
    customer_name: '', phone: '', address: '', city: '', notes: '',
  });
  const [code, setCode] = useState(state?.coupon || '');
  const [coupon, setCoupon] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!profile) return;
    setForm((f) => ({
      ...f,
      customer_name: f.customer_name || profile.full_name || '',
      phone: f.phone || profile.phone || '',
      address: f.address || profile.address || '',
      city: f.city || profile.city || '',
    }));
  }, [profile]);

  useEffect(() => {
    if (state?.coupon) validateCoupon(state.coupon, subtotal).then(setCoupon).catch(() => {});
  }, [state, subtotal]);

  const discount = coupon?.valid ? Number(coupon.discount) : 0;
  const delivery = deliveryFor(subtotal - discount);
  const total = subtotal - discount + delivery;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const applyCoupon = async () => {
    try { setCoupon(await validateCoupon(code, subtotal)); }
    catch { setCoupon({ valid: false, discount: 0, message: 'We could not check that code just now.' }); }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^[0-9+\-\s()]{10,}$/.test(form.phone.trim())) {
      return setError('Please enter a phone number we can reach you on.');
    }
    setBusy(true);
    try {
      const order = await createOrder({
        ...form,
        items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
        coupon_code: coupon?.valid ? code : null,
      });
      clear();
      navigate(`/order/${order.id}`, { state: { justPlaced: true } });
    } catch (err) {
      setError(err.message || 'We could not place your order. Please try again.');
    } finally { setBusy(false); }
  };

  if (items.length === 0) {
    return (
      <div className="shell py-10">
        <EmptyState icon="bag" title="Your bag is empty"
          copy="Add a piece before checking out." action="Shop the collection" to="/collection/unstitched" />
      </div>
    );
  }

  return (
    <div className="shell py-10">
      <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: 'Your bag', to: '/cart' }, { label: 'Checkout' }]} />
      <h1 className="display mt-4 text-4xl text-maroon">Checkout</h1>

      {!user && (
        <div className="mt-6 max-w-2xl">
          <Alert>
            Checking out as a guest. <Link to="/login" className="underline">Sign in</Link> instead
            and your order will be saved to your account so you can track it later.
          </Alert>
        </div>
      )}

      <form onSubmit={submit} className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
        <div className="space-y-8">
          <fieldset>
            <legend className="font-serif text-2xl text-maroon">Delivery details</legend>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="name">Full name</label>
                <input id="name" className="field" required value={form.customer_name}
                       onChange={set('customer_name')} autoComplete="name" />
              </div>
              <div>
                <label className="label" htmlFor="phone">Phone number</label>
                <input id="phone" className="field" required value={form.phone} type="tel"
                       onChange={set('phone')} autoComplete="tel" placeholder="03XX XXXXXXX" />
              </div>
              <div>
                <label className="label" htmlFor="city">City</label>
                <select id="city" className="field" required value={form.city} onChange={set('city')}>
                  <option value="">Select your city</option>
                  {PK_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="address">Complete delivery address</label>
                <textarea id="address" className="field min-h-24" required value={form.address}
                          onChange={set('address')} autoComplete="street-address"
                          placeholder="House / flat number, street, area, nearest landmark" />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="notes">Order notes (optional)</label>
                <textarea id="notes" className="field min-h-20" value={form.notes} onChange={set('notes')}
                          placeholder="Anything the courier should know" />
              </div>
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-serif text-2xl text-maroon">Payment</legend>
            <label className="mt-5 flex cursor-pointer items-start gap-4 border border-maroon/40 bg-beige/40 p-5">
              <input type="radio" name="payment" defaultChecked className="mt-1 h-4 w-4 accent-[#542B36]" />
              <span>
                <span className="block font-medium text-maroon">Cash on Delivery</span>
                <span className="mt-1 block text-sm text-charcoal/60">
                  Pay the courier in cash when your parcel arrives.
                </span>
              </span>
            </label>
            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-charcoal/50">
              <span className="mt-0.5 text-gold"><Icon name="shield" size={14} /></span>
              Cash on delivery is the only method enabled. Card and wallet payments need a
              payment provider account — see the README before switching them on.
            </p>
          </fieldset>

          {error && <Alert tone="error">{error}</Alert>}
        </div>

        <aside className="h-fit border border-charcoal/12 p-7 lg:sticky lg:top-24">
          <h2 className="font-serif text-2xl text-maroon">Your order</h2>

          <ul className="mt-6 space-y-4 border-b border-charcoal/10 pb-6">
            {items.map((i) => (
              <li key={i.product_id} className="flex gap-3">
                <div className="w-14 shrink-0"><ProductImage src={i.image} alt="" label="" /></div>
                <div className="flex flex-1 justify-between gap-3 text-sm">
                  <span>
                    <span className="block font-serif text-maroon">{i.title}</span>
                    <span className="text-xs text-charcoal/45">Qty {i.quantity}</span>
                  </span>
                  <span className="whitespace-nowrap">{money(i.price * i.quantity)}</span>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-5">
            <label className="label" htmlFor="co-coupon">Coupon code</label>
            <div className="flex gap-2">
              <input id="co-coupon" className="field" value={code}
                     onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="WELCOME10" />
              <button type="button" onClick={applyCoupon} disabled={!code.trim()}
                      className="btn-outline whitespace-nowrap px-5">Apply</button>
            </div>
            {coupon && (
              <div className="mt-3"><Alert tone={coupon.valid ? 'success' : 'error'}>{coupon.message}</Alert></div>
            )}
          </div>

          <dl className="mt-6 space-y-3 border-t border-charcoal/10 pt-5 text-sm">
            <div className="flex justify-between"><dt className="text-charcoal/55">Subtotal</dt><dd>{money(subtotal)}</dd></div>
            {discount > 0 && (
              <div className="flex justify-between text-green-800"><dt>Discount</dt><dd>− {money(discount)}</dd></div>
            )}
            <div className="flex justify-between">
              <dt className="text-charcoal/55">Delivery</dt>
              <dd>{delivery === 0 ? <span className="text-green-800">Free</span> : money(delivery)}</dd>
            </div>
            <div className="flex justify-between border-t border-charcoal/10 pt-4 font-serif text-xl text-maroon">
              <dt>Total</dt><dd>{money(total)}</dd>
            </div>
          </dl>

          <button type="submit" disabled={busy} className="btn-primary mt-7 w-full">
            {busy ? 'Placing your order…' : `Place order · ${money(total)}`}
          </button>
          <p className="mt-4 text-center text-[11px] leading-relaxed text-charcoal/45">
            Prices are recalculated on the server when your order is placed.
          </p>
        </aside>
      </form>
    </div>
  );
}
