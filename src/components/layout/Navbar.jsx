import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  LogOut,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  ShoppingCart,
  User,
  X,
  Zap,
} from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';
import { useProducts } from '../../hooks/useProducts';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../hooks/useToast';
import { formatCurrency, handleImageError } from '../../utils/formatters';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

export function Navbar({ isScrolled = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { products } = useProducts();
  const { showToast } = useToast();

  const [searchInput, setSearchInput] = useState('');
  const [searchCategory, setSearchCategory] = useState('All');
  const [searchFocused, setSearchFocused] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pincode, setPincode] = useState('560038');
  const [cityLabel, setCityLabel] = useState('Bengaluru 560038');
  const [pinInput, setPinInput] = useState('560038');
  const [pinError, setPinError] = useState('');

  const searchRef = useRef(null);
  const userMenuRef = useRef(null);

  // Debounced search query (450ms)
  const { debouncedValue: debouncedQuery, isPending: isSearching } = useDebounce(
    searchInput,
    450
  );

  useEffect(() => {
    setSearchFocused(false);
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchFocused(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => {
        if (searchCategory !== 'All' && p.category !== searchCategory) return false;
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      })
      .slice(0, 6);
  }, [debouncedQuery, searchCategory, products]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (searchCategory !== 'All') params.set('category', searchCategory);
    if (searchInput.trim()) params.set('q', searchInput.trim());
    setSearchFocused(false);
    const qs = params.toString();
    navigate(qs ? `/products?${qs}` : '/products');
  };

  const handleSavePincode = (event) => {
    event.preventDefault();
    const cleaned = pinInput.trim();
    if (!/^[1-9][0-9]{5}$/.test(cleaned)) {
      setPinError('Enter a valid 6-digit Indian pincode.');
      return;
    }
    const cityMap = {
      '56': 'Bengaluru',
      '40': 'Mumbai',
      '11': 'New Delhi',
      '50': 'Hyderabad',
      '60': 'Chennai',
      '41': 'Pune',
      '70': 'Kolkata',
      '38': 'Ahmedabad',
    };
    const city = cityMap[cleaned.slice(0, 2)] || 'India';
    setPincode(cleaned);
    setCityLabel(`${city} ${cleaned}`);
    setPinError('');
    setPinModalOpen(false);
    showToast(`Delivery location updated to ${city} ${cleaned}.`, 'success');
  };

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    showToast('Signed out successfully.', 'info');
    navigate('/');
  };

  return (
    <>
      <header className={`kart-header ${isScrolled ? 'scrolled' : ''}`}>
        <div className="container header-main">
          {/* Brand Logo */}
          <Link to="/" className="brand-logo" aria-label="Kartora Home">
            <span className="brand-mark">K</span>
            <span className="brand-wordmark">
              <strong>Kartora</strong>
              <span>Assured Plus ✦</span>
            </span>
          </Link>

          {/* Deliver to Pincode */}
          <button
            type="button"
            className="deliver-pin"
            onClick={() => {
              setPinInput(pincode);
              setPinError('');
              setPinModalOpen(true);
            }}
            aria-label="Update delivery pincode"
          >
            <MapPin size={17} color="#FF9900" />
            <span>
              <small>Deliver to</small>
              <strong>{cityLabel}</strong>
            </span>
          </button>

          {/* Wide Amazon/Flipkart Style Search Bar */}
          <div className="search-box-wrap" ref={searchRef}>
            <form className="kart-search-form" onSubmit={handleSearchSubmit} role="search">
              <select
                className="search-cat-select"
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                aria-label="Search category"
              >
                <option value="All">All</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                placeholder="Search Kartora.in for laptops, headphones, sneakers & more"
                aria-label="Search products"
              />

              {isSearching && searchInput.trim() && (
                <span className="search-status-text">Searching…</span>
              )}
              {searchInput && !isSearching && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}

              <button type="submit" className="search-submit-btn" aria-label="Search">
                <Search size={20} strokeWidth={2.4} />
              </button>
            </form>

            {searchFocused && searchInput.trim() && (
              <div className="search-dropdown">
                <div className="search-dropdown-header">
                  <span>
                    {isSearching ? 'Searching catalog…' : `Suggestions for "${debouncedQuery}"`}
                  </span>
                  <span>{isSearching ? '' : `${searchResults.length} found`}</span>
                </div>

                {!isSearching && searchResults.length === 0 ? (
                  <div style={{ padding: '16px', textAlign: 'center', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                    No matching products found in {searchCategory}.
                  </div>
                ) : (
                  searchResults.map((product) => (
                    <Link
                      key={product.id}
                      to={`/products/${product.id}`}
                      className="search-dropdown-item"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        onError={(e) => handleImageError(e, product.name, product.category)}
                      />
                      <div className="search-dropdown-meta">
                        <strong>{product.name}</strong>
                        <span>
                          {product.brand} · {product.category}
                        </span>
                      </div>
                      <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                        {formatCurrency(product.price)}
                      </strong>
                    </Link>
                  ))
                )}

                <button
                  type="button"
                  className="search-dropdown-footer"
                  onClick={handleSearchSubmit}
                >
                  See all results for &ldquo;{searchInput.trim()}&rdquo; →
                </button>
              </div>
            )}
          </div>

          {/* Right Header Actions */}
          <div className="header-actions">
            {isAuthenticated ? (
              <div className="user-menu-wrapper" ref={userMenuRef}>
                <button
                  type="button"
                  className="header-action-item"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  aria-expanded={userMenuOpen}
                >
                  <User size={20} color="#FFD166" />
                  <span className="action-text">
                    <small>Hello, {user.name.split(' ')[0]}</small>
                    <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                      Account <ChevronDown size={12} />
                    </strong>
                  </span>
                </button>

                {userMenuOpen && (
                  <div className="user-dropdown" role="menu">
                    <div className="user-dropdown-info">
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                      <span
                        className={`badge ${isAdmin ? 'badge-warning' : 'badge-primary'}`}
                        style={{ marginTop: 6 }}
                      >
                        {isAdmin ? 'Seller / Admin' : 'Kartora Plus Member'}
                      </span>
                    </div>
                    <Link to="/profile" className="dropdown-item" role="menuitem">
                      <User size={15} /> My Profile &amp; Orders
                    </Link>
                    <Link to="/wishlist" className="dropdown-item" role="menuitem">
                      <Heart size={15} /> My Wishlist ({wishlistCount})
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" className="dropdown-item" role="menuitem">
                        <ShieldCheck size={15} /> Seller Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      className="dropdown-item danger"
                      onClick={handleLogout}
                      role="menuitem"
                    >
                      <LogOut size={15} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="header-action-item">
                <User size={20} />
                <span className="action-text">
                  <small>Hello, sign in</small>
                  <strong>Account &amp; Lists</strong>
                </span>
              </Link>
            )}

            <Link to="/wishlist" className="header-action-item" aria-label={`Wishlist (${wishlistCount})`}>
              <span className="cart-icon-wrap">
                <Heart size={20} />
                {wishlistCount > 0 && <span className="cart-count-pill">{wishlistCount}</span>}
              </span>
              <span className="action-text">
                <small>Saved</small>
                <strong>Wishlist</strong>
              </span>
            </Link>

            <Link to="/cart" className="header-action-item" aria-label={`Cart (${itemCount})`}>
              <span className="cart-icon-wrap">
                <ShoppingCart size={22} />
                <span className="cart-count-pill">{itemCount}</span>
              </span>
              <span className="action-text">
                <small>Basket</small>
                <strong>Cart</strong>
              </span>
            </Link>

            <button
              type="button"
              className="header-action-item mobile-menu-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Secondary Navigation Strip */}
        <nav className="header-subnav" aria-label="Departments">
          <div className="container subnav-inner">
            <NavLink to="/products" className="subnav-link">
              All Products
            </NavLink>
            <NavLink to="/products?deal=true" className="subnav-link subnav-deal">
              <Zap size={13} fill="#FFD166" /> Today&apos;s Deals
            </NavLink>
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${encodeURIComponent(cat.id)}`}
                className="subnav-link"
              >
                {cat.name}
              </Link>
            ))}
            {isAdmin && (
              <NavLink to="/admin" className="subnav-link" style={{ color: '#FDBA74' }}>
                <ShieldCheck size={14} /> Admin Console
              </NavLink>
            )}
            <span className="subnav-right">
              10% Instant Discount on HDFC &amp; ICICI Cards · Code: FESTIVE10
            </span>
          </div>
        </nav>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="mobile-drawer">
            <NavLink to="/" end className="subnav-link">Home</NavLink>
            <NavLink to="/products" className="subnav-link">All Products</NavLink>
            <NavLink to="/products?deal=true" className="subnav-link subnav-deal">Today&apos;s Deals</NavLink>
            <NavLink to="/wishlist" className="subnav-link">Wishlist ({wishlistCount})</NavLink>
            <NavLink to="/cart" className="subnav-link">Cart ({itemCount})</NavLink>
            {isAuthenticated ? (
              <>
                <NavLink to="/profile" className="subnav-link">My Profile &amp; Orders</NavLink>
                {isAdmin && <NavLink to="/admin" className="subnav-link" style={{ color: '#FDBA74' }}>Admin Console</NavLink>}
                <button
                  type="button"
                  className="subnav-link"
                  onClick={handleLogout}
                  style={{ border: 'none', background: 'transparent', color: '#FCA5A5', cursor: 'pointer', textAlign: 'left' }}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="subnav-link">Sign In</NavLink>
                <NavLink to="/register" className="subnav-link">Create Account</NavLink>
              </>
            )}
          </div>
        )}
      </header>

      <Modal
        isOpen={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        title="Choose your delivery location"
      >
        <form onSubmit={handleSavePincode}>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
            Enter your 6-digit Indian pincode to see faster delivery options and COD availability.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <input
              type="text"
              maxLength={6}
              className={`form-input ${pinError ? 'error' : ''}`}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
              placeholder="e.g. 560038"
            />
            <Button type="submit" variant="amber">
              Apply
            </Button>
          </div>
          {pinError && <span className="form-error">{pinError}</span>}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
            {['560038', '400050', '110001', '500033', '600001'].map((code) => (
              <button
                key={code}
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setPinInput(code)}
              >
                {code}
              </button>
            ))}
          </div>
        </form>
      </Modal>
    </>
  );
}
