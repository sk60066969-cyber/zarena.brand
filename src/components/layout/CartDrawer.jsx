import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { money } from '../../lib/format';
import { deliveryFor } from '../../lib/api';
import { FREE_DELIVERY_OVER } from '../../lib/config';
import Icon from '../ui/Icon';
import { ProductImage, QuantityStepper, EmptyState } from '../ui/Bits';

export default function CartDrawer() {
  const { items, subtotal, open, setOpen, setQuantity, remove } = useCart();

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [open, setOpen]);

  const delivery = deliveryFor(subtotal);
  const toFree = Math.max(0, FREE_DELIVERY_OVER - subtotal);

  return (
    <div className={`fixed inset-0 z-[70] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div onClick={() => setOpen(false)}
           className={`absolute inset-0 bg-charcoal/40 transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`} />
      <aside role="dialog" aria-label="Shopping bag"
             className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-ivory transition-transform duration-500 ease-silk ${
               open ? 'translate-x-0' : 'translate-x-full'}`}>
        <header className="flex items-center justify-between border-b border-charcoal/10 px-6 py-5">
          <h2 className="font-serif text-xl text-maroon">Your bag</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close bag" className="p-2 text-charcoal/50 hover:text-maroon">
            <Icon name="close" size={18} />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 items-center justify-center">
            <EmptyState icon="bag" title="Your bag is empty"
                        copy="Nothing here yet. The new lawn has just landed."
                        action="Shop the collection" to="/collection/unstitched" />
          </div>
        ) : (
          <>
            {toFree > 0 && (
              <p className="border-b border-gold/25 bg-gold/10 px-6 py-3 text-center text-[11px] tracking-wide text-charcoal/70">
                Add {money(toFree)} more for free delivery
              </p>
            )}

            <ul className="flex-1 divide-y divide-charcoal/8 overflow-y-auto px-6">
              {items.map((item) => (
                <li key={item.product_id} className="flex gap-4 py-5">
                  <Link to={`/product/${item.slug}`} onClick={() => setOpen(false)} className="w-20 shrink-0">
                    <ProductImage src={item.image} alt={item.title} label="Photo" />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <Link to={`/product/${item.slug}`} onClick={() => setOpen(false)}
                          className="font-serif text-base leading-snug text-maroon hover:text-gold-dark">
                      {item.title}
                    </Link>
                    <p className="mt-0.5 text-[11px] uppercase tracking-wide text-charcoal/40">{item.sku}</p>
                    <div className="mt-auto flex items-end justify-between gap-3 pt-3">
                      <QuantityStepper value={item.quantity} max={item.stock}
                                       onChange={(q) => setQuantity(item.product_id, q)} />
                      <div className="text-right">
                        <p className="font-serif text-sm text-maroon">{money(item.price * item.quantity)}</p>
                        <button type="button" onClick={() => remove(item.product_id)}
                                className="mt-1 text-[10px] uppercase tracking-wide text-charcoal/40 hover:text-red-800">
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="border-t border-charcoal/10 px-6 py-5">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-charcoal/55">Subtotal</dt><dd>{money(subtotal)}</dd></div>
                <div className="flex justify-between">
                  <dt className="text-charcoal/55">Delivery</dt>
                  <dd>{delivery === 0 ? <span className="text-green-800">Free</span> : money(delivery)}</dd>
                </div>
                <div className="flex justify-between border-t border-charcoal/10 pt-2 font-serif text-lg text-maroon">
                  <dt>Total</dt><dd>{money(subtotal + delivery)}</dd>
                </div>
              </dl>
              <Link to="/checkout" onClick={() => setOpen(false)} className="btn-primary mt-5 w-full">
                Checkout
              </Link>
              <Link to="/cart" onClick={() => setOpen(false)}
                    className="mt-3 block text-center text-[11px] uppercase tracking-wide2 text-charcoal/50 hover:text-maroon">
                View full bag
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
