import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminListReviews, adminSetReviewStatus } from '../../lib/adminApi';
import { dateLong } from '../../lib/format';
import { PageLoader, Badge, EmptyState } from '../../components/ui/Bits';
import Rating from '../../components/ui/Rating';
import Icon from '../../components/ui/Icon';
import { useToast } from '../../context/ToastContext';

const TABS = [
  { id: 'pending', label: 'Awaiting approval' },
  { id: 'approved', label: 'Published' },
  { id: 'rejected', label: 'Rejected' },
];

export default function AdminReviews() {
  const [tab, setTab] = useState('pending');
  const [rows, setRows] = useState(null);
  const { push } = useToast();

  const load = () => adminListReviews(tab).then(setRows).catch(() => setRows([]));
  useEffect(() => { setRows(null); load(); /* eslint-disable-next-line */ }, [tab]);

  const act = async (r, status) => {
    await adminSetReviewStatus(r.id, status);
    push(status === 'approved' ? 'Review published.' : 'Review rejected.');
    load();
  };

  return (
    <div>
      <h1 className="display text-3xl text-maroon">Reviews</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-charcoal/55">
        Nothing is published until you approve it. Only reviews from customers whose order
        reached shipped or delivered carry the verified badge — that flag is set by the
        database, not here, so it cannot be faked.
      </p>

      <div className="mt-7 flex gap-2">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)}
                  className={`border px-4 py-2 text-[11px] uppercase tracking-wide2 transition-colors ${
                    tab === t.id ? 'border-maroon bg-maroon text-ivory' : 'border-charcoal/20 text-charcoal/60 hover:border-maroon'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {!rows ? <PageLoader /> : rows.length === 0 ? (
        <EmptyState icon="star" title="Nothing here"
          copy={tab === 'pending' ? 'No reviews are waiting for approval.' : 'No reviews in this state.'} />
      ) : (
        <ul className="mt-8 space-y-4">
          {rows.map((r) => (
            <li key={r.id} className="border border-charcoal/12 bg-ivory p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <Rating value={r.rating} showCount={false} size={13} />
                    {r.is_verified
                      ? <Badge tone="gold">Verified purchase</Badge>
                      : <Badge tone="muted">Not a verified purchase</Badge>}
                    <span className="text-[11px] text-charcoal/40">{dateLong(r.created_at)}</span>
                  </div>
                  {r.products && (
                    <Link to={`/product/${r.products.slug}`}
                          className="mt-2 block text-xs uppercase tracking-wide2 text-gold-dark hover:text-maroon">
                      {r.products.title}
                    </Link>
                  )}
                  {r.title && <h3 className="mt-2 font-serif text-lg text-maroon">{r.title}</h3>}
                  {r.body && <p className="mt-1.5 text-sm leading-relaxed text-charcoal/70">{r.body}</p>}
                  <p className="mt-2 text-[11px] text-charcoal/40">{r.author_name || 'ZARÉNA customer'}</p>
                  {r.image_url && <img src={r.image_url} alt="" className="mt-3 h-24 w-24 object-cover" />}
                </div>

                <div className="flex gap-2">
                  {tab !== 'approved' && (
                    <button type="button" onClick={() => act(r, 'approved')} className="btn-outline px-4 py-2">
                      <Icon name="check" size={14} /> Approve
                    </button>
                  )}
                  {tab !== 'rejected' && (
                    <button type="button" onClick={() => act(r, 'rejected')}
                            className="btn px-4 py-2 text-charcoal/50 hover:text-red-800">
                      Reject
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
