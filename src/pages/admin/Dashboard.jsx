import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAdminStats } from '../../lib/adminApi';
import { money, dateShort, ORDER_STATUS } from '../../lib/format';
import { PageLoader, Badge } from '../../components/ui/Bits';
import Icon from '../../components/ui/Icon';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => { getAdminStats().then(setStats).catch(() => setStats(null)); }, []);

  if (!stats) return <PageLoader label="Loading the dashboard" />;

  const cards = [
    { label: 'Total revenue', value: money(stats.revenue), icon: 'tag', note: 'Excludes cancelled orders' },
    { label: 'Total orders', value: stats.orders, icon: 'truck', note: `${stats.completed} delivered` },
    { label: 'Pending orders', value: stats.pending, icon: 'box', note: 'Waiting to be confirmed', to: '/admin/orders' },
    { label: 'Products', value: stats.products, icon: 'grid', note: `${stats.lowStock} low on stock`, to: '/admin/products' },
  ];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="display text-3xl text-maroon">Overview</h1>
        <p className="mt-2 text-sm text-charcoal/55">Where the shop stands right now.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const inner = (
            <div className="h-full border border-charcoal/12 bg-ivory p-6 transition-colors hover:border-gold">
              <div className="flex items-start justify-between">
                <p className="text-[11px] uppercase tracking-wide2 text-charcoal/45">{c.label}</p>
                <span className="text-gold"><Icon name={c.icon} size={16} /></span>
              </div>
              <p className="mt-4 font-serif text-3xl text-maroon">{c.value}</p>
              <p className="mt-1 text-xs text-charcoal/45">{c.note}</p>
            </div>
          );
          return c.to ? <Link key={c.label} to={c.to}>{inner}</Link> : <div key={c.label}>{inner}</div>;
        })}
      </div>

      {stats.pendingReviews > 0 && (
        <Link to="/admin/reviews"
              className="flex items-center justify-between border border-gold/50 bg-gold/10 p-5 text-sm">
          <span className="flex items-center gap-3 text-charcoal/80">
            <Icon name="star" size={16} className="text-gold" />
            {stats.pendingReviews} review{stats.pendingReviews === 1 ? '' : 's'} waiting for approval
          </span>
          <Icon name="chevronRight" size={16} className="text-charcoal/40" />
        </Link>
      )}

      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl text-maroon">Recent orders</h2>
          <Link to="/admin/orders" className="text-[11px] uppercase tracking-wide2 text-gold-dark hover:text-maroon">
            View all
          </Link>
        </div>

        {stats.recent.length === 0 ? (
          <p className="mt-6 border border-dashed border-charcoal/20 p-10 text-center text-sm text-charcoal/45">
            No orders yet.
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto border border-charcoal/12 bg-ivory">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-charcoal/10 text-[10px] uppercase tracking-wide2 text-charcoal/45">
                <tr>
                  <Th>Order</Th><Th>Customer</Th><Th>Date</Th><Th>Status</Th><Th className="text-right">Total</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/8">
                {stats.recent.map((o) => (
                  <tr key={o.id}>
                    <Td><Link to="/admin/orders" className="font-medium text-maroon hover:underline">{o.order_number}</Link></Td>
                    <Td>{o.customer_name}</Td>
                    <Td className="text-charcoal/50">{dateShort(o.created_at)}</Td>
                    <Td><Badge tone={o.status === 'delivered' ? 'gold' : 'muted'}>{ORDER_STATUS[o.status]?.label ?? o.status}</Badge></Td>
                    <Td className="text-right">{money(o.total)}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

const Th = ({ children, className = '' }) => <th className={`px-5 py-3 font-medium ${className}`}>{children}</th>;
const Td = ({ children, className = '' }) => <td className={`px-5 py-4 ${className}`}>{children}</td>;
