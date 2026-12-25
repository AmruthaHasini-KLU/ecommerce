import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Info, Lock, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { validateEmail, validateRequired } from '../utils/validators';
import { Button } from '../components/common/Button';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, demoAccounts } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');

  const redirectTarget = location.state?.from || '/';

  const handleFillDemo = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setErrors({});
    setAuthError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {
      email: validateEmail(email),
      password: validateRequired(password, 'Password'),
    };
    setErrors(nextErrors);
    setAuthError('');

    if (nextErrors.email || nextErrors.password) return;

    const result = login(email, password);
    if (!result.success) {
      setAuthError(result.error);
      return;
    }

    showToast(`Welcome back, ${result.user.name}! (${result.user.role})`, 'success');
    if (result.user.role === 'admin' && redirectTarget === '/') {
      navigate('/admin', { replace: true });
    } else {
      navigate(redirectTarget, { replace: true });
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-side-panel">
          <div>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', marginBottom: 16 }}>
              SwipeTrack Account
            </span>
            <h1 style={{ fontSize: '1.9rem', marginBottom: 12 }}>Welcome back to SwipeTrack</h1>
            <p style={{ color: 'rgba(255,255,255,0.84)', fontSize: '0.92rem', lineHeight: 1.6 }}>
              Get access to your Orders, Wishlist, Saved Addresses &amp; exclusive Festive Bank Offers.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.88rem' }}>
              <User size={18} color="#93C5FD" />
              <span><strong>Customer Role:</strong> Shop, Cart, Wishlist &amp; Profile</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.88rem' }}>
              <ShieldCheck size={18} color="#FDBA74" />
              <span><strong>Admin Role:</strong> Full Inventory &amp; Order Dashboard</span>
            </div>
          </div>
        </div>

        <div className="auth-form-panel">
          <h2 style={{ fontSize: '1.55rem', marginBottom: 6 }}>Sign In</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 18 }}>
            New to SwipeTrack?{' '}
            <Link to="/register" style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
              Create an account
            </Link>
          </p>

          <div className="notice-box notice-warning" style={{ marginBottom: 18 }}>
            <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              <strong>Demo Sign-In:</strong> Accounts are verified locally in your browser (no backend server).
            </span>
          </div>

          {location.state?.reason && (
            <div className="notice-box notice-info" style={{ marginBottom: 16 }}>
              <Lock size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{location.state.reason}</span>
            </div>
          )}

          {authError && (
            <div className="notice-box notice-danger" style={{ marginBottom: 16 }} role="alert">
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="you@example.com"
                autoComplete="email"
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="Enter your password"
                  style={{ paddingRight: 42 }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth style={{ marginTop: 8 }}>
              Sign In
            </Button>
          </form>

          <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border-color)' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              Quick Fill Demo Accounts
            </span>
            <div className="demo-credentials-grid">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  className="demo-cred-btn"
                  onClick={() => handleFillDemo(acc)}
                >
                  <strong style={{ display: 'block', fontSize: '0.84rem', marginBottom: 2 }}>
                    {acc.label}
                  </strong>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {acc.email}
                  </span>
                  <span className="mono" style={{ display: 'block', fontSize: '0.7rem', color: 'var(--brand-primary)', marginTop: 2 }}>
                    {acc.password}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
