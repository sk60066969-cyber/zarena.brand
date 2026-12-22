import { useEffect, useState } from 'react';
import Hero from '../components/home/Hero';
import { ShopByCategory, LuxuryBanner, FeaturedStory, Testimonials, InstagramGallery, Newsletter }
  from '../components/home/Sections';
import ProductGrid from '../components/product/ProductGrid';
import QuickView from '../components/product/QuickView';
import Reveal from '../components/ui/Reveal';
import { SectionHeading, Spinner } from '../components/ui/Bits';
import { getProducts } from '../lib/api';

export default function Home() {
  const [data, setData] = useState({ fresh: [], best: [], featured: [] });
  const [loading, setLoading] = useState(true);
  const [quick, setQuick] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [fresh, best, featured] = await Promise.all([
          getProducts({ isNew: true, limit: 4, sort: 'newest' }),
          getProducts({ sort: 'rating', limit: 4 }),
          getProducts({ featured: true, limit: 8, sort: 'newest' }),
        ]);
        if (alive) setData({ fresh, best, featured });
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  return (
    <>
      <Hero />

      <section id="new-arrivals" className="shell scroll-mt-24 py-24">
        <Reveal>
          <SectionHeading eyebrow="Just landed" title="New Arrivals"
            copy="The newest pieces from this season's lawn, added as they come off the press."
            action="View all new arrivals" to="/collection/new-arrivals" />
        </Reveal>
        <div className="mt-14">
          {loading ? <Loading /> : <ProductGrid products={data.fresh} onQuickView={setQuick} />}
        </div>
      </section>

      <ShopByCategory />

      <section className="bg-beige/40 py-24">
        <div className="shell">
          <Reveal>
            <SectionHeading eyebrow="Hand-picked" title="Featured Lawn Collection"
              copy="The pieces we would reach for first this season."
              action="Shop the full collection" to="/collection/unstitched" />
          </Reveal>
          <div className="mt-14">
            {loading ? <Loading /> : <ProductGrid products={data.featured} onQuickView={setQuick} />}
          </div>
        </div>
      </section>

      <LuxuryBanner />
      <FeaturedStory />

      <section className="shell py-24">
        <Reveal>
          <SectionHeading eyebrow="Loved most" title="Best Sellers"
            copy="Ranked by the ratings real customers have left."
            action="Shop all" to="/collection/unstitched" />
        </Reveal>
        <div className="mt-14">
          {loading ? <Loading /> : <ProductGrid products={data.best} onQuickView={setQuick} />}
        </div>
      </section>

      <Testimonials reviews={[]} />
      <InstagramGallery />
      <Newsletter />

      <QuickView product={quick} onClose={() => setQuick(null)} />
    </>
  );
}

function Loading() {
  return (
    <div className="flex justify-center py-16">
      <Spinner />
    </div>
  );
}
