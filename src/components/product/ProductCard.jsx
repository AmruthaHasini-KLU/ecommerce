import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShieldCheck, ShoppingCart, Star } from 'lucide-react';
import {
  calculateDiscountPercent,
  calculateMonthlyEmi,
  formatCurrency,
  handleImageError,
} from '../../utils/formatters';
import { Button } from '../common/Button';

/**
 * Memoized Amazon/Flipkart-inspired ProductCard with green rating pill,
 * Kartora Assured badge, INR MRP savings, EMI hint, and Free Delivery tag.
 */
export const ProductCard = memo(function ProductCard({
  product,
  isWishlisted,
  onAddToCart,
  onToggleWishlist,
}) {
  const discount = calculateDiscountPercent(product.price, product.originalPrice);
  const emi = calculateMonthlyEmi(product.price);
  const outOfStock = product.stock <= 0;

  return (
    <article className="product-card">
      <div className="product-card-media">
        <Link to={`/products/${product.id}`} aria-label={product.name}>
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={(e) => handleImageError(e, product.name, product.category)}
          />
        </Link>

        <div className="product-badges">
          {product.flashDeal && (
            <span className="badge badge-deal">Limited time deal</span>
          )}
          {!product.flashDeal && product.badge && (
            <span className="badge badge-dark">{product.badge}</span>
          )}
        </div>

        <button
          type="button"
          className={`wishlist-float-btn ${isWishlisted ? 'active' : ''}`}
          onClick={() => onToggleWishlist(product)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="product-card-body">
        <div className="product-meta-top">
          <span className="product-brand">{product.brand}</span>
          {product.assured !== false && (
            <span className="badge-assured">
              <ShieldCheck size={10} /> Assured
            </span>
          )}
        </div>

        <Link to={`/products/${product.id}`} className="product-title">
          {product.name}
        </Link>

        <div className="rating-pill-row">
          <span className="rating-pill">
            {Number(product.rating).toFixed(1)} <Star size={10} fill="#FFFFFF" color="#FFFFFF" />
          </span>
          <span className="rating-count-text">
            ({Number(product.reviewCount || 0).toLocaleString('en-IN')})
          </span>
        </div>

        <div className="product-price-block">
          <div className="product-price-row">
            <span className="product-price">{formatCurrency(product.price)}</span>
            {discount > 0 && (
              <>
                <span className="product-mrp">{formatCurrency(product.originalPrice)}</span>
                <span className="product-off">{discount}% off</span>
              </>
            )}
          </div>
          {emi > 0 && (
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
              No Cost EMI from <strong>{formatCurrency(emi)}/mo</strong>
            </div>
          )}
        </div>

        <div className="product-delivery-note">
          {product.price >= 499 ? (
            <>
              <strong style={{ color: 'var(--success)' }}>FREE delivery</strong> by Tomorrow
            </>
          ) : (
            <>Delivery ₹49 · Free above ₹499</>
          )}
        </div>

        <div className="product-card-footer">
          <Button
            variant={outOfStock ? 'outline' : 'cart'}
            size="sm"
            fullWidth
            disabled={outOfStock}
            onClick={() => onAddToCart(product)}
          >
            <ShoppingCart size={14} />
            {outOfStock ? 'Out of Stock' : 'Add to Cart'}
          </Button>
        </div>
      </div>
    </article>
  );
});
