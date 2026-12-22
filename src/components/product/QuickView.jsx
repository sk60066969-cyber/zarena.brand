import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductImage, Price, QuantityStepper, Badge } from '../ui/Bits';
import Rating from '../ui/Rating';
import Icon from '../ui/Icon';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

export default function QuickView({ product, onClose }) {
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const { push } = useToast();

  useEffect(() => {
    setQty(1);
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-charcoal/50 animate-fadeIn" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={`Quick view: ${product.title}`}
           className="relative max-h-[92vh] w-full max-w-3xl animate-riseIn overflow-y-auto bg-ivory">
        <button type="button" onClick={onClose} aria-label="Close quick view"
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center bg-ivory/90 text-charcoal/60 hover:text-maroon">
          <Icon name="close" size={18} />
        </button>

        <div className="grid sm:grid-cols-2">
          <div className="bg-beige">
            <ProductImage src={product.product_images?.[0]?.url} alt={product.title}
                          label={`${product.title} — photograph`} />
          </div>

          <div className="flex flex-col p-7 sm:p-9">
            <div className="flex flex-wrap gap-1.5">
              {product.is_new && <Badge tone="maroon">New</Badge>}
              {product.is_luxury && <Badge tone="gold">Luxury</Badge>}
            </div>
            <h2 className="mt-3 font-serif text-2xl leading-snug text-maroon">{product.title}</h2>
            <p className="mt-1 text-[11px] uppercase tracking-wide2 text-charcoal/40">{product.sku}</p>
            <Rating value={product.rating_avg} count={product.rating_count} className="mt-3" />
            <Price price={product.price} compareAt={product.compare_at_price} size="lg" className="mt-4" />

            <p className="mt-4 text-sm leading-relaxed text-charcoal/65 line-clamp-4">{product.description}</p>

            <dl className="mt-5 space-y-2 text-xs">
              <Row label="Fabric" value={product.fabric} />
              <Row label="Includes" value={product.components} />
              <Row label="Availability" value={product.stock > 0 ? `In stock (${product.stock})` : 'Sold out'} />
            </dl>

            <div className="mt-auto pt-6">
              {product.stock > 0 ? (
                <>
                  <div className="flex items-center gap-3">
                    <QuantityStepper value={qty} onChange={setQty} max={product.stock} />
                    <button type="button"
                            onClick={() => { add(product, qty); push(`${product.title} added to your bag.`); onClose(); }}
                            className="btn-primary flex-1">Add to bag</button>
                  </div>
                  <Link to={`/product/${product.slug}`} onClick={onClose}
                        className="mt-3 block text-center text-[11px] uppercase tracking-wide2 text-charcoal/50 hover:text-maroon">
                    Full details
                  </Link>
                </>
              ) : (
                <p className="text-sm text-charcoal/50">This piece is sold out.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex gap-3">
      <dt className="w-24 shrink-0 uppercase tracking-wide text-charcoal/40">{label}</dt>
      <dd className="text-charcoal/75">{value}</dd>
    </div>
  );
}
