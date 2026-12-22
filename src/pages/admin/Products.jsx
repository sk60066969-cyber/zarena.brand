import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminListProducts, adminDeleteProduct } from '../../lib/adminApi';
import { money } from '../../lib/format';
import { PageLoader, Badge, ProductImage, EmptyState } from '../../components/ui/Bits';
import Icon from '../../components/ui/Icon';
import { useToast } from '../../context/ToastContext';

export default function AdminProducts() {
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const { push } = useToast();

  const load = () => adminListProducts().then(setRows).catch(() => setRows([]));
  useEffect(() => { load(); }, []);

  if (!rows) return <PageLoader label="Loading products" />;

  const filtered = rows.filter((p) =>
    !q || [p.title, p.sku, p.fabric].some((f) => (f || '').toLowerCase().includes(q.toLowerCase())));

  const onDelete = async (p) => {
    if (!window.confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    await adminDeleteProduct(p.id);
    push('Product deleted.');
    load();
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-3xl text-maroon">Products</h1>
          <p className="mt-2 text-sm text-charcoal/55">{rows.length} in the catalogue</p>
        </div>
        <div className="flex gap-3">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title or SKU"
                 aria-label="Search products" className="field w-56" />
          <Link to="/admin/products/new" className="btn-primary whitespace-nowrap">
            <Icon name="plus" size={14} /> Add product
          </Link>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="box" title="No products" copy="Add your first piece to the catalogue."
                    to="/admin/products/new" action="Add product" />
      ) : (
        <div className="mt-8 overflow-x-auto border border-charcoal/12 bg-ivory">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-charcoal/10 text-[10px] uppercase tracking-wide2 text-charcoal/45">
              <tr>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium">SKU</th>
                <th className="px-5 py-3 font-medium">Price</th>
                <th className="px-5 py-3 font-medium">Stock</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/8">
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 shrink-0"><ProductImage src={p.product_images?.[0]?.url} alt="" label="" /></div>
                      <div>
                        <p className="font-serif text-base text-maroon">{p.title}</p>
                        <p className="text-xs text-charcoal/45">{p.categories?.name ?? 'Uncategorised'} · {p.piece_count} piece</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-xs text-charcoal/55">{p.sku}</td>
                  <td className="px-5 py-3">
                    {money(p.price)}
                    {p.compare_at_price > p.price && (
                      <span className="ml-2 text-xs text-charcoal/35 line-through">{money(p.compare_at_price)}</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <span className={p.stock === 0 ? 'text-red-800' : p.stock <= 5 ? 'text-gold-dark' : ''}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1">
                      <Badge tone={p.is_active ? 'maroon' : 'muted'}>{p.is_active ? 'Live' : 'Hidden'}</Badge>
                      {p.is_new && <Badge tone="outline">New</Badge>}
                      {p.is_luxury && <Badge tone="gold">Luxury</Badge>}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <Link to={`/product/${p.slug}`} aria-label={`View ${p.title}`}
                            className="p-2 text-charcoal/45 hover:text-maroon"><Icon name="eye" size={15} /></Link>
                      <Link to={`/admin/products/${p.id}`} aria-label={`Edit ${p.title}`}
                            className="p-2 text-charcoal/45 hover:text-maroon"><Icon name="edit" size={15} /></Link>
                      <button type="button" onClick={() => onDelete(p)} aria-label={`Delete ${p.title}`}
                              className="p-2 text-charcoal/45 hover:text-red-800"><Icon name="trash" size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
