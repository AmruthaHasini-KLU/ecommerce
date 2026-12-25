import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { validateEmail } from '../../utils/validators';
import { Button } from '../common/Button';

export function Footer() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const handleSubscribe = (event) => {
    event.preventDefault();
    const validationError = validateEmail(email);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setEmail('');
    showToast('Subscribed! Exclusive deals will land in your inbox.', 'success');
  };

  return (
    <>
      <button
        type="button"
        className="footer-back-top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        Back to top
      </button>

      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <Link to="/" className="brand-logo" style={{ marginBottom: 12, paddingLeft: 0 }}>
                <span className="brand-mark">S</span>
                <span className="brand-wordmark">
                  <strong>SwipeTrack</strong>
                  <span>India&apos;s Assured Store</span>
                </span>
              </Link>
              <p style={{ fontSize: '0.84rem', lineHeight: 1.65, maxWidth: 320, color: '#cbd5e1' }}>
                Shop genuine laptops, studio audio, sneakers, watches, and smart home appliances
                with free delivery over ₹499, No Cost EMI, and 7-day easy replacement across India.
              </p>
              <div className="footer-payments">
                <span className="pay-pill">UPI</span>
                <span className="pay-pill">RuPay</span>
                <span className="pay-pill">VISA</span>
                <span className="pay-pill">Mastercard</span>
                <span className="pay-pill">Pay on Delivery</span>
              </div>
            </div>

            <div>
              <h4>Shop Departments</h4>
              <ul className="footer-links">
                <li><Link to="/products?category=Electronics">Electronics</Link></li>
                <li><Link to="/products?category=Audio">Audio Gear</Link></li>
                <li><Link to="/products?category=Fashion">Fashion &amp; Sneakers</Link></li>
                <li><Link to="/products?category=Home">Home &amp; Kitchen</Link></li>
                <li><Link to="/products?category=Sports">Sports &amp; Fitness</Link></li>
                <li><Link to="/products?category=Accessories">Watches &amp; Bags</Link></li>
              </ul>
            </div>

            <div>
              <h4>Your Account</h4>
              <ul className="footer-links">
                <li><Link to="/products?deal=true">Today&apos;s Flash Deals</Link></li>
                <li><Link to="/cart">Shopping Cart</Link></li>
                <li><Link to="/wishlist">My Wishlist</Link></li>
                <li><Link to="/profile">Orders &amp; Profile</Link></li>
                <li><Link to="/login">Sign In / Register</Link></li>
              </ul>
            </div>

            <div>
              <h4>Get Deal Alerts</h4>
              <p style={{ fontSize: '0.82rem', color: '#cbd5e1', marginBottom: 10 }}>
                Early access to Festive Sales, price drops &amp; bank offers.
              </p>
              <form onSubmit={handleSubscribe} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter your email"
                    aria-label="Email for deal alerts"
                    style={{
                      flex: 1,
                      minWidth: 0,
                      padding: '9px 12px',
                      borderRadius: 4,
                      border: error ? '1px solid #EF4444' : '1px solid rgba(255,255,255,0.22)',
                      background: 'rgba(255,255,255,0.1)',
                      color: '#FFFFFF',
                      outline: 'none',
                      fontSize: '0.85rem',
                    }}
                  />
                  <Button type="submit" variant="amber" size="md">
                    <Mail size={16} />
                  </Button>
                </div>
                {error && <span style={{ color: '#FCA5A5', fontSize: '0.75rem' }}>{error}</span>}
              </form>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 SwipeTrack Retail India Pvt. Ltd. All rights reserved.</span>
            <span>Bengaluru · Mumbai · New Delhi · Hyderabad · Chennai</span>
          </div>
        </div>
      </footer>
    </>
  );
}
