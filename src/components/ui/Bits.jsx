import { Link } from 'react-router-dom';
import Icon from './Icon';

export function Badge({ children, tone = 'maroon', className = '' }) {
  const tones = {
    maroon: 'bg-maroon text-ivory',
    gold: 'bg-gold text-white',
    ivory: 'bg-ivory/95 text-maroon',
    outline: 'border border-charcoal/20 text-charcoal/70',
    muted: 'bg-charcoal/10 text-charcoal/70',
  };
  return (
    <span className={`inline-block px-2.5 py-1 text-[9px] font-medium uppercase tracking-wide2 ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function Spinner({ className = '' }) {
  return (
    <span className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-gold/30 border-t-gold ${className}`}
          role="status" aria-label="Loading" />
  );
}

export function PageLoader({ label = 'Loading' }) {
  return (
    <div className="flex min-h-[48vh] flex-col items-center justify-center gap-4">
      <Spinner />
      <p className="text-[11px] uppercase tracking-wide2 text-charcoal/40">{label}</p>
    </div>
  );
}

/** Where a real photograph goes. Drop an <img> in once the shoot exists. */
export function PictureSlot({ label = 'Product photograph', ratio = '3 / 4', className = '' }) {
  return (
    <div className={`picture-slot h-full w-full ${className}`} style={{ aspectRatio: ratio }}>
      <span className="px-4">{label}</span>
    </div>
  );
}

/** Shows the product photo when there is one, the slot when there is not. */
export function ProductImage({ src, alt, ratio = '3 / 4', className = '', label }) {
  if (!src) return <PictureSlot label={label || alt || 'Product photograph'} ratio={ratio} className={className} />;
  return (
    <img src={src} alt={alt || ''} loading="lazy" decoding="async"
         className={`h-full w-full object-cover ${className}`} style={{ aspectRatio: ratio }} />
  );
}

export function SectionHeading({ eyebrow, title, copy, align = 'center', action, to }) {
  const alignment = align === 'left' ? 'items-start text-left' : 'items-center text-center';
  return (
    <div className={`flex flex-col ${alignment} gap-3`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="display text-3xl text-maroon sm:text-4xl">{title}</h2>
      <span className="my-1 block h-px w-12 bg-gold" aria-hidden="true" />
      {copy && <p className="max-w-xl text-sm leading-relaxed text-charcoal/60">{copy}</p>}
      {action && to && (
        <Link to={to} className="mt-2 inline-flex items-center gap-2 border-b border-gold pb-1 text-[11px] font-medium uppercase tracking-wide2 text-maroon transition-colors hover:text-gold-dark">
          {action} <Icon name="arrowRight" size={14} />
        </Link>
      )}
    </div>
  );
}

export function EmptyState({ icon = 'box', title, copy, action, to, onAction, actionLabel }) {
  return (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 text-gold">
        <Icon name={icon} size={22} />
      </span>
      <h3 className="font-serif text-2xl text-maroon">{title}</h3>
      {copy && <p className="max-w-sm text-sm leading-relaxed text-charcoal/55">{copy}</p>}
      {to && action && <Link to={to} className="btn-outline mt-2">{action}</Link>}
      {onAction && actionLabel && (
        <button type="button" onClick={onAction} className="btn-outline mt-2">{actionLabel}</button>
      )}
    </div>
  );
}

export function Alert({ tone = 'info', children, className = '' }) {
  const tones = {
    info: 'border-gold/40 bg-gold/10 text-charcoal/80',
    error: 'border-red-700/30 bg-red-50 text-red-900',
    success: 'border-green-700/25 bg-green-50 text-green-900',
  };
  return (
    <div role={tone === 'error' ? 'alert' : 'status'}
         className={`border px-4 py-3 text-sm leading-relaxed ${tones[tone]} ${className}`}>
      {children}
    </div>
  );
}

export function Price({ price, compareAt, size = 'md', className = '' }) {
  const fmt = (n) => `PKR ${new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 }).format(Math.round(n))}`;
  const sizes = { sm: 'text-sm', md: 'text-base', lg: 'text-2xl' };
  const onSale = compareAt && compareAt > price;
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      <span className={`font-serif ${sizes[size]} text-maroon`}>{fmt(price)}</span>
      {onSale && <span className="text-xs text-charcoal/35 line-through">{fmt(compareAt)}</span>}
    </span>
  );
}

export function QuantityStepper({ value, onChange, max = 99, min = 1 }) {
  return (
    <div className="inline-flex items-center border border-charcoal/15">
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))}
              disabled={value <= min} aria-label="Decrease quantity"
              className="flex h-11 w-11 items-center justify-center text-charcoal/60 transition-colors hover:text-maroon disabled:opacity-30">
        <Icon name="minus" size={14} />
      </button>
      <span className="w-10 text-center text-sm tabular-nums" aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))}
              disabled={value >= max} aria-label="Increase quantity"
              className="flex h-11 w-11 items-center justify-center text-charcoal/60 transition-colors hover:text-maroon disabled:opacity-30">
        <Icon name="plus" size={14} />
      </button>
    </div>
  );
}

export function Breadcrumb({ trail }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wide2 text-charcoal/40">
      {trail.map((item, i) => (
        <span key={item.label} className="flex items-center gap-2">
          {i > 0 && <Icon name="chevronRight" size={11} className="text-charcoal/25" />}
          {item.to ? (
            <Link to={item.to} className="transition-colors hover:text-maroon">{item.label}</Link>
          ) : (
            <span className="text-maroon">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
