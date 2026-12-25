import { useMemo, useState } from 'react';
import {
  IndianRupee,
  Edit3,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import { AdminLayout } from '../layouts/AdminLayout';
import { CATEGORIES } from '../data/categories';
import { MOCK_CUSTOMERS_COUNT } from '../data/mockOrders';
import { useProducts } from '../hooks/useProducts';
import { useToast } from '../hooks/useToast';
import { formatCurrency, formatDate, handleImageError } from '../utils/formatters';
import { validateProductForm } from '../utils/validators';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';

const EMPTY_FORM = {
  name: '',
  brand: '',
  category: 'Electronics',
  price: '',
  originalPrice: '',
  stock: '10',
  badge: '',
  image: '',
  description: '',
  featured: false,
  trending: false,
  flashDeal: false,
};

const ORDER_STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];
const STATUS_CLASS = {
  Delivered: 'badge-success',
  Shipped: 'badge-primary',
  Processing: 'badge-warning',
  Cancelled: 'badge-danger',
};

export default function AdminDashboardPage() {
  const {
    products,
    orders,
    addProduct,
    updateProduct,
    deleteProduct,
    updateOrderStatus,
    resetCatalog,
  } = useProducts();
  const { showToast } = useToast();

  const [section, setSection] = useState('overview');
  const [inventorySearch, setInventorySearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const metrics = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    const lowStockCount = products.filter((p) => p.stock <= 10).length;
    const avgOrderValue = orders.length ? Math.round(totalRevenue / orders.length) : 0;

    const byCategory = CATEGORIES.map((cat) => {
      const catProducts = products.filter((p) => p.category === cat.id);
      return {
        category: cat.id,
        count: catProducts.length,
        inventoryValue: catProducts.reduce((s, p) => s + p.price * p.stock, 0),
      };
    });
    const maxCount = Math.max(...byCategory.map((c) => c.count), 1);

    return { totalRevenue, lowStockCount, avgOrderValue, byCategory, maxCount };
  }, [products, orders]);

  const filteredInventory = useMemo(() => {
    const q = inventorySearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, inventorySearch]);

  const openAddModal = () => {
    setEditingProduct(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: String(product.price),
      originalPrice: String(product.originalPrice || product.price),
      stock: String(product.stock),
      badge: product.badge || '',
      image: product.image || '',
      description: product.description || '',
      featured: Boolean(product.featured),
      trending: Boolean(product.trending),
      flashDeal: Boolean(product.flashDeal),
    });
    setFormErrors({});
    setModalOpen(true);
  };

  const handleSaveProduct = (event) => {
    event.preventDefault();
    const errors = validateProductForm(form);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    if (editingProduct) {
      updateProduct(editingProduct.id, form);
      showToast(`Updated "${form.name}".`, 'success');
    } else {
      addProduct(form);
      showToast(`Added "${form.name}" to inventory.`, 'success');
    }
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteProduct(deleteTarget.id);
    showToast(`Deleted "${deleteTarget.name}".`, 'info');
    setDeleteTarget(null);
  };

  return (
    <AdminLayout activeSection={section} onSelectSection={setSection}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 14, marginBottom: 24 }}>
        <div>
          <span className="section-eyebrow" style={{ color: 'var(--brand-blue)', fontWeight: 700, fontSize: '0.76rem', textTransform: 'uppercase' }}>SwipeTrack Seller Portal</span>
          <h1 style={{ fontSize: '1.85rem' }}>
            {section === 'overview'
              ? 'Store Overview & Analytics'
              : section === 'inventory'
              ? 'Product Inventory Management'
              : 'Customer Orders'}
          </h1>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              resetCatalog();
              showToast('Store catalog and orders reset to defaults.', 'info');
            }}
          >
            <RotateCcw size={14} /> Reset Store Data
          </Button>
          <Button variant="primary" size="sm" onClick={openAddModal}>
            <Plus size={15} /> Add Product
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>Total Products</span>
            <span className="kpi-icon" style={{ background: '#EFF6FF', color: 'var(--brand-blue)' }}>
              <Package size={20} />
            </span>
          </div>
          <div className="kpi-value">{products.length}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {metrics.lowStockCount} low-stock alerts
          </span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>Total Orders</span>
            <span className="kpi-icon" style={{ background: '#F5F3FF', color: '#6D28D9' }}>
              <ShoppingCart size={20} />
            </span>
          </div>
          <div className="kpi-value">{orders.length}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--success)', fontWeight: 600 }}>
            Avg order: {formatCurrency(metrics.avgOrderValue)}
          </span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>Total Customers</span>
            <span className="kpi-icon" style={{ background: '#FFF7ED', color: 'var(--brand-orange)' }}>
              <Users size={20} />
            </span>
          </div>
          <div className="kpi-value">{MOCK_CUSTOMERS_COUNT.toLocaleString('en-IN')}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--success)', fontWeight: 600 }}>
            +12.4% vs last month
          </span>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-muted)' }}>Total Revenue</span>
            <span className="kpi-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
              <IndianRupee size={20} />
            </span>
          </div>
          <div className="kpi-value">{formatCurrency(metrics.totalRevenue)}</div>
          <span style={{ fontSize: '0.78rem', color: 'var(--success)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <TrendingUp size={13} /> From active orders
          </span>
        </div>
      </div>

      {/* Overview Charts */}
      {section === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20, marginBottom: 24 }}>
          <div className="card">
            <h3 style={{ fontSize: '1.08rem', marginBottom: 6 }}>Products by Category</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Live distribution across active departments
            </p>
            <div className="bar-chart">
              {metrics.byCategory.map((item) => {
                const barHeightPx = Math.max(
                  20,
                  Math.round((item.count / metrics.maxCount) * 136)
                );
                return (
                  <div key={item.category} className="bar-col">
                    <strong style={{ fontSize: '0.78rem' }}>{item.count}</strong>
                    <div
                      className="bar-fill"
                      style={{ height: `${barHeightPx}px` }}
                      title={`${item.category}: ${item.count} products`}
                    />
                    <span className="bar-label" title={item.category}>
                      {item.category}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1.08rem', marginBottom: 14 }}>Recent Orders</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {orders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    background: 'var(--bg-page)',
                    borderRadius: 10,
                  }}
                >
                  <div>
                    <strong className="mono" style={{ fontSize: '0.84rem' }}>{order.id}</strong>
                    <span style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {order.customerName} · {formatDate(order.date)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className={`badge ${STATUS_CLASS[order.status] || 'badge-primary'}`}>
                      {order.status}
                    </span>
                    <strong style={{ fontSize: '0.88rem' }}>{formatCurrency(order.total)}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Inventory Table */}
      {(section === 'overview' || section === 'inventory') && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <h2 style={{ fontSize: '1.2rem' }}>Product Inventory ({filteredInventory.length})</h2>
            <div className="catalog-search-input">
              <Search size={15} color="#64748B" />
              <input
                value={inventorySearch}
                onChange={(e) => setInventorySearch(e.target.value)}
                placeholder="Search inventory…"
              />
            </div>
          </div>

          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventory.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img
                          src={product.image}
                          alt={product.name}
                          onError={(e) => handleImageError(e, product.name, product.category)}
                          style={{ width: 44, height: 40, flexShrink: 0, borderRadius: 8, objectFit: 'cover', background: '#f1f5f9' }}
                        />
                        <div>
                          <strong style={{ display: 'block', fontSize: '0.88rem' }}>{product.name}</strong>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{product.brand}</span>
                        </div>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td><strong>{formatCurrency(product.price)}</strong></td>
                    <td>{product.stock}</td>
                    <td>
                      <span
                        className={`badge ${
                          product.stock === 0
                            ? 'badge-danger'
                            : product.stock <= 10
                            ? 'badge-warning'
                            : 'badge-success'
                        }`}
                      >
                        {product.stock === 0
                          ? 'Out of Stock'
                          : product.stock <= 10
                          ? 'Low Stock'
                          : 'In Stock'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openEditModal(product)}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ color: 'var(--danger)', borderColor: '#FECACA' }}
                          onClick={() => setDeleteTarget(product)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Table */}
      {section === 'orders' && (
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: 16 }}>All Orders ({orders.length})</h2>
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td><strong className="mono">{order.id}</strong></td>
                    <td>
                      <strong>{order.customerName}</strong>
                      <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {order.customerEmail}
                      </span>
                    </td>
                    <td>{formatDate(order.date)}</td>
                    <td>{order.items.reduce((s, i) => s + i.quantity, 0)}</td>
                    <td><strong>{formatCurrency(order.total)}</strong></td>
                    <td>
                      <select
                        className="sort-select"
                        style={{ height: 32, fontSize: '0.8rem' }}
                        value={order.status}
                        onChange={(e) => {
                          updateOrderStatus(order.id, e.target.value);
                          showToast(`Order ${order.id} marked as ${e.target.value}.`, 'success');
                        }}
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProduct ? `Edit: ${editingProduct.name}` : 'Add New Product'}
        size="lg"
      >
        <form onSubmit={handleSaveProduct} noValidate>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
            <div className="form-field">
              <label className="form-label" htmlFor="p-name">Product Name</label>
              <input
                id="p-name"
                className={`form-input ${formErrors.name ? 'error' : ''}`}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
              {formErrors.name && <span className="form-error">{formErrors.name}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="p-brand">Brand</label>
              <input
                id="p-brand"
                className={`form-input ${formErrors.brand ? 'error' : ''}`}
                value={form.brand}
                onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
              />
              {formErrors.brand && <span className="form-error">{formErrors.brand}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="p-category">Category</label>
              <select
                id="p-category"
                className="form-select"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="p-price">Selling Price (₹)</label>
              <input
                id="p-price"
                type="number"
                className={`form-input ${formErrors.price ? 'error' : ''}`}
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              />
              {formErrors.price && <span className="form-error">{formErrors.price}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="p-orig">Original MRP (₹)</label>
              <input
                id="p-orig"
                type="number"
                className={`form-input ${formErrors.originalPrice ? 'error' : ''}`}
                value={form.originalPrice}
                onChange={(e) => setForm((f) => ({ ...f, originalPrice: e.target.value }))}
              />
              {formErrors.originalPrice && <span className="form-error">{formErrors.originalPrice}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="p-stock">Stock Count</label>
              <input
                id="p-stock"
                type="number"
                className={`form-input ${formErrors.stock ? 'error' : ''}`}
                value={form.stock}
                onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
              />
              {formErrors.stock && <span className="form-error">{formErrors.stock}</span>}
            </div>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="p-image">Image URL (optional — auto-generates SVG fallback if blank)</label>
            <input
              id="p-image"
              className="form-input"
              value={form.image}
              onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
              placeholder="https://images.unsplash.com/..."
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="p-desc">Description</label>
            <textarea
              id="p-desc"
              rows={3}
              className={`form-textarea ${formErrors.description ? 'error' : ''}`}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
            {formErrors.description && <span className="form-error">{formErrors.description}</span>}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, marginBottom: 20, fontSize: '0.88rem' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
              /> Featured
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.trending}
                onChange={(e) => setForm((f) => ({ ...f, trending: e.target.checked }))}
              /> Trending
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.flashDeal}
                onChange={(e) => setForm((f) => ({ ...f, flashDeal: e.target.checked }))}
              /> Flash Deal
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">
              {editingProduct ? 'Save Changes' : 'Create Product'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Product Deletion"
      >
        <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
          Are you sure you want to delete <strong>{deleteTarget?.name}</strong> from the store inventory?
          This action cannot be undone.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleConfirmDelete}>Delete Product</Button>
        </div>
      </Modal>
    </AdminLayout>
  );
}
