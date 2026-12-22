/**
 * ZARÉNA logo — the same letterform and woven thread as the design canvas.
 *   <ZarenaMark />                     the Z symbol alone (favicon, app icon, loader)
 *   <Logo variant="stacked" />         mark over wordmark over tagline
 *   <Logo variant="horizontal" />      mark | wordmark, for the header
 *   <Logo variant="wordmark" />        type only
 *
 * tone="maroon" on light grounds, tone="ivory" on dark ones.
 */

const Z_PATHS = [
  'M 20 12 L 180 12 L 180 28 L 70 202 L 182 202 L 182 220 L 18 220 L 18 202 L 128 28 L 20 28 Z',
  'M 20 28 L 33 28 L 31 41 L 20 41 Z',
  'M 182 202 L 169 202 L 171 189 L 182 189 Z',
];

const RIBBON =
  'M -16 162 C 30 152, 62 133, 99 115 C 138 96, 172 84, 208 70 C 174 90, 140 104, 99 124 C 62 142, 28 160, -16 162 Z';

const TONES = {
  maroon: { ink: '#542B36', sub: '#7A5A62' },
  ivory:  { ink: '#F8F5EF', sub: '#D8C7A8' },
};

export function ZarenaMark({ height = 48, tone = 'maroon', animate = false, className = '', title = 'ZARÉNA' }) {
  const { ink } = TONES[tone] ?? TONES.maroon;
  const width = Math.round((height * 244) / 228);

  return (
    <svg
      viewBox="-22 2 244 228"
      width={width}
      height={height}
      role="img"
      aria-label={title}
      className={className}
      style={{ display: 'block', overflow: 'visible' }}
    >
      {animate && (
        <defs>
          <clipPath id="zarena-thread-wipe">
            <rect x="-30" y="0" width="260" height="240" className="origin-left animate-[threadWipe_1.4s_cubic-bezier(0.22,0.61,0.36,1)_0.35s_both]" />
          </clipPath>
        </defs>
      )}
      <g clipPath={animate ? 'url(#zarena-thread-wipe)' : undefined}>
        <path d={RIBBON} fill="#C5A46D" />
      </g>
      <g className={animate ? 'animate-[markIn_1s_cubic-bezier(0.22,0.61,0.36,1)_both]' : undefined}>
        {Z_PATHS.map((d) => <path key={d} d={d} fill={ink} />)}
      </g>
    </svg>
  );
}

export function Wordmark({ size = 'md', tone = 'maroon', className = '' }) {
  const { ink } = TONES[tone] ?? TONES.maroon;
  const sizes = { sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl', xl: 'text-5xl md:text-6xl' };
  return (
    <span
      className={`font-serif font-normal tracking-brand ${sizes[size] ?? sizes.md} ${className}`}
      style={{ color: ink, marginRight: '-0.34em' }}
    >
      ZARÉNA
    </span>
  );
}

export default function Logo({
  variant = 'stacked',
  tone = 'maroon',
  markHeight = 72,
  showTagline = true,
  animate = false,
  className = '',
}) {
  const { sub } = TONES[tone] ?? TONES.maroon;

  if (variant === 'wordmark') {
    return (
      <span className={className}>
        <Wordmark tone={tone} size="md" />
      </span>
    );
  }

  if (variant === 'horizontal') {
    return (
      <span className={`flex items-center gap-3 ${className}`}>
        <ZarenaMark height={markHeight} tone={tone} animate={animate} />
        <span className="h-9 w-px bg-gold/70" aria-hidden="true" />
        <span className="flex flex-col items-start leading-none">
          <Wordmark tone={tone} size="sm" />
          {showTagline && (
            <span className="mt-1 font-serif text-[9px] italic tracking-wide2" style={{ color: sub }}>
              Elegance Woven in Every Thread.
            </span>
          )}
        </span>
      </span>
    );
  }

  return (
    <span className={`flex flex-col items-center ${className}`}>
      <ZarenaMark height={markHeight} tone={tone} animate={animate} />
      <span className="mt-6">
        <Wordmark tone={tone} size="lg" />
      </span>
      {showTagline && (
        <>
          <span className="mt-4 block h-px w-14 bg-gold" aria-hidden="true" />
          <span className="mt-4 font-serif text-sm italic tracking-wide" style={{ color: sub }}>
            Elegance Woven in Every Thread.
          </span>
        </>
      )}
    </span>
  );
}
