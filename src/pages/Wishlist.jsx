import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import ProductGrid from '../components/product/ProductGrid';
import { Breadcrumb, EmptyState, PageLoader } from '../components/ui/Bits';

export default function Wishlist() {
  const { rows } = useWishlist();
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate('/login', { replace: true, state: { from: '/wishlist' } });
  }, [loading, user, navigate]);

  if (loading || !user) return <PageLoader />;

  const products = rows.map((r) => r.products).filter(Boolean);

  return (
    <div className="shell py-10">
      <Breadcrumb trail={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]} />
      <h1 className="display mt-4 text-4xl text-maroon">Your wishlist</h1>

      <div className="mt-12">
        {products.length === 0 ? (
          <EmptyState icon="heart" title="Nothing saved yet"
            copy="Tap the heart on any piece and it will wait for you here."
            action="Browse the collection" to="/collection/unstitched" />
        ) : (
          <ProductGrid products={products} />
        )}
      </div>
    </div>
  );
}
