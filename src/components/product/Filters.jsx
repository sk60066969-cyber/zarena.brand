import { useState } from 'react';
import Icon from '../ui/Icon';
import { amount } from '../../lib/format';

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Best rated' },
  { value: 'name', label: 'Alphabetical' },
];

export function SortSelect({ value, onChange }) {
  return (
    <label className="flex items-center gap-2 text-[11px] uppercase tracking-wide2 text-charcoal/50">
      <span className="hidden sm:inline">Sort</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}
              className="border border-charcoal/15 bg-white px-3 py-2 text-[11px] uppercase tracking-wide2 text-charcoal focus:border-gold focus:outline-none">
        {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

function Group({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-charcoal/10 py-5">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
              className="flex w-full items-center justify-between text-[11px] font-medium uppercase tracking-wide2 text-charcoal/70">
        {title}
        <Icon name="chevronDown" size={14} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="mt-4 space-y-2.5">{children}</div>}
    </div>
  );
}

function Check({ checked, onChange, label }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-charcoal/70 hover:text-maroon">
      <input type="checkbox" checked={checked} onChange={onChange}
             className="h-4 w-4 accent-[#542B36]" />
      {label}
    </label>
  );
}

export default function Filters({ facets, value, onChange, onReset, resultCount }) {
  const toggleIn = (key, item) => {
    const set = new Set(value[key]);
    set.has(item) ? set.delete(item) : set.add(item);
    onChange({ ...value, [key]: [...set] });
  };

  return (
    <div>
      <div className="flex items-center justify-between pb-4">
        <p className="text-[11px] uppercase tracking-wide2 text-charcoal/50">
          {resultCount} piece{resultCount === 1 ? '' : 's'}
        </p>
        <button type="button" onClick={onReset}
                className="text-[11px] uppercase tracking-wide2 text-gold-dark hover:text-maroon">
          Clear all
        </button>
      </div>

      <Group title="Price">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-charcoal/55">
            <span>PKR {amount(facets.minPrice)}</span>
            <span>PKR {amount(value.maxPrice ?? facets.maxPrice)}</span>
          </div>
          <label className="sr-only" htmlFor="price-range">Maximum price</label>
          <input id="price-range" type="range"
                 min={facets.minPrice} max={facets.maxPrice} step={500}
                 value={value.maxPrice ?? facets.maxPrice}
                 onChange={(e) => onChange({ ...value, maxPrice: Number(e.target.value) })}
                 className="w-full accent-[#C5A46D]" />
        </div>
      </Group>

      {facets.pieces.length > 1 && (
        <Group title="Pieces">
          {facets.pieces.map((p) => (
            <Check key={p} label={`${p} Piece`} checked={value.pieces.includes(p)}
                   onChange={() => toggleIn('pieces', p)} />
          ))}
        </Group>
      )}

      {facets.fabrics.length > 0 && (
        <Group title="Fabric">
          {facets.fabrics.map((f) => (
            <Check key={f} label={f} checked={value.fabrics.includes(f)}
                   onChange={() => toggleIn('fabrics', f)} />
          ))}
        </Group>
      )}

      {facets.colours.length > 0 && (
        <Group title="Colour">
          {facets.colours.map((c) => (
            <Check key={c} label={c} checked={value.colours.includes(c)}
                   onChange={() => toggleIn('colours', c)} />
          ))}
        </Group>
      )}

      <Group title="Availability">
        <Check label="In stock only" checked={value.inStockOnly}
               onChange={() => onChange({ ...value, inStockOnly: !value.inStockOnly })} />
        <Check label="On sale" checked={value.onSaleOnly}
               onChange={() => onChange({ ...value, onSaleOnly: !value.onSaleOnly })} />
      </Group>
    </div>
  );
}
