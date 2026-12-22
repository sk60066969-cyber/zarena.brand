import { useEffect, useState } from 'react';
import { adminListCoupons, adminSaveCoupon, adminDeleteCoupon } from '../../lib/adminApi';
import { money, dateShort } from '../../lib/format';
import { PageLoader, Badge, Alert } from '../../components/ui/Bits';
import Icon from '../../components/ui/Icon';
import { useToast } from '../../context/ToastContext';

const BLANK = { code: '', type: 'percent', value: 10, min_order: 0, max_uses: '', expires_at: '', is_active: true };

export default function AdminCoupons() {
  const [rows, setRows] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const { push } = useToast();

  const load = () => adminListCoupons().then(setRows).catch(() => setRows([]));
  useEffect(() => { load(); }, []);

  if (!rows) return <PageLoader label="Loading coupons" />;

  const set = (k) => (e) =>
    setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await adminSaveCoupon(form, editing ?? undefined);
      push(editing ? 'Coupon saved.' : 'Coupon created.');
      setForm(BLANK); setEditing(null); load();
    } catch (err) { setError(err.message || 'The coupon could not be saved.'); }
  };

  const onDelete = async (c) => {
    if (!window.confirm(`Delete coupon ${c.code}?`)) return;
    await adminDeleteCoupon(c.id);
    push('Coupon deleted.');
    load();
  };

  return (
    <div>
      <h1 className="display text-3xl text-maroon">Coupons</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-charcoal/55">
        Codes are never sent to the browser in bulk — the storefront checks one code at a
        time through a database function, so nobody can read your whole coupon list.
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="overflow-x-auto border border-charcoal/12 bg-ivory">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-charcoal/10 text-[10px] uppercase tracking-wide2 text-charcoal/45">
              <tr>
                <th className="px-5 py-3 font-medium">Code</th>
                <th className="px-5 py-3 font-medium">Discount</th>
                <th className="px-5 py-3 font-medium">Min order</th>
                <th className="px-5 py-3 font-medium">Used</th>
                <th className="px-5 py-3 font-medium">Expires</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/8">
              {rows.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-4">
                    <span className="font-medium tracking-wide2 text-maroon">{c.code}</span>
                    {!c.is_active && <Badge tone="muted" className="ml-2">Off</Badge>}
                  </td>
                  <td className="px-5 py-4">{c.type === 'percent' ? `${c.value}%` : money(c.value)}</td>
                  <td className="px-5 py-4">{Number(c.min_order) > 0 ? money(c.min_order) : '—'}</td>
                  <td className="px-5 py-4">{c.used_count}{c.max_uses ? ` / ${c.max_uses}` : ''}</td>
                  <td className="px-5 py-4 text-xs text-charcoal/50">
                    {c.expires_at ? dateShort(c.expires_at) : 'No expiry'}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button type="button" aria-label={`Edit ${c.code}`}
                              onClick={() => { setEditing(c.id); setForm({ ...BLANK, ...c, max_uses: c.max_uses ?? '', expires_at: c.expires_at ? c.expires_at.slice(0, 10) : '' }); }}
                              className="p-2 text-charcoal/45 hover:text-maroon"><Icon name="edit" size={15} /></button>
                      <button type="button" onClick={() => onDelete(c)} aria-label={`Delete ${c.code}`}
                              className="p-2 text-charcoal/45 hover:text-red-800"><Icon name="trash" size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={submit} className="h-fit border border-charcoal/12 bg-ivory p-7">
          <h2 className="font-serif text-xl text-maroon">{editing ? 'Edit coupon' : 'Create coupon'}</h2>
          <div className="mt-6 space-y-5">
            <label className="block"><span className="label">Code</span>
              <input className="field uppercase tracking-wide2" required value={form.code}
                     onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} /></label>
            <label className="block"><span className="label">Type</span>
              <select className="field" value={form.type} onChange={set('type')}>
                <option value="percent">Percentage off</option>
                <option value="fixed">Fixed amount off (PKR)</option>
              </select></label>
            <label className="block"><span className="label">{form.type === 'percent' ? 'Percent off' : 'Amount off (PKR)'}</span>
              <input type="number" min="1" className="field" required value={form.value} onChange={set('value')} /></label>
            <label className="block"><span className="label">Minimum order (PKR)</span>
              <input type="number" min="0" className="field" value={form.min_order} onChange={set('min_order')} /></label>
            <label className="block"><span className="label">Maximum uses</span>
              <input type="number" min="1" className="field" value={form.max_uses} onChange={set('max_uses')}
                     placeholder="Unlimited" /></label>
            <label className="block"><span className="label">Expires on</span>
              <input type="date" className="field" value={form.expires_at} onChange={set('expires_at')} /></label>
            <label className="flex cursor-pointer items-center gap-3 text-sm text-charcoal/70">
              <input type="checkbox" checked={form.is_active} onChange={set('is_active')} className="h-4 w-4 accent-[#542B36]" />
              Active
            </label>
            {error && <Alert tone="error">{error}</Alert>}
            <div className="flex gap-3">
              <button type="submit" className="btn-primary flex-1">{editing ? 'Save' : 'Create'}</button>
              {editing && (
                <button type="button" onClick={() => { setEditing(null); setForm(BLANK); }} className="btn-outline">
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
