import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  LayoutDashboard,
  LogOut,
  Package,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';

export function AdminLayout({ activeSection, onSelectSection, children }) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/" className="brand-logo" style={{ paddingLeft: 4 }}>
          <span className="brand-mark">S</span>
          <span className="brand-wordmark">
            <strong>SwipeTrack</strong>
            <span>Seller Console</span>
          </span>
        </Link>

        <div
          style={{
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 12,
            padding: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <ShieldCheck size={20} color="#FDBA74" />
          <div style={{ minWidth: 0 }}>
            <strong style={{ display: 'block', fontSize: '0.84rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.name || 'Admin'}
            </strong>
            <span style={{ fontSize: '0.7rem', color: '#FDBA74', fontWeight: 700, textTransform: 'uppercase' }}>
              Administrator
            </span>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
          <button
            type="button"
            className={`admin-nav-btn ${activeSection === 'overview' ? 'active' : ''}`}
            onClick={() => onSelectSection('overview')}
          >
            <LayoutDashboard size={18} /> Overview &amp; Analytics
          </button>
          <button
            type="button"
            className={`admin-nav-btn ${activeSection === 'inventory' ? 'active' : ''}`}
            onClick={() => onSelectSection('inventory')}
          >
            <Package size={18} /> Product Inventory
          </button>
          <button
            type="button"
            className={`admin-nav-btn ${activeSection === 'orders' ? 'active' : ''}`}
            onClick={() => onSelectSection('orders')}
          >
            <ShoppingCart size={18} /> Orders Management
          </button>
        </nav>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 14 }}>
          <Link to="/" className="admin-nav-btn">
            <ArrowLeft size={17} /> Back to Storefront
          </Link>
          <button
            type="button"
            className="admin-nav-btn"
            style={{ color: '#FCA5A5' }}
            onClick={() => {
              logout();
              showToast('Signed out of Admin Portal.', 'info');
            }}
          >
            <LogOut size={17} /> Sign Out
          </button>
        </div>
      </aside>

      <main className="admin-main">{children}</main>
    </div>
  );
}
