import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminGetProduct, adminSaveProduct, adminListCategories, adminAddProductImage, adminDeleteProductImage }
  from '../../lib/adminApi';
import { slugify } from '../../lib/format';
import { PageLoader, Alert, ProductImage } from '../../components/ui/Bits';
import Icon from '../../components/ui/Icon';
import { useToast } from '../../context/ToastContext';

const BLANK = {
  sku: '', title: '', slug: '', description: '', fabric: '', components: '',
  piece_count: 3, colour: '', category_id: '', price: '', compare_at_price: '',
  stock: 0, is_active: true, is_new: false, is_featured: false, is_luxury: false,
};

export default function ProductForm() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const { push } = useToast();

  const [form, setForm] = useState(BLANK);
  const [categories, setCategories] = useState([]);
  const [images, setImages] = useState([]);
  const [productId, setProductId] = useState(isNew ? null : id);
  const [loading, setLoading] = useState(!isNew);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { adminListCategories().then(setCategories).catch(() => setCategories([])); }, []);

  useEffect(() => {
    if (isNew) return;
    adminGetProduct(id).then((p) => {
      if (!p) return;
      setForm({ ...BLANK, ...p, compare_at_price: p.compare_at_price ?? '', category_id: p.category_id ?? '' });
      setImages(p.product_images ?? []);
    }).finally(() => setLoading(false));
  }, [id, isNew]);

  if (loading) return <PageLoader />;

  const set = (k) => (e) => {
    const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v, ...(k === 'title' && isNew ? { slug: slugify(v) } : {}) }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      const saved = await adminSaveProduct(form, isNew ? undefined : id);
      push(isNew ? 'Product created.' : 'Product saved.');
      if (isNew) { setProductId(saved.id); navigate(`/admin/products/${saved.id}`, { replace: true }); }
    } catch (err) {
      setError(err.message || 'The product could not be saved.');
    } finally { setBusy(false); }
  };

  const onUpload = async (e) => {
    const files = [...(e.target.files ?? [])];
    if (!files.length || !productId) return;
    setBusy(true);
    try {
      for (const [i, file] of files.entries()) {
        const row = await adminAddProductImage(productId, file, images.length + i, form.title);
        setImages((prev) => [...prev, row]);
      }
      push(`${files.length} image${files.length === 1 ? '' : 's'} uploaded.`);
    } catch (err) {
      setError(err.message || 'The image could not be uploaded.');
    } finally { setBusy(false); e.target.value = ''; }
  };

  const removeImage = async (imgId) => {
    await adminDeleteProductImage(productId, imgId);
    setImages((prev) => prev.filter((i) => i.id !== imgId));
  };

  return (
    <div>
      <Link to="/admin/products" className="inline-flex items-center gap-2 text-[11px] uppercase tracking-wide2 text-charcoal/50 hover:text-maroon">
        <Icon name="arrowLeft" size={14} /> Back to products
      </Link>
      <h1 className="display mt-4 text-3xl text-maroon">{isNew ? 'Add product' : form.title || 'Edit product'}</h1>

      <form onSubmit={submit} className="mt-9 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-8">
          <Panel title="Details">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Title" className="sm:col-span-2">
                <input className="field" required value={form.title} onChange={set('title')} />
              </Field>
              <Field label="SKU"><input className="field" required value={form.sku} onChange={set('sku')} /></Field>
              <Field label="URL slug"><input className="field" required value={form.slug} onChange={set('slug')} /></Field>
              <Field label="Description" className="sm:col-span-2">
                <textarea className="field min-h-28" value={form.description ?? ''} onChange={set('description')} />
              </Field>
              <Field label="Fabric"><input className="field" value={form.fabric ?? ''} onChange={set('fabric')} placeholder="Pure Lawn" /></Field>
              <Field label="Colour"><input className="field" value={form.colour ?? ''} onChange={set('colour')} placeholder="Maroon" /></Field>
              <Field label="Components" className="sm:col-span-2">
                <input className="field" value={form.components ?? ''} onChange={set('components')}
                       placeholder="Shirt, Dupatta, Trouser" />
              </Field>
              <Field label="Pieces">
                <select className="field" value={form.piece_count} onChange={set('piece_count')}>
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} Piece</option>)}
                </select>
              </Field>
              <Field label="Category">
                <select className="field" value={form.category_id ?? ''} onChange={set('category_id')}>
                  <option value="">Uncategorised</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
            </div>
          </Panel>

          <Panel title="Photographs">
            {!productId ? (
              <Alert>Save the product first, then you can upload its photographs.</Alert>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                  {images.map((img) => (
                    <div key={img.id} className="group relative">
                      <ProductImage src={img.url} alt="" label="" />
                      <button type="button" onClick={() => removeImage(img.id)}
                              aria-label="Remove image"
                              className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center bg-ivory/90 text-charcoal/60 opacity-0 transition-opacity group-hover:opacity-100 hover:text-red-800">
                        <Icon name="trash" size={13} />
                      </button>
                    </div>
                  ))}
                  <label className="flex aspect-[3/4] cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-charcoal/25 text-charcoal/40 hover:border-gold hover:text-gold">
                    <Icon name="upload" size={18} />
                    <span className="text-[10px] uppercase tracking-wide">Upload</span>
                    <input type="file" accept="image/*" multiple className="sr-only" onChange={onUpload} />
                  </label>
                </div>
                <p className="mt-3 text-xs text-charcoal/45">
                  The first image is the one shown in the grid; the second is used for the hover swap.
                </p>
              </>
            )}
          </Panel>
        </div>

        <div className="space-y-8">
          <Panel title="Pricing & stock">
            <div className="grid gap-5">
              <Field label="Price (PKR)">
                <input type="number" min="0" step="1" className="field" required value={form.price} onChange={set('price')} />
              </Field>
              <Field label="Compare-at price (PKR)">
                <input type="number" min="0" step="1" className="field" value={form.compare_at_price} onChange={set('compare_at_price')} />
                <p className="mt-1.5 text-[11px] text-charcoal/45">Leave empty if the piece is not on sale.</p>
              </Field>
              <Field label="Stock on hand">
                <input type="number" min="0" step="1" className="field" required value={form.stock} onChange={set('stock')} />
              </Field>
            </div>
          </Panel>

          <Panel title="Visibility">
            <div className="space-y-3">
              <Toggle label="Live on the storefront" checked={form.is_active} onChange={set('is_active')} />
              <Toggle label="Mark as new arrival" checked={form.is_new} onChange={set('is_new')} />
              <Toggle label="Feature on the homepage" checked={form.is_featured} onChange={set('is_featured')} />
              <Toggle label="Part of the Luxury Collection" checked={form.is_luxury} onChange={set('is_luxury')} />
            </div>
          </Panel>

          {error && <Alert tone="error">{error}</Alert>}

          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? 'Saving…' : isNew ? 'Create product' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

const Panel = ({ title, children }) => (
  <section className="border border-charcoal/12 bg-ivory p-7">
    <h2 className="mb-6 font-serif text-xl text-maroon">{title}</h2>
    {children}
  </section>
);

const Field = ({ label, children, className = '' }) => (
  <label className={`block ${className}`}>
    <span className="label">{label}</span>
    {children}
  </label>
);

const Toggle = ({ label, checked, onChange }) => (
  <label className="flex cursor-pointer items-center gap-3 text-sm text-charcoal/70">
    <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 accent-[#542B36]" />
    {label}
  </label>
);
