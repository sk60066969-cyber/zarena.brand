import { useEffect } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ZarenaMark } from '../brand/Logo';
import Icon from '../ui/Icon';
import { PageLoader, Alert } from '../ui/Bits';
import { IS_LIVE } from '../../lib/config';

const LINKS = [
  { to: '/admin',            label: 'Overview',   icon: 'grid',  end: true },
  { to: '/admin/products',   label: 'Products',   icon: 'box' },
  { to: '/admin/orders',     label: 'Orders',     icon: 'truck' },
  { to: '/admin/categories', label: 'Categories', icon: 'filter' },
  { to: '/admin/reviews',    label: 'Reviews',    icon: 'star' },
  { to: '/admin/coupons',    label: 'Coupons',    icon: 'tag' },
];

export default function AdminLayout() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) navigate('/login', { replace: true, state: { from: '/admin' } });
  }, [loading, user, navigate]);

  if (loading || !user) return <PageLoader />;

  if (!isAdmin) {
    return (
      <div className="shell flex min-h-[60vh] items-center justify-center py-16">
        <div className="max-w-md text-center">
          <h1 className="display text-3xl text-maroon">Administrators only</h1>
          <p className="mt-4 text-sm leading-relaxed text-charcoal/60">
            This account does not have admin rights. Run{' '}
            <code className="bg-charcoal/5 px-1">supabase/04_make_admin.sql</code> with your email
            to grant them — it cannot be done from the browser, by design.
          </p>
          <Link to="/" className="btn-outline mt-8">Back to the shop</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-beige/25">
      <div className="shell py-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-charcoal/10 pb-6">
          <Link to="/" className="flex items-center gap-3">
            <ZarenaMark height={32} />
            <span className="font-serif text-xl tracking-wide2 text-maroon">Admin</span>
          </Link>
          <Link to="/" className="text-[11px] uppercase tracking-wide2 text-charcoal/50 hover:text-maroon">
            View storefront →
          </Link>
        </header>

        {!IS_LIVE && (
          <div className="mt-6">
            <Alert>
              Demo mode — every change here is stored in this browser only and resets if you clear
              site data. Connect Supabase to manage a real catalogue.
            </Alert>
          </div>
        )}

        <nav aria-label="Admin sections" className="no-scrollbar mt-6 flex gap-1 overflow-x-auto border-b border-charcoal/10">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}
              className={({ isActive }) =>
                `-mb-px flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-[11px] font-medium uppercase tracking-wide2 transition-colors ${
                  isActive ? 'border-gold text-maroon' : 'border-transparent text-charcoal/45 hover:text-maroon'}`}>
              <Icon name={l.icon} size={14} /> {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="py-10"><Outlet /></div>
      </div>
    </div>
  );
}
