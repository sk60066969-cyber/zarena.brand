import { Link } from 'react-router-dom';
import { ZarenaMark } from '../brand/Logo';
import Icon from '../ui/Icon';

export default function Hero() {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-maroon">
      {/* Editorial hero photograph goes here. Replace this block with an <img>
          (or a <video>) once the campaign shoot exists — keep the overlay below. */}
      <div className="absolute inset-0">
        <div className="picture-slot h-full w-full animate-slowZoom !bg-maroon-dark" />
        <div className="absolute inset-0 bg-gradient-to-t from-maroon-dark/85 via-maroon/45 to-maroon-dark/55" />
        {/* Tucked into the corner so it never collides with the headline. */}
        <p className="absolute bottom-20 left-5 max-w-[14rem] text-left font-sans text-[10px] leading-relaxed text-ivory/30 sm:left-8">
          Full-bleed campaign photograph goes here — replace this block in
          <code className="mx-1">src/components/home/Hero.jsx</code>
        </p>
      </div>

      <div className="shell relative z-10 py-28 text-center">
        <div className="mx-auto flex max-w-2xl flex-col items-center">
          <ZarenaMark height={92} tone="ivory" animate />

          <p className="eyebrow mt-10 animate-riseIn text-gold [animation-delay:600ms] [animation-fill-mode:both]">
            The Spring Lawn Edit
          </p>

          <h1 className="display mt-5 animate-riseIn text-[2.75rem] text-ivory [animation-delay:750ms] [animation-fill-mode:both] sm:text-6xl lg:text-7xl">
            Discover Elegance,<br />Redefined.
          </h1>

          <p className="mt-6 max-w-md animate-riseIn text-base leading-relaxed text-ivory/75 [animation-delay:900ms] [animation-fill-mode:both]">
            Timeless Pakistani Fashion, Crafted for Every Moment.
          </p>

          <div className="mt-10 flex animate-riseIn flex-wrap items-center justify-center gap-4 [animation-delay:1050ms] [animation-fill-mode:both]">
            <Link to="/collection/unstitched" className="btn-gold">Shop Collection</Link>
            <Link to="/collection/luxury-collection" className="btn-ghost">The Luxury Edit</Link>
          </div>
        </div>
      </div>

      <a href="#new-arrivals" aria-label="Scroll to new arrivals"
         className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-ivory/50 transition-colors hover:text-gold">
        <Icon name="chevronDown" size={26} />
      </a>
    </section>
  );
}
