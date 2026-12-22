import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyOrders } from '../lib/api';
import { money, dateLong, ORDER_STATUS } from '../lib/format';
import { PK_CITIES } from '../lib/config';
import { Breadcrumb, EmptyState, PageLoader, Alert, Badge } from '../components/ui/Bits';
import Icon from '../components/ui/Icon';
import { useToast } from '../context/ToastContext';

const TABS = [
  { id: 'orders', label: 'My orders', icon: 'box' },
  { id: 'profile', label: 'Profile', icon: 'user' },
];

export default function Account() {
  const { user, profile, loading, logout, updateProfile, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { push } = useToast();

  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (!loading && !user) navigate('/login', { replace: true, state: { from: '/account' } });
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    getMyOrders().then(setOrders).catch(() => setOrders([])).finally(() => setBusy(false));
  }, [user]);

  if (loading || !user) return <PageLoader />;

  return (
    <div className="shell py-10">
      <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: 'My account' }]} />

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-4xl text-maroon">
            {profile?.full_name ? `Hello, ${profile.full_name.split(' ')[0]}` : 'My account'}
          </h1>
          <p className="mt-2 text-sm text-charcoal/50">{user.email}</p>
        </div>
        <div className="flex gap-3">
          {isAdmin && <Link to="/admin" className="btn-outline">Admin dashboard</Link>}
          <button type="button" onClick={async () => { await logout(); navigate('/'); }} className="btn-outline">
            <Icon name="logout" size={14} /> Sign out
          </button>
        </div>
      </div>

      <div role="tablist" className="mt-10 flex gap-8 border-b border-charcoal/10">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} type="button" onClick={() => setTab(t.id)}
                  className={`-mb-px flex items-center gap-2 border-b-2 pb-4 text-[11px] font-medium uppercase tracking-wide2 transition-colors ${
                    tab === t.id ? 'border-gold text-maroon' : 'border-transparent text-charcoal/45 hover:text-maroon'}`}>
            <Icon name={t.icon} size={14} /> {t.label}
          </button>
        ))}
        <Link to="/wishlist" className="-mb-px flex items-center gap-2 border-b-2 border-transparent pb-4 text-[11px] font-medium uppercase tracking-wide2 text-charcoal/45 hover:text-maroon">
          <Icon name="heart" size={14} /> Wishlist
        </Link>
      </div>

      <div className="pt-10">
        {tab === 'orders' && (busy ? <PageLoader label="Loading your orders" /> : <Orders orders={orders} />)}
        {tab === 'profile' && (
          <ProfileForm profile={profile} onSave={async (patch) => {
            await updateProfile(patch);
            push('Your details have been saved.');
          }} />
        )}
      </div>
    </div>
  );
}

function Orders({ orders }) {
  if (!orders.length) {
    return (
      <EmptyState icon="box" title="No orders yet"
        copy="When you place an order it will appear here with live tracking."
        action="Shop the collection" to="/collection/unstitched" />
    );
  }
  return (
    <ul className="space-y-5">
      {orders.map((o) => (
        <li key={o.id}>
          <Link to={`/order/${o.id}`}
                className="block border border-charcoal/12 p-6 transition-colors hover:border-gold">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-serif text-xl text-maroon">{o.order_number}</p>
                <p className="mt-1 text-xs text-charcoal/45">{dateLong(o.created_at)}</p>
              </div>
              <div className="flex items-center gap-5">
                <Badge tone={o.status === 'delivered' ? 'gold' : o.status === 'cancelled' ? 'muted' : 'maroon'}>
                  {ORDER_STATUS[o.status]?.label ?? o.status}
                </Badge>
                <span className="font-serif text-lg text-maroon">{money(o.total)}</span>
                <Icon name="chevronRight" size={16} className="text-charcoal/30" />
              </div>
            </div>
            <p className="mt-3 text-sm text-charcoal/55">
              {(o.order_items ?? []).length} item{(o.order_items ?? []).length === 1 ? '' : 's'}
              {o.order_items?.[0] ? ` · ${o.order_items[0].title}${o.order_items.length > 1 ? ` and ${o.order_items.length - 1} more` : ''}` : ''}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ProfileForm({ profile, onSave }) {
  const [form, setForm] = useState({
    full_name: profile?.full_name ?? '', phone: profile?.phone ?? '',
    address: profile?.address ?? '', city: profile?.city ?? '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try { await onSave(form); }
    catch (err) { setError(err.message || 'We could not save your details.'); }
    finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="grid max-w-2xl gap-5 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="label" htmlFor="p-name">Full name</label>
        <input id="p-name" className="field" value={form.full_name} onChange={set('full_name')} />
      </div>
      <div>
        <label className="label" htmlFor="p-phone">Phone</label>
        <input id="p-phone" type="tel" className="field" value={form.phone} onChange={set('phone')} />
      </div>
      <div>
        <label className="label" htmlFor="p-city">City</label>
        <select id="p-city" className="field" value={form.city} onChange={set('city')}>
          <option value="">Select your city</option>
          {PK_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
          <option value="Other">Other</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="p-address">Default delivery address</label>
        <textarea id="p-address" className="field min-h-24" value={form.address} onChange={set('address')} />
      </div>
      {error && <div className="sm:col-span-2"><Alert tone="error">{error}</Alert></div>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  );
}
