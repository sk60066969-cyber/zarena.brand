import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import ProductGrid from '../components/product/ProductGrid';
import QuickView from '../components/product/QuickView';
import Filters, { SortSelect } from '../components/product/Filters';
import Icon from '../components/ui/Icon';
import { Breadcrumb, EmptyState, PageLoader } from '../components/ui/Bits';
import { getProducts, getFilterFacets, getCategories } from '../lib/api';

const EMPTY = { maxPrice: null, fabrics: [], colours: [], pieces: [], inStockOnly: false, onSaleOnly: false };

const COPY = {
  'new-arrivals':      { title: 'New Arrivals',      blurb: 'The latest pieces to land at ZARÉNA.' },
  'unstitched':        { title: 'Unstitched',        blurb: 'Every piece we make, unstitched and ready for your tailor.' },
  '2-piece':           { title: '2 Piece',           blurb: 'Shirt and dupatta, cut generously.' },
  '3-piece':           { title: '3 Piece',           blurb: 'Shirt, dupatta and trouser — a complete suit.' },
  'embroidered':       { title: 'Embroidered',       blurb: 'Thread work guided by hand onto fine lawn.' },
  'luxury-collection': { title: 'Luxury Collection', blurb: 'Our most considered pieces, in limited runs.' },
  'sale':              { title: 'Sale',              blurb: 'Reduced for a short while.' },
};

export default function Collection() {
  const { slug = 'unstitched' } = useParams();
  const [params, setParams] = useSearchParams();
  const search = params.get('q') || '';

  const [products, setProducts] = useState([]);
  const [facets, setFacets] = useState(null);
  const [filters, setFilters] = useState(EMPTY);
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [quick, setQuick] = useState(null);
  const [categoryName, setCategoryName] = useState(null);

  useEffect(() => {
    setFilters(EMPTY);
    getFilterFacets().then(setFacets).catch(() => setFacets(null));
    getCategories()
      .then((cats) => setCategoryName(cats.find((c) => c.slug === slug)?.name ?? null))
      .catch(() => setCategoryName(null));
  }, [slug]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await getProducts({
        categorySlug: slug, search: search || undefined, sort,
        maxPrice: filters.maxPrice ?? undefined,
        fabrics: filters.fabrics, colours: filters.colours, pieces: filters.pieces,
        inStockOnly: filters.inStockOnly, onSaleOnly: filters.onSaleOnly,
      });
      setProducts(rows);
    } catch {
      setProducts([]);
    } finally { setLoading(false); }
  }, [slug, search, sort, filters]);

  useEffect(() => { load(); }, [load]);

  const heading = useMemo(() => {
    if (search) return { title: `Search: “${search}”`, blurb: `${products.length} piece${products.length === 1 ? '' : 's'} matched.` };
    return COPY[slug] ?? { title: categoryName ?? 'Collection', blurb: '' };
  }, [slug, search, products.length, categoryName]);

  const reset = () => { setFilters(EMPTY); if (search) setParams({}); };

  return (
    <>
      <header className="border-b border-charcoal/8 bg-beige/40">
        <div className="shell py-12">
          <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: heading.title }]} />
          <h1 className="display mt-4 text-4xl text-maroon sm:text-5xl">{heading.title}</h1>
          {heading.blurb && <p className="mt-3 max-w-xl text-sm leading-relaxed text-charcoal/60">{heading.blurb}</p>}
        </div>
      </header>

      <div className="shell py-12">
        <div className="flex items-center justify-between gap-4 pb-6 lg:hidden">
          <button type="button" onClick={() => setDrawer(true)}
                  className="inline-flex items-center gap-2 border border-charcoal/20 px-4 py-2.5 text-[11px] uppercase tracking-wide2 text-charcoal/70">
            <Icon name="filter" size={14} /> Filter
          </button>
          <SortSelect value={sort} onChange={setSort} />
        </div>

        <div className="grid gap-10 lg:grid-cols-[250px_1fr] lg:gap-14">
          <aside className="hidden lg:block">
            {facets && (
              <Filters facets={facets} value={filters} onChange={setFilters}
                       onReset={reset} resultCount={products.length} />
            )}
          </aside>

          <div>
            <div className="hidden items-center justify-end pb-6 lg:flex">
              <SortSelect value={sort} onChange={setSort} />
            </div>

            {loading ? (
              <PageLoader label="Loading the collection" />
            ) : products.length === 0 ? (
              <EmptyState icon="search" title="Nothing matched"
                copy="Try removing a filter, or browse the whole collection."
                onAction={reset} actionLabel="Clear filters" />
            ) : (
              <ProductGrid products={products} onQuickView={setQuick} />
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      <div className={`fixed inset-0 z-[70] lg:hidden ${drawer ? '' : 'pointer-events-none'}`}>
        <div onClick={() => setDrawer(false)}
             className={`absolute inset-0 bg-charcoal/40 transition-opacity duration-500 ${drawer ? 'opacity-100' : 'opacity-0'}`} />
        <div className={`absolute inset-y-0 left-0 w-[85%] max-w-sm overflow-y-auto bg-ivory transition-transform duration-500 ease-silk ${
          drawer ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex items-center justify-between border-b border-charcoal/10 px-6 py-5">
            <h2 className="font-serif text-xl text-maroon">Filter</h2>
            <button type="button" onClick={() => setDrawer(false)} aria-label="Close filters" className="p-2 text-charcoal/50">
              <Icon name="close" size={18} />
            </button>
          </div>
          <div className="px-6 pb-24">
            {facets && (
              <Filters facets={facets} value={filters} onChange={setFilters}
                       onReset={reset} resultCount={products.length} />
            )}
          </div>
          <div className="sticky bottom-0 border-t border-charcoal/10 bg-ivory p-4">
            <button type="button" onClick={() => setDrawer(false)} className="btn-primary w-full">
              Show {products.length} piece{products.length === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      </div>

      <QuickView product={quick} onClose={() => setQuick(null)} />
    </>
  );
}
