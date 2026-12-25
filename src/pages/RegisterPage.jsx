import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Info, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import {
  getPasswordStrength,
  validateEmail,
  validatePassword,
  validateRequired,
} from '../utils/validators';
import { Button } from '../components/common/Button';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  const strength = getPasswordStrength(form.password);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {
      name: validateRequired(form.name, 'Full name'),
      email: validateEmail(form.email),
      password: validatePassword(form.password, { minLength: 8, requireComplexity: true }),
      confirmPassword:
        form.confirmPassword !== form.password
          ? 'Passwords do not match.'
          : validateRequired(form.confirmPassword, 'Confirmation'),
    };
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) return;

    const result = register({
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role,
    });

    if (!result.success) {
      setSubmitError(result.error);
      return;
    }

    showToast(`Account created! Welcome, ${result.user.name}.`, 'success');
    navigate(result.user.role === 'admin' ? '/admin' : '/profile', { replace: true });
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-side-panel">
          <div>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.18)', color: '#fff', marginBottom: 16 }}>
              Join SwipeTrack
            </span>
            <h1 style={{ fontSize: '2rem', marginBottom: 12 }}>Create Your Account</h1>
            <p style={{ color: 'rgba(255,255,255,0.82)', fontSize: '0.94rem', lineHeight: 1.6 }}>
              Save your favorite finds, track orders, and enjoy seamless express checkout on every visit.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.86rem', marginTop: 32 }}>
            <ShieldCheck size={18} color="#34D399" />
            <span>Choose a Customer account to shop or an Admin account to manage store inventory.</span>
          </div>
        </div>

        <div className="auth-form-panel">
          <h2 style={{ fontSize: '1.55rem', marginBottom: 6 }}>Register</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 16 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
              Sign in
            </Link>
          </p>

          <div className="notice-box notice-warning" style={{ marginBottom: 16 }}>
            <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              Demo mode: account details are stored locally in your browser. Please avoid using a real password.
            </span>
          </div>

          {submitError && (
            <div className="notice-box notice-danger" style={{ marginBottom: 16 }} role="alert">
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                className={`form-input ${errors.name ? 'error' : ''}`}
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="e.g. Rohan Verma"
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-email">Email Address</label>
              <input
                id="reg-email"
                type="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="you@example.com"
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  value={form.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  placeholder="Min 8 chars, 1 uppercase, 1 number"
                  style={{ paddingRight: 42 }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.password && (
                <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ flex: 1, height: 6, borderRadius: 99, background: '#E2E8F0', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${(strength.score / 4) * 100}%`,
                        background: strength.color,
                        transition: 'width 0.25s ease',
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: strength.color }}>
                    {strength.label}
                  </span>
                </div>
              )}
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
              <input
                id="reg-confirm"
                type="password"
                className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                value={form.confirmPassword}
                onChange={(e) => handleChange('confirmPassword', e.target.value)}
                placeholder="Re-enter password"
              />
              {errors.confirmPassword && (
                <span className="form-error">{errors.confirmPassword}</span>
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="reg-role">Account Type</label>
              <select
                id="reg-role"
                className="form-select"
                value={form.role}
                onChange={(e) => handleChange('role', e.target.value)}
              >
                <option value="customer">Customer (Standard shopping access)</option>
                <option value="admin">Admin (Includes Admin Dashboard access)</option>
              </select>
            </div>

            <Button type="submit" variant="primary" size="lg" fullWidth style={{ marginTop: 8 }}>
              Create Account
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
