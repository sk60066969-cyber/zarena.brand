import { useState } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../ui/Reveal';
import Icon from '../ui/Icon';
import { PictureSlot, SectionHeading, Alert } from '../ui/Bits';
import { useToast } from '../../context/ToastContext';

const CATEGORY_TILES = [
  { label: '2 Piece',           to: '/collection/2-piece',           note: 'Shirt & dupatta' },
  { label: '3 Piece',           to: '/collection/3-piece',           note: 'Shirt, dupatta & trouser' },
  { label: 'Embroidered',       to: '/collection/embroidered',       note: 'Thread work on lawn' },
  { label: 'Luxury Collection', to: '/collection/luxury-collection', note: 'Limited runs' },
];

export function ShopByCategory() {
  return (
    <section className="shell py-24">
      <Reveal><SectionHeading eyebrow="Find your piece" title="Shop by Category" /></Reveal>
      <div className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
        {CATEGORY_TILES.map((c, i) => (
          <Reveal key={c.to} delay={i * 90}>
            <Link to={c.to} className="group block overflow-hidden">
              <div className="relative overflow-hidden bg-beige">
                <div className="card-hover">
                  <PictureSlot label={`${c.label} — category image`} ratio="4 / 5" />
                </div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-maroon-dark/80 to-transparent p-5">
                  <h3 className="font-serif text-xl text-ivory">{c.label}</h3>
                  <p className="mt-0.5 text-[10px] uppercase tracking-wide2 text-ivory/65">{c.note}</p>
                </div>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function LuxuryBanner() {
  return (
    <section className="relative overflow-hidden bg-maroon">
      <div className="absolute inset-0">
        <PictureSlot label="Luxury collection editorial photograph" ratio="auto"
                     className="!h-full !bg-maroon-dark !text-ivory/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-maroon-dark/90 via-maroon/70 to-maroon/30" />
      </div>
      <div className="shell relative z-10 flex min-h-[60vh] items-center py-24">
        <Reveal className="max-w-lg">
          <p className="eyebrow text-gold">Limited run</p>
          <h2 className="display mt-4 text-4xl text-ivory sm:text-5xl">
            The Luxury Collection
          </h2>
          <span className="mt-6 block h-px w-14 bg-gold" aria-hidden="true" />
          <p className="mt-6 text-base leading-relaxed text-ivory/70">
            Heavier embroidery, pure chiffon dupattas and hand-finished edges.
            Produced in small numbers, so each piece stays uncommon.
          </p>
          <Link to="/collection/luxury-collection" className="btn-gold mt-9">
            View the edit <Icon name="arrowRight" size={14} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

export function FeaturedStory() {
  return (
    <section className="shell py-24">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <div className="bg-beige">
            <PictureSlot label="Fabric detail photograph" ratio="4 / 3" />
          </div>
        </Reveal>
        <Reveal delay={120}>
          <p className="eyebrow">Our fabric</p>
          <h2 className="display mt-4 text-3xl text-maroon sm:text-4xl">
            Lawn that behaves the way it should
          </h2>
          <span className="mt-5 block h-px w-12 bg-gold" aria-hidden="true" />
          <p className="mt-6 text-sm leading-relaxed text-charcoal/65">
            Every piece is cut with enough cloth for a proper stitch, pre-shrunk so it holds
            its shape after washing, and printed with colour-fast dyes that survive a
            Pakistani summer. We would rather release fewer designs and get them right.
          </p>
          <ul className="mt-7 space-y-3">
            {[
              'Generous cut — no fighting with your tailor for length',
              'Pre-shrunk and colour-fast',
              'Each design limited to one production run',
            ].map((line) => (
              <li key={line} className="flex items-start gap-3 text-sm text-charcoal/70">
                <span className="mt-0.5 text-gold"><Icon name="check" size={15} /></span>{line}
              </li>
            ))}
          </ul>
          <Link to="/fabric-guide" className="mt-8 inline-flex items-center gap-2 border-b border-gold pb-1 text-[11px] uppercase tracking-wide2 text-maroon hover:text-gold-dark">
            Read the fabric guide <Icon name="arrowRight" size={13} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/**
 * Real customer words only. Until approved reviews exist this renders labelled
 * placeholders rather than invented quotes — fabricated testimonials mislead
 * shoppers and are unlawful advertising in most markets.
 */
export function Testimonials({ reviews = [] }) {
  const hasReal = reviews.length > 0;

  return (
    <section className="bg-beige/50 py-24">
      <div className="shell">
        <Reveal>
          <SectionHeading eyebrow="In their words" title="What Our Customers Say" />
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {hasReal
            ? reviews.slice(0, 3).map((r, i) => (
                <Reveal key={r.id} delay={i * 110}>
                  <figure className="flex h-full flex-col border border-charcoal/10 bg-ivory p-8">
                    <span className="flex gap-0.5 text-gold" aria-label={`${r.rating} out of 5`}>
                      {Array.from({ length: r.rating }).map((_, n) => (
                        <Icon key={n} name="star" size={14} filled />
                      ))}
                    </span>
                    <blockquote className="mt-4 flex-1 font-serif text-lg leading-relaxed text-maroon">
                      {r.title || r.body}
                    </blockquote>
                    <figcaption className="mt-5 text-[11px] uppercase tracking-wide2 text-charcoal/45">
                      {r.author_name || 'ZARÉNA customer'}
                    </figcaption>
                  </figure>
                </Reveal>
              ))
            : [0, 1, 2].map((i) => (
                <Reveal key={i} delay={i * 110}>
                  <figure className="flex h-full flex-col border border-dashed border-gold/40 bg-ivory p-8">
                    <span className="flex gap-0.5 text-charcoal/15">
                      {Array.from({ length: 5 }).map((_, n) => <Icon key={n} name="star" size={14} filled />)}
                    </span>
                    <blockquote className="mt-4 flex-1 font-serif text-lg leading-relaxed text-maroon/35">
                      [Real customer review appears here once an order has been delivered and the review approved]
                    </blockquote>
                    <figcaption className="mt-5 text-[11px] uppercase tracking-wide2 text-charcoal/30">
                      [Customer name]
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
        </div>

        {!hasReal && (
          <Reveal>
            <p className="mx-auto mt-8 max-w-xl text-center text-xs leading-relaxed text-charcoal/45">
              These placeholders fill in automatically from approved customer reviews.
              No testimonial is written for you — inventing one would be dishonest, and in
              Pakistan, the UK and the EU it is also unlawful advertising.
            </p>
          </Reveal>
        )}
      </div>
    </section>
  );
}

export function InstagramGallery() {
  return (
    <section className="py-24">
      <div className="shell">
        <Reveal>
          <SectionHeading eyebrow="@zarena.pk" title="Woven Into Everyday Life"
            copy="Tag us and your photograph may appear here." />
        </Reveal>
      </div>
      <div className="mt-12 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Reveal key={i} delay={i * 60}>
            <a href="https://instagram.com" target="_blank" rel="noreferrer"
               className="group relative block overflow-hidden bg-beige"
               aria-label={`Instagram post ${i + 1}`}>
              <div className="card-hover">
                <PictureSlot label="Instagram post" ratio="1 / 1" />
              </div>
              <span className="absolute inset-0 flex items-center justify-center bg-maroon/0 text-ivory opacity-0 transition-all duration-500 group-hover:bg-maroon/40 group-hover:opacity-100">
                <Icon name="instagram" size={22} />
              </span>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const { push } = useToast();

  const onSubmit = (e) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    // Wire this to your email platform (Mailchimp, Klaviyo, Brevo) or a
    // `subscribers` table in Supabase. Nothing is sent anywhere yet.
    setDone(true);
    push('Thank you — we will be in touch when the next collection lands.');
    setEmail('');
  };

  return (
    <section className="bg-maroon py-20">
      <div className="shell">
        <Reveal className="mx-auto max-w-xl text-center">
          <p className="eyebrow text-gold">Stay close</p>
          <h2 className="display mt-4 text-3xl text-ivory sm:text-4xl">
            First to know, first to choose
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-ivory/65">
            Collections sell through quickly. Join the list for early access and
            nothing else — we do not send daily mail.
          </p>

          <form onSubmit={onSubmit} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">Email address</label>
            <input id="newsletter-email" type="email" required value={email}
                   onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com"
                   className="flex-1 border border-ivory/25 bg-transparent px-4 py-3.5 text-sm text-ivory placeholder:text-ivory/40 focus:border-gold focus:outline-none" />
            <button type="submit" className="btn-gold">Subscribe</button>
          </form>

          {done && (
            <div className="mt-4">
              <Alert tone="info" className="!border-gold/40 !bg-ivory/10 !text-ivory/80">
                Saved locally only — connect your email platform in <code>Sections.jsx</code> to collect real subscribers.
              </Alert>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
