import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Heart,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tag,
  Truck,
  Zap,
} from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../hooks/useWishlist';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import {
  calculateDiscountPercent,
  calculateMonthlyEmi,
  formatCurrency,
  formatDate,
  handleImageError,
} from '../utils/formatters';
import { StarRating } from '../components/common/StarRating';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ProductGrid } from '../components/product/ProductGrid';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, getProductById, addReview } = useProducts();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { user } = useAuth();
  const { showToast } = useToast();

  const product = getProductById(id);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  // Interactive Indian pincode delivery checker
  const [pincode, setPincode] = useState('560038');
  const [deliveryStatus, setDeliveryStatus] = useState({
    ok: true,
    text: 'FREE Delivery by Tomorrow, 11 AM · Cash on Delivery available',
  });

  // Review form state
  const [reviewAuthor, setReviewAuthor] = useState(user?.name || '');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    setSelectedImage(0);
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  useEffect(() => {
    if (user?.name && !reviewAuthor) {
      setReviewAuthor(user.name);
    }
  }, [user, reviewAuthor]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <section className="page-section">
        <div className="container">
          <EmptyState
            icon={AlertTriangle}
            title="Product Unavailable"
            description="This product does not exist or may have been removed from the catalog."
            action={
              <Link to="/products" className="btn btn-primary btn-md">
                Back to Products
              </Link>
            }
          />
        </div>
      </section>
    );
  }

  const gallery = product.images?.length ? product.images : [product.image];
  const discount = calculateDiscountPercent(product.price, product.originalPrice);
  const emi = calculateMonthlyEmi(product.price);
  const wishlisted = isInWishlist(product.id);
  const outOfStock = product.stock <= 0;

  const handleCheckPincode = () => {
    if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
      setDeliveryStatus({ ok: false, text: 'Please enter a valid 6-digit Indian pincode.' });
      return;
    }
    const metro = ['56', '40', '11', '50', '60', '41', '70'].includes(pincode.slice(0, 2));
    setDeliveryStatus({
      ok: true,
      text: metro
        ? `FREE Express Delivery to ${pincode} by Tomorrow · COD available`
        : `FREE Standard Delivery to ${pincode} in 2–4 days · COD available`,
    });
  };

  const handleAddToCart = () => {
    if (addToCart(product, quantity)) {
      showToast(`Added ${quantity} × "${product.name}" to your cart.`, 'success');
    } else {
      showToast('This item is currently out of stock.', 'error');
    }
  };

  const handleBuyNow = () => {
    if (addToCart(product, quantity)) {
      navigate('/cart');
    } else {
      showToast('This item is currently out of stock.', 'error');
    }
  };

  const handleToggleWishlist = () => {
    const added = toggleWishlist(product.id);
    showToast(added ? 'Saved to wishlist!' : 'Removed from wishlist.', added ? 'success' : 'info');
  };

  const handleSubmitReview = (event) => {
    event.preventDefault();
    if (!reviewAuthor.trim()) {
      setReviewError('Please enter your name.');
      return;
    }
    if (reviewComment.trim().length < 8) {
      setReviewError('Review comment must be at least 8 characters.');
      return;
    }
    setReviewError('');
    addReview(product.id, {
      author: reviewAuthor.trim(),
      rating: reviewRating,
      comment: reviewComment.trim(),
    });
    setReviewComment('');
    showToast('Thank you! Your review is now live.', 'success');
  };

  return (
    <section className="page-section">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>›</span>
          <Link to="/products">Products</Link>
          <span>›</span>
          <Link to={`/products?category=${encodeURIComponent(product.category)}`}>
            {product.category}
          </Link>
          <span>›</span>
          <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{product.name}</span>
        </nav>

        <div className="details-layout">
          {/* Left Sticky Gallery + Action CTAs (Flipkart signature layout) */}
          <div className="details-gallery-col">
            <img
              src={gallery[selectedImage] || product.image}
              alt={product.name}
              className="details-main-img"
              onError={(e) => handleImageError(e, product.name, product.category)}
            />
            {gallery.length > 1 && (
              <div className="details-thumbs">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`${product.id}-thumb-${idx}`}
                    type="button"
                    className={`details-thumb ${idx === selectedImage ? 'active' : ''}`}
                    onClick={() => setSelectedImage(idx)}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      onError={(e) => handleImageError(e, product.name, product.category)}
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="details-cta-grid">
              <Button
                variant="cart"
                size="lg"
                disabled={outOfStock}
                onClick={handleAddToCart}
              >
                <ShoppingCart size={18} />
                {outOfStock ? 'OUT OF STOCK' : 'ADD TO CART'}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                disabled={outOfStock}
                onClick={handleBuyNow}
              >
                <Zap size={18} fill="#FFFFFF" />
                BUY NOW
              </Button>
            </div>
          </div>

          {/* Right Product Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--brand-blue)' }}>
                  {product.brand}
                </span>
                {product.assured !== false && (
                  <span className="badge-assured">
                    <ShieldCheck size={11} /> Kartora Assured
                  </span>
                )}
              </div>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleToggleWishlist}
              >
                <Heart
                  size={15}
                  fill={wishlisted ? 'var(--danger)' : 'none'}
                  color={wishlisted ? 'var(--danger)' : 'currentColor'}
                />
                {wishlisted ? 'Saved' : 'Wishlist'}
              </button>
            </div>

            <h1 style={{ fontSize: 'clamp(1.35rem, 2.2vw, 1.75rem)', fontWeight: 700, marginBottom: 10 }}>
              {product.name}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
              <span className="rating-pill" style={{ fontSize: '0.82rem', padding: '3px 8px' }}>
                {Number(product.rating).toFixed(1)} <Star size={12} fill="#FFFFFF" color="#FFFFFF" />
              </span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                {Number(product.reviewCount || 0).toLocaleString('en-IN')} Ratings &amp;{' '}
                {product.reviews?.length || 0} Reviews
              </span>
              {product.flashDeal && <span className="badge badge-deal">Limited time deal</span>}
            </div>

            {/* INR Price Block */}
            <div style={{ padding: '14px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--success)', display: 'block', marginBottom: 2 }}>
                Special price
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '2rem', fontWeight: 800 }}>
                  {formatCurrency(product.price)}
                </span>
                {discount > 0 && (
                  <>
                    <span style={{ color: 'var(--text-muted)', textDecoration: 'line-through', fontSize: '1.05rem' }}>
                      {formatCurrency(product.originalPrice)}
                    </span>
                    <span style={{ color: 'var(--success)', fontWeight: 800, fontSize: '1rem' }}>
                      {discount}% off
                    </span>
                  </>
                )}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                Inclusive of all taxes
                {emi > 0 && ` · No Cost EMI starts at ${formatCurrency(emi)}/month`}
              </div>
            </div>

            {/* Bank & Coupon Offers */}
            <div className="offers-box">
              <h4 style={{ fontSize: '0.88rem', fontWeight: 800 }}>Available offers</h4>
              <div className="offer-line">
                <Tag size={15} color="#16A34A" style={{ flexShrink: 0, marginTop: 2 }} />
                <span><strong>Bank Offer:</strong> 10% instant discount up to ₹1,500 on HDFC &amp; ICICI Credit Cards.</span>
              </div>
              <div className="offer-line">
                <Tag size={15} color="#16A34A" style={{ flexShrink: 0, marginTop: 2 }} />
                <span><strong>Coupon Offer:</strong> Apply code <strong>FESTIVE10</strong> for 10% off or <strong>KARTORA20</strong> above ₹5,000.</span>
              </div>
              <div className="offer-line">
                <Tag size={15} color="#16A34A" style={{ flexShrink: 0, marginTop: 2 }} />
                <span><strong>Welcome Deal:</strong> Flat ₹500 off with code <strong>WELCOME500</strong> (min order ₹2,500).</span>
              </div>
            </div>

            {/* Quantity & Pincode Delivery Check */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'flex-start', marginBottom: 18 }}>
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                  Quantity
                </span>
                <div className="qty-selector" aria-label="Quantity">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || outOfStock}
                    aria-label="Decrease quantity"
                  >
                    <Minus size={14} />
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                    disabled={quantity >= product.stock || outOfStock}
                    aria-label="Increase quantity"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', marginLeft: 10, color: outOfStock ? 'var(--danger)' : 'var(--success)', fontWeight: 600 }}>
                  <CheckCircle2 size={14} />
                  {outOfStock ? 'Out of stock' : `${product.stock} left`}
                </span>
              </div>

              <div style={{ flex: 1, minWidth: 240 }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <MapPin size={14} /> Delivery Pincode
                </span>
                <div className="pincode-checker">
                  <input
                    type="text"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter pincode"
                    aria-label="Indian delivery pincode"
                  />
                  <button type="button" onClick={handleCheckPincode}>
                    Check
                  </button>
                </div>
                <div style={{ fontSize: '0.78rem', marginTop: 6, fontWeight: 600, color: deliveryStatus.ok ? 'var(--success)' : 'var(--danger)' }}>
                  {deliveryStatus.text}
                </div>
              </div>
            </div>

            {/* Trust Badges */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, padding: '12px 0', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Truck size={16} color="var(--brand-blue)" /> Free Delivery
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <RotateCcw size={16} color="var(--brand-blue)" /> 7-Day Replacement
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={16} color="var(--brand-blue)" /> Genuine Brand Warranty
              </span>
            </div>

            <h3 style={{ fontSize: '1rem', marginBottom: 6 }}>Product Description</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.65, marginBottom: 18 }}>
              {product.description}
            </p>

            {product.specs && Object.keys(product.specs).length > 0 && (
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: 4 }}>Specifications</h3>
                <table className="specs-table">
                  <tbody>
                    {Object.entries(product.specs).map(([key, val]) => (
                      <tr key={key}>
                        <td>{key}</td>
                        <td>{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Customer Reviews */}
        <div className="card" style={{ marginTop: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28 }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', marginBottom: 12 }}>
                Ratings &amp; Reviews ({product.reviews?.length || 0})
              </h2>
              {!product.reviews || product.reviews.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  No written reviews yet. Share your thoughts with fellow shoppers!
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {product.reviews.map((rev) => (
                    <div key={rev.id} style={{ padding: 14, borderRadius: 6, background: '#f8fafc', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="rating-pill">{rev.rating} <Star size={10} fill="#fff" color="#fff" /></span>
                          <strong style={{ fontSize: '0.86rem' }}>{rev.author}</strong>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {formatDate(rev.date)}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleSubmitReview} noValidate>
              <h3 style={{ fontSize: '1.08rem', marginBottom: 12 }}>Write a Customer Review</h3>
              <div className="form-field">
                <label className="form-label" htmlFor="rev-author">Your Name</label>
                <input
                  id="rev-author"
                  className="form-input"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="e.g. Rohan Deshmukh"
                />
              </div>

              <div className="form-field">
                <span className="form-label">Overall Rating</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setReviewRating(num)}
                      aria-label={`Rate ${num} stars`}
                      style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 2 }}
                    >
                      <Star
                        size={22}
                        fill={num <= reviewRating ? '#F59E0B' : 'none'}
                        color={num <= reviewRating ? '#F59E0B' : '#CBD5E1'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="rev-comment">Your Review</label>
                <textarea
                  id="rev-comment"
                  rows={3}
                  className="form-textarea"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share quality, fit, delivery or value feedback…"
                />
              </div>
              {reviewError && <span className="form-error" style={{ marginBottom: 10 }}>{reviewError}</span>}
              <Button type="submit" variant="amber">Post Review</Button>
            </form>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="shelf-card" style={{ marginTop: 18 }}>
            <div className="shelf-header">
              <h2 className="shelf-title">Similar products in {product.category}</h2>
              <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="btn btn-primary btn-sm">
                VIEW ALL
              </Link>
            </div>
            <ProductGrid products={relatedProducts} />
          </div>
        )}
      </div>
    </section>
  );
}
