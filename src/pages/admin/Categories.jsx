import { useEffect, useState } from 'react';
import { adminListCategories, adminSaveCategory, adminDeleteCategory } from '../../lib/adminApi';
import { slugify } from '../../lib/format';
import { PageLoader, Badge, Alert } from '../../components/ui/Bits';
import Icon from '../../components/ui/Icon';
import { useToast } from '../../context/ToastContext';

const BLANK = { name: '', slug: '', description: '', sort_order: 0, is_active: true };

export default function AdminCategories() {
  const [rows, setRows] = useState(null);
  const [form, setForm] = useState(BLANK);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const { push } = useToast();

  const load = () => adminListCategories().then(setRows).catch(() => setRows([]));
  useEffect(() => { load(); }, []);

  if (!rows) return <PageLoader label="Loading categories" />;

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v, ...(k === 'name' && !editing ? { slug: slugify(v) } : {}) }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await adminSaveCategory(form, editing ?? undefined);
      push(editing ? 'Category saved.' : 'Category created.');
      setForm(BLANK); setEditing(null); load();
    } catch (err) { setError(err.message || 'The category could not be saved.'); }
  };

  const onEdit = (c) => { setEditing(c.id); setForm({ ...BLANK, ...c }); };

  const onDelete = async (c) => {
    if (!window.confirm(`Delete "${c.name}"? Products in it become uncategorised.`)) return;
    await adminDeleteCategory(c.id);
    push('Category deleted.');
    load();
  };

  return (
    <div>
      <h1 className="display text-3xl text-maroon">Categories</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="overflow-x-auto border border-charcoal/12 bg-ivory">
          <table className="w-full min-w-[460px] text-left text-sm">
            <thead className="border-b border-charcoal/10 text-[10px] uppercase tracking-wide2 text-charcoal/45">
              <tr>
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Slug</th>
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/8">
              {rows.map((c) => (
                <tr key={c.id}>
                  <td className="px-5 py-4 font-serif text-base text-maroon">{c.name}</td>
                  <td className="px-5 py-4 text-xs text-charcoal/50">/{c.slug}</td>
                  <td className="px-5 py-4">{c.sort_order}</td>
                  <td className="px-5 py-4">
                    <Badge tone={c.is_active ? 'maroon' : 'muted'}>{c.is_active ? 'Live' : 'Hidden'}</Badge>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => onEdit(c)} aria-label={`Edit ${c.name}`}
                              className="p-2 text-charcoal/45 hover:text-maroon"><Icon name="edit" size={15} /></button>
                      <button type="button" onClick={() => onDelete(c)} aria-label={`Delete ${c.name}`}
                              className="p-2 text-charcoal/45 hover:text-red-800"><Icon name="trash" size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={submit} className="h-fit border border-charcoal/12 bg-ivory p-7">
          <h2 className="font-serif text-xl text-maroon">{editing ? 'Edit category' : 'Add category'}</h2>
          <div className="mt-6 space-y-5">
            <label className="block"><span className="label">Name</span>
              <input className="field" required value={form.name} onChange={set('name')} /></label>
            <label className="block"><span className="label">Slug</span>
              <input className="field" required value={form.slug} onChange={set('slug')} /></label>
            <label className="block"><span className="label">Description</span>
              <textarea className="field min-h-20" value={form.description ?? ''} onChange={set('description')} /></label>
            <label className="block"><span className="label">Sort order</span>
              <input type="number" className="field" value={form.sort_order} onChange={set('sort_order')} /></label>
            <label className="flex cursor-pointer items-center gap-3 text-sm text-charcoal/70">
              <input type="checkbox" checked={form.is_active} onChange={set('is_active')} className="h-4 w-4 accent-[#542B36]" />
              Show in navigation
            </label>
            {error && <Alert tone="error">{error}</Alert>}
            <div className="flex gap-3">
              <button type="submit" className="btn-primary flex-1">{editing ? 'Save' : 'Add'}</button>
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
