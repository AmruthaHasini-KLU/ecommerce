import { useCallback } from 'react';
import { PackageSearch } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';
import { useToast } from '../../hooks/useToast';
import { ProductCard } from './ProductCard';
import { SkeletonCard } from '../common/SkeletonCard';
import { EmptyState } from '../common/EmptyState';

export function ProductGrid({
  products = [],
  loading = false,
  skeletonCount = 8,
  columns = 4,
  emptyTitle = 'No products found',
  emptyDescription = 'Try adjusting your search query or clearing active filters.',
  emptyAction = null,
}) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  // useCallback keeps references stable so React.memo ProductCard skips redundant re-renders
  const handleAddToCart = useCallback(
    (product) => {
      const success = addToCart(product, 1);
      if (success) {
        showToast(`Added "${product.name}" to cart.`, 'success');
      } else {
        showToast('Sorry, this item is currently out of stock.', 'error');
      }
    },
    [addToCart, showToast]
  );

  const handleToggleWishlist = useCallback(
    (product) => {
      const added = toggleWishlist(product.id);
      showToast(
        added
          ? `Saved "${product.name}" to wishlist.`
          : `Removed "${product.name}" from wishlist.`,
        added ? 'success' : 'info'
      );
    },
    [toggleWishlist, showToast]
  );

  const gridClass = columns === 3 ? 'product-grid product-grid-3' : 'product-grid';

  if (loading) {
    return (
      <div className={gridClass}>
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <SkeletonCard key={`skel-${idx}`} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className={gridClass}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isWishlisted={isInWishlist(product.id)}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
        />
      ))}
    </div>
  );
}
