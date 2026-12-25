import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { useProducts } from '../hooks/useProducts';
import { useToast } from '../hooks/useToast';
import { formatCurrency, handleImageError } from '../utils/formatters';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';

export default function CartPage() {
  const navigate = useNavigate();
  const {
    items,
    itemCount,
    subtotal,
    mrpTotal,
    productSavings,
    couponDiscount,
    shipping,
    total,
    appliedCoupon,
    availableCoupons,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { user, isAuthenticated } = useAuth();
  const { placeOrder } = useProducts();
  const { showToast } = useToast();

  const [couponCode, setCouponCode] = useState('');
  const [couponFeedback, setCouponFeedback] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI (GPay / PhonePe)');
  const [shippingAddress, setShippingAddress] = useState(
    user?.address || '42 Indiranagar 100ft Rd, Bengaluru, Karnataka 560038'
  );
  const [addressError, setAddressError] = useState('');
  const [orderConfirmed, setOrderConfirmed] = useState(null);

  const totalSavings = productSavings + couponDiscount;

  const handleApplyCoupon = (event) => {
    event.preventDefault();
    const res = applyCoupon(couponCode);
    setCouponFeedback(res);
    if (res.success) {
      setCouponCode('');
      showToast(res.message, 'success');
    } else {
      showToast(res.message, 'error');
    }
  };

  const handleCheckoutSubmit = (event) => {
    event.preventDefault();
    if (!shippingAddress.trim() || shippingAddress.trim().length < 10) {
      setAddressError('Please enter your complete delivery address.');
      return;
    }
    setAddressError('');
    const newOrder = placeOrder({
      user,
      items,
      subtotal,
      discount: couponDiscount,
      total,
      shippingAddress: { address: shippingAddress.trim(), paymentMethod },
    });
    clearCart();
    setCheckoutOpen(false);
    setOrderConfirmed(newOrder);
    showToast(`Order ${newOrder.id} placed successfully!`, 'success');
  };

  if (orderConfirmed) {
    return (
      <section className="page-section">
        <div className="container" style={{ maxWidth: 620 }}>
          <div className="card" style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ width: 68, height: 68, borderRadius: '50%', background: 'var(--success-soft)', color: 'var(--success)', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
              <CheckCircle2 size={36} />
            </div>
            <h1 style={{ fontSize: '1.65rem', marginBottom: 8 }}>Order Placed Successfully!</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 18 }}>
              Thank you for shopping with Kartora. Order <strong className="mono">{orderConfirmed.id}</strong> for{' '}
              <strong>{formatCurrency(orderConfirmed.total)}</strong> via <strong>{orderConfirmed.paymentMethod}</strong> is confirmed.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              {isAuthenticated && (
                <Link to="/profile" className="btn btn-primary btn-md">Track Order</Link>
              )}
              <Link to="/products" className="btn btn-amber btn-md">Continue Shopping</Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="page-section">
        <div className="container">
          <EmptyState
            icon={ShoppingCart}
            title="Your Kartora basket is empty"
            description="Shop today's deals, electronics, fashion, and home essentials with free delivery above ₹499."
            action={
              <Link to="/products" className="btn btn-amber btn-lg">
                Start Shopping <ArrowRight size={17} />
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
        <div className="cart-layout">
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, borderBottom: '1px solid var(--border-color)' }}>
              <h1 style={{ fontSize: '1.25rem' }}>Shopping Cart ({itemCount} {itemCount === 1 ? 'item' : 'items'})</h1>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  clearCart();
                  showToast('Cart cleared.', 'info');
                }}
                style={{ color: 'var(--danger)' }}
              >
                <Trash2 size={14} /> Clear All
              </button>
            </div>

            {items.map((item) => (
              <div key={item.id} className="cart-item-row">
                <Link to={`/products/${item.id}`}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className="cart-item-img"
                    onError={(e) => handleImageError(e, item.name, item.category)}
                  />
                </Link>

                <div style={{ minWidth: 0 }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                    {item.brand}
                  </span>
                  <Link
                    to={`/products/${item.id}`}
                    style={{ display: 'block', fontWeight: 700, fontSize: '0.94rem', marginBottom: 4 }}
                  >
                    {item.name}
                  </Link>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: '1rem' }}>{formatCurrency(item.price)}</strong>
                    {item.originalPrice > item.price && (
                      <span style={{ color: 'var(--text-muted)', textDecoration: 'line-through', fontSize: '0.8rem' }}>
                        {formatCurrency(item.originalPrice)}
                      </span>
                    )}
                    <span className="badge-assured">
                      <ShieldCheck size={10} /> Assured
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="qty-selector">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      <Minus size={14} />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.stock}
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <strong style={{ minWidth: 88, textAlign: 'right', fontSize: '1rem' }}>
                    {formatCurrency(item.price * item.quantity)}
                  </strong>

                  <button
                    type="button"
                    className="icon-action-btn"
                    onClick={() => {
                      removeFromCart(item.id);
                      showToast(`Removed "${item.name}".`, 'info');
                    }}
                    aria-label={`Remove ${item.name}`}
                    style={{ color: 'var(--danger)' }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Flipkart-style Price Details Sidebar */}
          <aside className="card" style={{ position: 'sticky', top: 116 }}>
            <h2 style={{ fontSize: '0.92rem', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)', paddingBottom: 12, borderBottom: '1px solid var(--border-color)', marginBottom: 14 }}>
              Price Details
            </h2>

            <form onSubmit={handleApplyCoupon} style={{ marginBottom: 16 }}>
              <label className="form-label" htmlFor="coupon-input">Apply Coupon</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  id="coupon-input"
                  className="form-input"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="FESTIVE10 / WELCOME500"
                  style={{ fontSize: '0.84rem' }}
                />
                <Button type="submit" variant="dark" size="sm">Apply</Button>
              </div>
              {couponFeedback && (
                <span style={{ display: 'block', fontSize: '0.75rem', marginTop: 5, color: couponFeedback.success ? 'var(--success)' : 'var(--danger)' }}>
                  {couponFeedback.message}
                </span>
              )}
              {appliedCoupon && (
                <div style={{ marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 5, background: 'var(--success-soft)', color: '#166534', padding: '3px 9px', borderRadius: 3, fontSize: '0.74rem', fontWeight: 700 }}>
                  <Tag size={12} /> {appliedCoupon.code} applied
                  <button
                    type="button"
                    onClick={removeCoupon}
                    aria-label="Remove coupon"
                    style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'inherit', display: 'grid' }}
                  >
                    <X size={12} />
                  </button>
                </div>
              )}
              <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {availableCoupons.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setCouponCode(c.code)}
                    style={{ fontSize: '0.68rem', padding: '2px 7px', borderRadius: 3, border: '1px dashed var(--border-strong)', background: '#f8fafc', cursor: 'pointer', fontWeight: 700 }}
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            </form>

            <div className="summary-line">
              <span>Price ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
              <span>{formatCurrency(mrpTotal)}</span>
            </div>
            {productSavings > 0 && (
              <div className="summary-line" style={{ color: 'var(--success)' }}>
                <span>Discount</span>
                <strong>−{formatCurrency(productSavings)}</strong>
              </div>
            )}
            {couponDiscount > 0 && (
              <div className="summary-line" style={{ color: 'var(--success)' }}>
                <span>Coupon Discount</span>
                <strong>−{formatCurrency(couponDiscount)}</strong>
              </div>
            )}
            <div className="summary-line">
              <span>Delivery Charges</span>
              <strong style={{ color: shipping === 0 ? 'var(--success)' : 'inherit' }}>
                {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
              </strong>
            </div>

            <div className="summary-line total">
              <span>Total Amount</span>
              <span>{formatCurrency(total)}</span>
            </div>

            {totalSavings > 0 && (
              <div className="savings-banner">
                You will save {formatCurrency(totalSavings)} on this order!
              </div>
            )}

            <Button
              variant="secondary"
              size="lg"
              fullWidth
              onClick={() => setCheckoutOpen(true)}
            >
              PLACE ORDER <ArrowRight size={17} />
            </Button>

            {!isAuthenticated && (
              <button
                type="button"
                className="btn btn-outline btn-sm btn-full"
                style={{ marginTop: 8 }}
                onClick={() => navigate('/login', { state: { from: '/cart' } })}
              >
                Sign in to save order history
              </button>
            )}
          </aside>
        </div>

        <Modal
          isOpen={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          title="Complete Your Order"
        >
          <form onSubmit={handleCheckoutSubmit}>
            <div className="notice-box notice-info" style={{ marginBottom: 14 }}>
              Demo checkout — no real money will be charged.
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="checkout-address">Delivery Address</label>
              <textarea
                id="checkout-address"
                rows={3}
                className={`form-textarea ${addressError ? 'error' : ''}`}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
              />
              {addressError && <span className="form-error">{addressError}</span>}
            </div>

            <div className="form-field">
              <span className="form-label">Payment Method</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {['UPI (GPay / PhonePe)', 'Credit / Debit Card (HDFC / ICICI / SBI)', 'Cash on Delivery (COD)'].map((method) => (
                  <label
                    key={method}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '9px 12px',
                      borderRadius: 4,
                      border: paymentMethod === method ? '1.5px solid var(--brand-blue)' : '1px solid var(--border-color)',
                      background: paymentMethod === method ? 'var(--brand-blue-soft)' : '#fff',
                      cursor: 'pointer',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                    }}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === method}
                      onChange={() => setPaymentMethod(method)}
                    />
                    {method}
                  </label>
                ))}
              </div>
            </div>

            <div className="summary-line total" style={{ marginBottom: 16 }}>
              <span>Payable Amount</span>
              <span>{formatCurrency(total)}</span>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button variant="outline" onClick={() => setCheckoutOpen(false)}>Cancel</Button>
              <Button type="submit" variant="secondary">Confirm &amp; Place Order</Button>
            </div>
          </form>
        </Modal>
      </div>
    </section>
  );
}
