import ProductCard from './ProductCard';
import Reveal from '../ui/Reveal';

export default function ProductGrid({ products, onQuickView, columns = 4, animate = true }) {
  const cols = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  }[columns] ?? 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  return (
    <div className={`grid ${cols} gap-x-5 gap-y-12 sm:gap-x-7`}>
      {products.map((p, i) =>
        animate ? (
          <Reveal key={p.id} delay={Math.min(i, 7) * 70}>
            <ProductCard product={p} onQuickView={onQuickView} />
          </Reveal>
        ) : (
          <ProductCard key={p.id} product={p} onQuickView={onQuickView} />
        )
      )}
    </div>
  );
}
