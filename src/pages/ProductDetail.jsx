import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getProductBySlug, getRelatedProducts, getProductReviews, getMyReview } from '../lib/api';
import { discountPercent, money } from '../lib/format';
import { Badge, Breadcrumb, EmptyState, PageLoader, Price, ProductImage, QuantityStepper, Alert }
  from '../components/ui/Bits';
import Icon from '../components/ui/Icon';
import ProductGrid from '../components/product/ProductGrid';
import Reveal from '../components/ui/Reveal';
import { ReviewList, ReviewForm, ReviewSummary } from '../components/reviews/Reviews';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { WHATSAPP_NUMBER } from '../lib/config';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { user } = useAuth();
  const { push } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [myReview, setMyReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('details');
  const [zoom, setZoom] = useState(false);

  const loadReviews = useCallback(async (p) => {
    if (!p) return;
    setReviews(await getProductReviews(p.id).catch(() => []));
    setMyReview(await getMyReview(p.id, user?.id).catch(() => null));
  }, [user]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setActive(0);
    setQty(1);
    (async () => {
      try {
        const p = await getProductBySlug(slug);
        if (!alive) return;
        setProduct(p);
        if (p) {
          setRelated(await getRelatedProducts(p, 4));
          await loadReviews(p);
        }
      } finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, [slug, loadReviews]);

  if (loading) return <PageLoader label="Loading the piece" />;
  if (!product) {
    return (
      <div className="shell">
        <EmptyState icon="search" title="We could not find that piece"
          copy="It may have sold out or been renamed." action="Browse the collection" to="/collection/unstitched" />
      </div>
    );
  }

  const images = product.product_images ?? [];
  const off = discountPercent(product.price, product.compare_at_price);
  const soldOut = product.stock <= 0;
  const wished = has(product.id);
  const lowStock = product.stock > 0 && product.stock <= 5;

  const onWishlist = async () => {
    const res = await toggle(product.id);
    if (res?.needsAuth) { push('Sign in to save pieces.'); return navigate('/login'); }
    push(res.added ? 'Saved to your wishlist.' : 'Removed from your wishlist.');
  };

  const buyNow = () => { add(product, qty); navigate('/checkout'); };

  const askOnWhatsApp = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello ZARÉNA, I would like to ask about "${product.title}" (${product.sku}).`
  )}`;

  return (
    <>
      <div className="shell py-8">
        <Breadcrumb trail={[
          { label: 'Home', to: '/' },
          { label: product.categories?.name ?? 'Collection', to: `/collection/${product.categories?.slug ?? 'unstitched'}` },
          { label: product.title },
        ]} />
      </div>

      <div className="shell grid gap-12 pb-20 lg:grid-cols-2 lg:gap-16">
        {/* ------------------------------- gallery ------------------------------ */}
        <div>
          <div className={`relative overflow-hidden bg-beige ${zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
               onClick={() => images.length > 0 && setZoom((z) => !z)}>
            <div className={`transition-transform duration-700 ease-silk ${zoom ? 'scale-[1.8]' : 'scale-100'}`}>
              <ProductImage src={images[active]?.url} alt={product.title} ratio="3 / 4"
                            label={`${product.title} — photograph ${active + 1}`} />
            </div>
            <div className="pointer-events-none absolute left-4 top-4 flex flex-col gap-1.5">
              {product.is_new && <Badge tone="maroon">New</Badge>}
              {off > 0 && <Badge tone="gold">{off}% Off</Badge>}
              {product.is_luxury && <Badge tone="ivory">Luxury</Badge>}
            </div>
            {images.length > 0 && (
              <span className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1.5 bg-ivory/90 px-3 py-1.5 text-[10px] uppercase tracking-wide2 text-maroon">
                <Icon name="zoom" size={12} /> {zoom ? 'Click to zoom out' : 'Click to zoom'}
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2">
              {images.map((img, i) => (
                <button key={img.id} type="button" onClick={() => { setActive(i); setZoom(false); }}
                        aria-label={`Show photograph ${i + 1}`} aria-pressed={i === active}
                        className={`overflow-hidden border-2 transition-colors ${i === active ? 'border-gold' : 'border-transparent hover:border-charcoal/20'}`}>
                  <ProductImage src={img.url} alt="" ratio="3 / 4" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* -------------------------------- info -------------------------------- */}
        <div className="lg:py-4">
          <p className="text-[11px] uppercase tracking-wide2 text-charcoal/40">
            {product.sku}{product.colour ? ` · ${product.colour}` : ''}
          </p>
          <h1 className="display mt-2 text-3xl text-maroon sm:text-4xl">{product.title}</h1>

          <div className="mt-4"><ReviewSummary product={product} /></div>

          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <Price price={product.price} compareAt={product.compare_at_price} size="lg" />
            {off > 0 && (
              <span className="text-xs font-medium uppercase tracking-wide2 text-gold-dark">
                You save {money(product.compare_at_price - product.price)} ({off}%)
              </span>
            )}
          </div>

          <p className="mt-6 text-sm leading-relaxed text-charcoal/70">{product.description}</p>

          <dl className="mt-7 space-y-3 border-y border-charcoal/10 py-6 text-sm">
            <Spec label="Fabric" value={product.fabric} />
            <Spec label="Includes" value={product.components} />
            <Spec label="Suit type" value={`${product.piece_count} Piece`} />
            <Spec label="Colour" value={product.colour} />
            <Spec label="Availability" value={
              soldOut
                ? <span className="text-red-800">Sold out</span>
                : lowStock
                  ? <span className="text-gold-dark">Only {product.stock} left</span>
                  : <span className="text-green-800">In stock ({product.stock} available)</span>
            } />
          </dl>

          {soldOut ? (
            <div className="mt-7">
              <Alert>
                This piece has sold out. Message us on WhatsApp and we will tell you if it is restocked.
              </Alert>
              <a href={askOnWhatsApp} target="_blank" rel="noreferrer" className="btn-outline mt-4 w-full">
                Ask about this piece
              </a>
            </div>
          ) : (
            <div className="mt-7 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <QuantityStepper value={qty} onChange={setQty} max={product.stock} />
                <button type="button" onClick={() => { add(product, qty); push(`${product.title} added to your bag.`); }}
                        className="btn-primary flex-1">Add to bag</button>
              </div>
              <button type="button" onClick={buyNow} className="btn-gold w-full">Buy now</button>
              <div className="flex gap-3">
                <button type="button" onClick={onWishlist} aria-pressed={wished}
                        className="btn-outline flex-1">
                  <Icon name="heart" size={14} filled={wished} />
                  {wished ? 'Saved' : 'Add to wishlist'}
                </button>
                <a href={askOnWhatsApp} target="_blank" rel="noreferrer" className="btn-outline flex-1">
                  <Icon name="chat" size={14} /> Ask a question
                </a>
              </div>
            </div>
          )}

          <ul className="mt-8 grid gap-3 text-xs text-charcoal/60 sm:grid-cols-3">
            <Assurance icon="truck" text="Delivery in 2–5 working days" />
            <Assurance icon="shield" text="Cash on delivery available" />
            <Assurance icon="refresh" text="7-day exchange on unopened pieces" />
          </ul>
        </div>
      </div>

      {/* --------------------------------- tabs --------------------------------- */}
      <section className="border-t border-charcoal/10">
        <div className="shell py-14">
          <div role="tablist" aria-label="Product information" className="flex flex-wrap gap-8 border-b border-charcoal/10">
            {[
              { id: 'details', label: 'Description' },
              { id: 'delivery', label: 'Delivery & Returns' },
              { id: 'reviews', label: `Reviews (${reviews.length})` },
            ].map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} type="button"
                      onClick={() => setTab(t.id)}
                      className={`-mb-px border-b-2 pb-4 text-[11px] font-medium uppercase tracking-wide2 transition-colors ${
                        tab === t.id ? 'border-gold text-maroon' : 'border-transparent text-charcoal/45 hover:text-maroon'}`}>
                {t.label}
              </button>
            ))}
          </div>

          <div className="pt-10">
            {tab === 'details' && (
              <div className="grid gap-10 lg:grid-cols-2">
                <div className="max-w-prose text-sm leading-relaxed text-charcoal/70">
                  <p>{product.description}</p>
                  <h3 className="mt-7 font-serif text-xl text-maroon">What is in the suit</h3>
                  <ul className="mt-3 space-y-2">
                    {(product.components || '').split(',').filter(Boolean).map((c) => (
                      <li key={c} className="flex items-start gap-2">
                        <span className="mt-1 text-gold"><Icon name="check" size={13} /></span>{c.trim()}
                      </li>
                    ))}
                  </ul>
                  <h3 className="mt-7 font-serif text-xl text-maroon">Care</h3>
                  <p className="mt-2">
                    First wash separately in cold water. Do not bleach. Dry in shade to protect the print,
                    and press on a medium setting from the reverse.
                  </p>
                </div>
                <div className="bg-beige">
                  <ProductImage src={images[1]?.url} alt="" ratio="4 / 3" label="Fabric detail photograph" />
                </div>
              </div>
            )}

            {tab === 'delivery' && (
              <div className="grid max-w-4xl gap-8 text-sm leading-relaxed text-charcoal/70 sm:grid-cols-2">
                <div>
                  <h3 className="font-serif text-xl text-maroon">Delivery</h3>
                  <p className="mt-3">
                    Orders are dispatched within one working day. Delivery takes 2–3 working days to
                    Karachi, Lahore and Islamabad, and 3–5 working days elsewhere in Pakistan.
                    Cash on delivery is available nationwide.
                  </p>
                </div>
                <div>
                  <h3 className="font-serif text-xl text-maroon">Returns & exchanges</h3>
                  <p className="mt-3">
                    Unstitched pieces can be exchanged within 7 days of delivery provided the packaging is
                    unopened and the fabric uncut. Once a piece has been cut or stitched we cannot take it
                    back. Message us on WhatsApp to arrange an exchange.
                  </p>
                </div>
              </div>
            )}

            {tab === 'reviews' && (
              <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
                <div>
                  <ReviewList reviews={reviews} />
                </div>
                <div className="lg:border-l lg:border-charcoal/10 lg:pl-12">
                  <h3 className="font-serif text-2xl text-maroon">Write a review</h3>
                  <p className="mt-2 text-sm text-charcoal/55">
                    Bought this piece? Tell other customers how it turned out.
                  </p>
                  <div className="mt-6">
                    <ReviewForm product={product} existing={myReview} onDone={() => loadReviews(product)} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="shell py-16">
          <Reveal>
            <h2 className="display text-center text-3xl text-maroon">You may also like</h2>
            <span className="mx-auto mt-4 block h-px w-12 bg-gold" aria-hidden="true" />
          </Reveal>
          <div className="mt-12"><ProductGrid products={related} /></div>
        </section>
      )}
    </>
  );
}

function Spec({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex gap-4">
      <dt className="w-28 shrink-0 text-[11px] uppercase tracking-wide2 text-charcoal/40">{label}</dt>
      <dd className="text-charcoal/75">{value}</dd>
    </div>
  );
}

function Assurance({ icon, text }) {
  return (
    <li className="flex items-start gap-2">
      <span className="mt-0.5 text-gold"><Icon name={icon} size={15} /></span>{text}
    </li>
  );
}
