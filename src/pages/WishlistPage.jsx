import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useWishlist } from '../hooks/useWishlist';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { formatCurrency, handleImageError } from '../utils/formatters';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { StarRating } from '../components/common/StarRating';

export default function WishlistPage() {
  const { wishlistIds, removeFromWishlist, clearWishlist } = useWishlist();
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const savedProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  );

  const handleMoveToCart = (product) => {
    const added = addToCart(product, 1);
    if (added) {
      removeFromWishlist(product.id);
      showToast(`Moved "${product.name}" to your cart.`, 'success');
    } else {
      showToast('This product is currently out of stock.', 'error');
    }
  };

  if (savedProducts.length === 0) {
    return (
      <section className="page-section">
        <div className="container">
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Tap the heart icon on any product to save it here and move it to your cart whenever you're ready."
            action={
              <Link to="/products" className="btn btn-primary btn-lg">
                Discover Products <ArrowRight size={18} />
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="container">
        <div className="section-header" style={{ marginBottom: 22 }}>
          <div>
            <span className="section-eyebrow">Saved Favorites</span>
            <h1 className="section-title">My Wishlist ({savedProducts.length})</h1>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              clearWishlist();
              showToast('Wishlist cleared.', 'info');
            }}
            style={{ color: 'var(--danger)' }}
          >
            <Trash2 size={15} /> Clear All
          </Button>
        </div>

        <div className="product-grid">
          {savedProducts.map((product) => (
            <article key={product.id} className="product-card">
              <div className="product-card-media">
                <Link to={`/products/${product.id}`}>
                  <img
                    src={product.image}
                    alt={product.name}
                    onError={(e) => handleImageError(e, product.name, product.category)}
                  />
                </Link>
                <button
                  type="button"
                  className="wishlist-float-btn active"
                  onClick={() => {
                    removeFromWishlist(product.id);
                    showToast(`Removed "${product.name}" from wishlist.`, 'info');
                  }}
                  aria-label="Remove from wishlist"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="product-card-body">
                <span className="product-brand">{product.brand}</span>
                <Link to={`/products/${product.id}`} className="product-title">
                  {product.name}
                </Link>
                <StarRating rating={product.rating} reviewCount={product.reviewCount} size={13} />
                <div className="product-price-row">
                  <span className="product-price">{formatCurrency(product.price)}</span>
                </div>
                <div className="product-card-footer">
                  <Button
                    variant="primary"
                    size="sm"
                    fullWidth
                    disabled={product.stock <= 0}
                    onClick={() => handleMoveToCart(product)}
                  >
                    <ShoppingCart size={15} />
                    {product.stock <= 0 ? 'Out of Stock' : 'Move to Cart'}
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
