import Icon from './Icon';

export default function Rating({ value = 0, count, size = 13, showCount = true, className = '' }) {
  const v = Number(value) || 0;
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className="flex items-center gap-0.5" role="img"
            aria-label={`${v.toFixed(1)} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Icon key={i} name="star" size={size} strokeWidth={1.2}
                filled={i <= Math.round(v)}
                className={i <= Math.round(v) ? 'text-gold' : 'text-charcoal/20'} />
        ))}
      </span>
      {showCount && (
        <span className="text-[11px] text-charcoal/50">
          {count ? `${v.toFixed(1)} (${count})` : 'No reviews yet'}
        </span>
      )}
    </span>
  );
}
