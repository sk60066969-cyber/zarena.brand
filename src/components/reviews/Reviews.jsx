import { useState } from 'react';
import { Link } from 'react-router-dom';
import Rating from '../ui/Rating';
import Icon from '../ui/Icon';
import { Badge, Alert, EmptyState } from '../ui/Bits';
import { dateLong } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';
import { submitReview } from '../../lib/api';
import { useToast } from '../../context/ToastContext';

export function ReviewSummary({ product }) {
  if (!product.rating_count) {
    return (
      <div className="flex flex-col gap-2">
        <Rating value={0} count={0} />
        <p className="text-xs text-charcoal/45">
          No one has reviewed this piece yet. Reviews appear here once verified customers write them.
        </p>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-4">
      <span className="font-serif text-4xl text-maroon">{Number(product.rating_avg).toFixed(1)}</span>
      <span>
        <Rating value={product.rating_avg} showCount={false} size={15} />
        <span className="mt-1 block text-xs text-charcoal/50">
          {product.rating_count} verified review{product.rating_count === 1 ? '' : 's'}
        </span>
      </span>
    </div>
  );
}

export function ReviewList({ reviews }) {
  if (!reviews.length) {
    return (
      <EmptyState icon="star" title="No reviews yet"
        copy="We only publish reviews written by customers who actually bought the piece, so this will stay empty until the first order is delivered." />
    );
  }
  return (
    <ul className="divide-y divide-charcoal/8">
      {reviews.map((r) => (
        <li key={r.id} className="py-7">
          <div className="flex flex-wrap items-center gap-3">
            <Rating value={r.rating} showCount={false} size={13} />
            {r.is_verified && (
              <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wide2 text-green-800">
                <Icon name="check" size={12} /> Verified purchase
              </span>
            )}
            <span className="text-[11px] text-charcoal/40">{dateLong(r.created_at)}</span>
          </div>
          {r.title && <h4 className="mt-2 font-serif text-lg text-maroon">{r.title}</h4>}
          {r.body && <p className="mt-1.5 text-sm leading-relaxed text-charcoal/70">{r.body}</p>}
          {r.image_url && (
            <img src={r.image_url} alt="" loading="lazy"
                 className="mt-3 h-24 w-24 object-cover" />
          )}
          <p className="mt-2 text-[11px] text-charcoal/40">{r.author_name || 'ZARÉNA customer'}</p>
        </li>
      ))}
    </ul>
  );
}

export function ReviewForm({ product, existing, onDone }) {
  const { user, profile } = useAuth();
  const { push } = useToast();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return (
      <Alert>
        <Link to="/login" className="underline">Sign in</Link> to write a review.
        Only customers whose order has been delivered get the verified badge.
      </Alert>
    );
  }

  if (existing) {
    return (
      <Alert tone={existing.status === 'approved' ? 'success' : 'info'}>
        {existing.status === 'approved'
          ? 'Your review is published. Thank you.'
          : existing.status === 'pending'
            ? 'Your review has been submitted and is waiting to be approved.'
            : 'Your review was not approved.'}
      </Alert>
    );
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await submitReview({
        product_id: product.id, user_id: user.id,
        author_name: profile?.full_name || 'ZARÉNA customer',
        rating, title: title.trim() || null, body: body.trim() || null, imageFile: file,
      });
      push('Thank you — your review will appear once it is approved.');
      onDone?.();
    } catch (err) {
      setError(err.message || 'Your review could not be saved.');
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <span className="label">Your rating</span>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)}
                    aria-label={`${n} star${n === 1 ? '' : 's'}`} aria-pressed={rating === n}
                    className="p-1">
              <Icon name="star" size={22} filled={n <= rating}
                    className={n <= rating ? 'text-gold' : 'text-charcoal/20'} />
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label" htmlFor="rv-title">Headline</label>
        <input id="rv-title" className="field" value={title} maxLength={80}
               onChange={(e) => setTitle(e.target.value)} placeholder="Beautiful fabric, true to the photos" />
      </div>

      <div>
        <label className="label" htmlFor="rv-body">Your review</label>
        <textarea id="rv-body" className="field min-h-28" value={body} maxLength={1200}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="How did the fabric feel? How was the fit once stitched?" />
      </div>

      <div>
        <label className="label" htmlFor="rv-photo">Add a photo (optional)</label>
        <input id="rv-photo" type="file" accept="image/*"
               onChange={(e) => setFile(e.target.files?.[0] ?? null)}
               className="block w-full text-xs text-charcoal/60 file:mr-3 file:border file:border-charcoal/15 file:bg-white file:px-3 file:py-2 file:text-[11px] file:uppercase file:tracking-wide2" />
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <button type="submit" disabled={busy} className="btn-primary">
        {busy ? 'Submitting…' : 'Submit review'}
      </button>
      <p className="text-[11px] leading-relaxed text-charcoal/45">
        Reviews are checked before publishing. We never write or buy reviews.
      </p>
    </form>
  );
}
