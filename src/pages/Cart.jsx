import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { money } from '../lib/format';
import { validateCoupon, deliveryFor } from '../lib/api';
import { Breadcrumb, EmptyState, ProductImage, QuantityStepper, Alert } from '../components/ui/Bits';

export default function Cart() {
  const { items, subtotal, setQuantity, remove } = useCart();
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [checking, setChecking] = useState(false);

  const discount = coupon?.valid ? Number(coupon.discount) : 0;
  const delivery = deliveryFor(subtotal - discount);
  const total = subtotal - discount + delivery;

  const apply = async (e) => {
    e.preventDefault();
    setChecking(true);
    try { setCoupon(await validateCoupon(code, subtotal)); }
    catch { setCoupon({ valid: false, discount: 0, message: 'We could not check that code just now.' }); }
    finally { setChecking(false); }
  };

  if (items.length === 0) {
    return (
      <div className="shell py-10">
        <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: 'Your bag' }]} />
        <EmptyState icon="bag" title="Your bag is empty"
          copy="Nothing here yet. The new lawn has just landed."
          action="Shop the collection" to="/collection/unstitched" />
      </div>
    );
  }

  return (
    <div className="shell py-10">
      <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: 'Your bag' }]} />
      <h1 className="display mt-4 text-4xl text-maroon">Your bag</h1>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
        <ul className="divide-y divide-charcoal/10 border-y border-charcoal/10">
          {items.map((item) => (
            <li key={item.product_id} className="flex gap-5 py-6">
              <Link to={`/product/${item.slug}`} className="w-24 shrink-0 sm:w-28">
                <ProductImage src={item.image} alt={item.title} label="Photo" />
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link to={`/product/${item.slug}`} className="font-serif text-lg text-maroon hover:text-gold-dark">
                      {item.title}
                    </Link>
                    <p className="mt-0.5 text-[11px] uppercase tracking-wide2 text-charcoal/40">{item.sku}</p>
                  </div>
                  <p className="whitespace-nowrap font-serif text-lg text-maroon">
                    {money(item.price * item.quantity)}
                  </p>
                </div>
                <div className="mt-auto flex items-center justify-between gap-4 pt-4">
                  <QuantityStepper value={item.quantity} max={item.stock}
                                   onChange={(q) => setQuantity(item.product_id, q)} />
                  <button type="button" onClick={() => remove(item.product_id)}
                          className="text-[11px] uppercase tracking-wide2 text-charcoal/45 hover:text-red-800">
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit border border-charcoal/12 p-7 lg:sticky lg:top-24">
          <h2 className="font-serif text-2xl text-maroon">Summary</h2>

          <form onSubmit={apply} className="mt-6">
            <label className="label" htmlFor="coupon">Coupon code</label>
            <div className="flex gap-2">
              <input id="coupon" className="field" value={code} placeholder="WELCOME10"
                     onChange={(e) => setCode(e.target.value.toUpperCase())} />
              <button type="submit" disabled={checking || !code.trim()} className="btn-outline whitespace-nowrap px-5">
                {checking ? '…' : 'Apply'}
              </button>
            </div>
            {coupon && (
              <div className="mt-3">
                <Alert tone={coupon.valid ? 'success' : 'error'}>{coupon.message}</Alert>
              </div>
            )}
          </form>

          <dl className="mt-7 space-y-3 border-t border-charcoal/10 pt-6 text-sm">
            <div className="flex justify-between"><dt className="text-charcoal/55">Subtotal</dt><dd>{money(subtotal)}</dd></div>
            {discount > 0 && (
              <div className="flex justify-between text-green-800">
                <dt>Discount ({code})</dt><dd>− {money(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-charcoal/55">Delivery</dt>
              <dd>{delivery === 0 ? <span className="text-green-800">Free</span> : money(delivery)}</dd>
            </div>
            <div className="flex justify-between border-t border-charcoal/10 pt-4 font-serif text-xl text-maroon">
              <dt>Total</dt><dd>{money(total)}</dd>
            </div>
          </dl>

          <Link to="/checkout" state={{ coupon: coupon?.valid ? code : null }}
                className="btn-primary mt-7 w-full">Proceed to checkout</Link>
          <Link to="/collection/unstitched"
                className="mt-4 block text-center text-[11px] uppercase tracking-wide2 text-charcoal/50 hover:text-maroon">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
