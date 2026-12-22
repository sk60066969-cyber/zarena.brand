import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ProductImage, Badge, Price } from '../ui/Bits';
import Rating from '../ui/Rating';
import Icon from '../ui/Icon';
import { discountPercent } from '../../lib/format';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';

export default function ProductCard({ product, onQuickView }) {
  const [hover, setHover] = useState(false);
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { push } = useToast();
  const navigate = useNavigate();

  const images = product.product_images ?? [];
  const primary = images[0]?.url ?? null;
  const secondary = images[1]?.url ?? null;
  const off = discountPercent(product.price, product.compare_at_price);
  const soldOut = product.stock <= 0;
  const wished = has(product.id);

  const onWishlist = async (e) => {
    e.preventDefault();
    const res = await toggle(product.id);
    if (res?.needsAuth) { push('Sign in to save pieces to your wishlist.'); navigate('/login'); return; }
    push(res.added ? 'Saved to your wishlist.' : 'Removed from your wishlist.');
  };

  return (
    <article className="group relative"
             onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <Link to={`/product/${product.slug}`} className="block">
        <div className="relative overflow-hidden bg-beige">
          <div className={`card-hover ${soldOut ? 'opacity-60' : ''}`}>
            <ProductImage
              src={hover && secondary ? secondary : primary}
              alt={product.title}
              label={`${product.title} — photograph`}
            />
          </div>

          <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {product.is_new && <Badge tone="maroon">New</Badge>}
            {off > 0 && <Badge tone="gold">{off}% Off</Badge>}
            {product.is_luxury && <Badge tone="ivory">Luxury</Badge>}
            {soldOut && <Badge tone="muted">Sold out</Badge>}
          </div>

          <button type="button" onClick={onWishlist}
                  aria-label={wished ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
                  aria-pressed={wished}
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-ivory/90 text-maroon transition-colors hover:bg-ivory">
            <Icon name="heart" size={15} filled={wished} className={wished ? 'text-gold' : ''} />
          </button>

          {onQuickView && !soldOut && (
            <div className="absolute inset-x-0 bottom-0 translate-y-full opacity-0 transition-all duration-500 ease-silk group-hover:translate-y-0 group-hover:opacity-100">
              <button type="button"
                      onClick={(e) => { e.preventDefault(); onQuickView(product); }}
                      className="w-full bg-maroon/95 py-3 text-[10px] uppercase tracking-wide2 text-ivory hover:bg-maroon">
                Quick view
              </button>
            </div>
          )}
        </div>

        <div className="pt-4">
          <p className="text-[10px] uppercase tracking-wide2 text-charcoal/40">
            {product.piece_count} Piece{product.fabric ? ` · ${product.fabric}` : ''}
          </p>
          <h3 className="mt-1.5 font-serif text-lg leading-snug text-maroon transition-colors group-hover:text-gold-dark">
            {product.title}
          </h3>
          <div className="mt-1.5 flex items-center justify-between gap-2">
            <Price price={product.price} compareAt={product.compare_at_price} size="sm" />
          </div>
          {product.rating_count > 0 && (
            <Rating value={product.rating_avg} count={product.rating_count} className="mt-2" />
          )}
        </div>
      </Link>

      {!soldOut && (
        <button type="button"
                onClick={() => { add(product, 1); push(`${product.title} added to your bag.`); }}
                className="mt-3 w-full border border-maroon/25 py-2.5 text-[10px] uppercase tracking-wide2 text-maroon transition-colors hover:border-maroon hover:bg-maroon hover:text-ivory">
          Add to bag
        </button>
      )}
    </article>
  );
}
