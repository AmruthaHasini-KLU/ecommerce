import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LogOut,
  MapPin,
  Package,
  Phone,
  Save,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useProducts } from '../hooks/useProducts';
import { useToast } from '../hooks/useToast';
import { formatCurrency, formatDate, handleImageError } from '../utils/formatters';
import { Button } from '../components/common/Button';

const STATUS_BADGE = {
  Delivered: 'badge-success',
  Shipped: 'badge-primary',
  Processing: 'badge-warning',
  Cancelled: 'badge-danger',
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, isAdmin, updateProfile, logout } = useAuth();
  const { orders } = useProducts();
  const { showToast } = useToast();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });

  const userOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter(
      (o) => o.userId === user.id || o.customerEmail.toLowerCase() === user.email.toLowerCase()
    );
  }, [orders, user]);

  const totalSpent = useMemo(
    () => userOrders.reduce((sum, order) => sum + order.total, 0),
    [userOrders]
  );

  const handleSave = (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      showToast('Name cannot be empty.', 'error');
      return;
    }
    updateProfile(form);
    setEditing(false);
    showToast('Profile details updated.', 'success');
  };

  const handleLogout = () => {
    logout();
    showToast('You have been signed out.', 'info');
    navigate('/');
  };

  if (!user) return null;

  return (
    <section className="page-section">
      <div className="container">
        <div className="section-header" style={{ marginBottom: 24 }}>
          <div>
            <span style={{ color: 'var(--brand-blue)', fontWeight: 700, fontSize: '0.76rem', textTransform: 'uppercase' }}>SwipeTrack Account</span>
            <h1 className="section-title">My Profile</h1>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {isAdmin && (
              <Link to="/admin" className="btn btn-secondary btn-sm">
                <ShieldCheck size={15} /> Admin Dashboard
              </Link>
            )}
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut size={15} /> Sign Out
            </Button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'start' }}>
          {/* User Profile Card */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
              <div
                className={`user-avatar ${isAdmin ? 'admin' : ''}`}
                style={{ width: 58, height: 58, fontSize: '1.25rem' }}
              >
                {user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h2 style={{ fontSize: '1.25rem' }}>{user.name}</h2>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>{user.email}</p>
                <span className={`badge ${isAdmin ? 'badge-warning' : 'badge-primary'}`} style={{ marginTop: 6 }}>
                  {isAdmin ? 'Admin Role' : 'Customer Role'}
                </span>
              </div>
            </div>

            {!editing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)' }}>
                  <UserIcon size={16} color="var(--brand-primary)" />
                  <span>Member since {formatDate(user.joinedAt)}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-secondary)' }}>
                  <Phone size={16} color="var(--brand-primary)" />
                  <span>{user.phone || 'No phone number saved'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, color: 'var(--text-secondary)' }}>
                  <MapPin size={16} color="var(--brand-primary)" style={{ marginTop: 2, flexShrink: 0 }} />
                  <span>{user.address || 'No shipping address saved'}</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 12, paddingTop: 14, borderTop: '1px solid var(--border-color)' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Total Orders</span>
                    <strong style={{ fontSize: '1.35rem' }}>{userOrders.length}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Total Spent</span>
                    <strong style={{ fontSize: '1.35rem' }}>{formatCurrency(totalSpent)}</strong>
                  </div>
                </div>

                <Button
                  variant="outline"
                  fullWidth
                  style={{ marginTop: 10 }}
                  onClick={() => setEditing(true)}
                >
                  Edit Account Details
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSave}>
                <div className="form-field">
                  <label className="form-label" htmlFor="prof-name">Full Name</label>
                  <input
                    id="prof-name"
                    className="form-input"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="prof-phone">Phone</label>
                  <input
                    id="prof-phone"
                    className="form-input"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="prof-addr">Shipping Address</label>
                  <textarea
                    id="prof-addr"
                    rows={2}
                    className="form-textarea"
                    value={form.address}
                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button type="submit" variant="primary" size="sm">
                    <Save size={14} /> Save Changes
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setEditing(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </div>

          {/* Order History */}
          <div className="card" style={{ gridColumn: 'span 1' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
              <Package size={20} color="var(--brand-primary)" />
              <h2 style={{ fontSize: '1.25rem' }}>Order History ({userOrders.length})</h2>
            </div>

            {userOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '28px 16px', color: 'var(--text-muted)' }}>
                <p style={{ marginBottom: 14 }}>You haven&apos;t placed any orders yet.</p>
                <Link to="/products" className="btn btn-primary btn-sm">
                  Explore Products
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {userOrders.map((order) => (
                  <div
                    key={order.id}
                    style={{
                      border: '1px solid var(--border-color)',
                      borderRadius: 12,
                      padding: 16,
                      background: 'var(--bg-page)',
                    }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                      <div>
                        <strong className="mono" style={{ fontSize: '0.94rem' }}>{order.id}</strong>
                        <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          Placed on {formatDate(order.date)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className={`badge ${STATUS_BADGE[order.status] || 'badge-primary'}`}>
                          {order.status}
                        </span>
                        <strong>{formatCurrency(order.total)}</strong>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {order.items.map((item, idx) => (
                        <div key={`${order.id}-${item.productId}-${idx}`} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img
                            src={item.image}
                            alt={item.name}
                            onError={(e) => handleImageError(e, item.name, 'Electronics')}
                            style={{ width: 42, height: 42, flexShrink: 0, borderRadius: 8, objectFit: 'cover', background: '#fff' }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <strong style={{ display: 'block', fontSize: '0.84rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {item.name}
                            </strong>
                            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                              Qty {item.quantity} × {formatCurrency(item.price)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
