import { useEffect, useState } from 'react';
import {
  X,
  Shield,
  Package,
  ShoppingBag,
  FileSpreadsheet,
  Plus,
  Trash2,
  Zap,
  Users,
  KeyRound,
  Eye,
  EyeOff,
} from 'lucide-react';
import { api } from '../services/api';
import { formatLKR } from '../utils/format';

const PRESET_IMAGES = [
  { label: 'Refrigerator', url: '/images/products/refrigerator.jpg' },
  { label: 'Party Speaker', url: '/images/products/speaker.jpg' },
  { label: 'Mixer Grinder', url: '/images/products/mixer.jpg' },
  { label: 'Gas Stove (Steel)', url: '/images/products/gas-stove.jpg' },
  { label: 'Gas Stove (Glass)', url: '/images/products/gas-glass.jpg' },
  { label: '4K Smart TV', url: '/images/products/smart-tv.jpg' },
  { label: 'Inverter AC', url: '/images/products/air-conditioner.jpg' },
  { label: 'ANC Headphones', url: '/images/products/headphones.jpg' },
  { label: 'Solar Inverter Kit', url: '/images/products/solar-inverter.jpg' },
  { label: 'CCTV Security Kit', url: '/images/products/cctv-kit.jpg' },
  { label: 'Microwave Oven', url: '/images/products/microwave.jpg' },
  { label: 'Stand Fan', url: '/images/products/stand-fan.jpg' },
];

export default function AdminDashboardModal({ isOpen, onClose, products, onProductsChanged }) {
  const [tab, setTab] = useState('products'); // 'products' | 'orders' | 'customers' | 'inquiries' | 'password'
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showPwd, setShowPwd] = useState(false);
  const [pwdSaving, setPwdSaving] = useState(false);

  const [newProduct, setNewProduct] = useState({
    title: '',
    brand: '',
    category: 'LED & 4K Smart TVs',
    price: '',
    stock: '20',
    imageUrl: '/images/products/smart-tv.jpg',
    description: '',
    isFlashDeal: true,
  });

  useEffect(() => {
    if (!isOpen) return;
    loadAdminData();
  }, [isOpen]);

  async function loadAdminData() {
    setLoadingData(true);
    try {
      const [ordRes, inqRes, custRes] = await Promise.all([
        api.adminGetOrders(),
        api.adminGetInquiries(),
        api.adminGetCustomers(),
      ]);
      setOrders(ordRes.orders || []);
      setInquiries(inqRes.inquiries || []);
      setCustomers(custRes.customers || []);
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setLoadingData(false);
    }
  }

  if (!isOpen) return null;

  const totalRevenue = orders.reduce((sum, o) => sum + (o.pricing?.total || 0), 0);

  async function handleCreateProduct(e) {
    e.preventDefault();
    setFeedback('');
    try {
      await api.adminCreateProduct({
        ...newProduct,
        price: Number(newProduct.price),
        stock: Number(newProduct.stock) || 20,
      });
      setNewProduct({
        title: '',
        brand: '',
        category: 'LED & 4K Smart TVs',
        price: '',
        stock: '20',
        imageUrl: '/images/products/smart-tv.jpg',
        description: '',
        isFlashDeal: true,
      });
      setShowAddForm(false);
      setFeedback('Product added to MongoDB catalog!');
      onProductsChanged();
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function handleToggleFlashDeal(product) {
    try {
      await api.adminUpdateProduct(product._id, { isFlashDeal: !product.isFlashDeal });
      onProductsChanged();
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function handleDeleteProduct(id) {
    try {
      await api.adminDeleteProduct(id);
      setFeedback('Product deleted.');
      onProductsChanged();
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function handleOrderStatusChange(orderId, status) {
    try {
      const res = await api.adminUpdateOrderStatus(orderId, { status });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.order : o)));
      setFeedback(`Order status updated to ${status}`);
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function handleInquiryStatusChange(inqId, status) {
    try {
      const res = await api.adminUpdateInquiryStatus(inqId, status);
      setInquiries((prev) => prev.map((q) => (q._id === inqId ? res.inquiry : q)));
    } catch (err) {
      setFeedback(err.message);
    }
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    setFeedback('');
    if (passwordForm.newPassword.length < 6) {
      setFeedback('New password must be at least 6 characters.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setFeedback('New password and confirmation do not match.');
      return;
    }
    setPwdSaving(true);
    try {
      const res = await api.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setFeedback(res.message || 'Admin password updated successfully!');
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setPwdSaving(false);
    }
  }

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 1120 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Shield size={20} color="#E05324" />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>YK Plaza Admin Console</div>
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                Manage Inventory, Customer Orders, Registered Customers &amp; Enquiries
              </div>
            </div>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll-body">
          {/* Stats */}
          <div className="admin-stats-grid">
            <div className="admin-stat-box">
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>Live Products</div>
              <strong style={{ fontSize: 22 }}>{products.length}</strong>
            </div>
            <div className="admin-stat-box">
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>Total Orders</div>
              <strong style={{ fontSize: 22 }}>{orders.length}</strong>
            </div>
            <div className="admin-stat-box">
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>Order Volume</div>
              <strong style={{ fontSize: 22 }}>{formatLKR(totalRevenue)}</strong>
            </div>
            <div className="admin-stat-box">
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>Registered Customers</div>
              <strong style={{ fontSize: 22 }}>{customers.length}</strong>
            </div>
          </div>

          {feedback && (
            <div
              style={{
                background: 'var(--caramel-soft)',
                color: 'var(--espresso)',
                padding: '9px 14px',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              {feedback}
            </div>
          )}

          {/* Admin Tabs */}
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`brand-pill ${tab === 'products' ? 'active' : ''}`}
                onClick={() => setTab('products')}
              >
                <Package size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
                Products ({products.length})
              </button>
              <button
                type="button"
                className={`brand-pill ${tab === 'orders' ? 'active' : ''}`}
                onClick={() => setTab('orders')}
              >
                <ShoppingBag size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
                Orders ({orders.length})
              </button>
              <button
                type="button"
                className={`brand-pill ${tab === 'customers' ? 'active' : ''}`}
                onClick={() => setTab('customers')}
              >
                <Users size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
                Customers ({customers.length})
              </button>
              <button
                type="button"
                className={`brand-pill ${tab === 'inquiries' ? 'active' : ''}`}
                onClick={() => setTab('inquiries')}
              >
                <FileSpreadsheet size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
                Enquiries ({inquiries.length})
              </button>
              <button
                type="button"
                className={`brand-pill ${tab === 'password' ? 'active' : ''}`}
                onClick={() => {
                  setTab('password');
                  setFeedback('');
                }}
              >
                <KeyRound size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
                Change Password
              </button>
            </div>

            {tab === 'products' && (
              <button
                type="button"
                className="btn-primary-caramel"
                style={{ padding: '8px 16px', fontSize: 12.5 }}
                onClick={() => setShowAddForm((s) => !s)}
              >
                <Plus size={15} />
                {showAddForm ? 'Close Form' : 'Add New Electronics'}
              </button>
            )}
          </div>

          {/* Add Product Form */}
          {tab === 'products' && showAddForm && (
            <form onSubmit={handleCreateProduct} className="form-card" style={{ marginBottom: 16 }}>
              <h4 style={{ margin: '0 0 12px' }}>Add Electronics Product</h4>
              <div className="form-grid-2">
                <div className="field-group">
                  <label>Product Title *</label>
                  <input
                    required
                    className="field-input"
                    placeholder="e.g. LG 43-inch 4K Smart TV"
                    value={newProduct.title}
                    onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label>Brand *</label>
                  <input
                    required
                    className="field-input"
                    placeholder="e.g. LG / Innovex / Sony"
                    value={newProduct.brand}
                    onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field-group">
                  <label>Category *</label>
                  <select
                    className="field-input"
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  >
                    <option>Mega Combo Offers</option>
                    <option>LED &amp; 4K Smart TVs</option>
                    <option>Washing Machines</option>
                    <option>Refrigerators &amp; Mini Bars</option>
                  </select>
                </div>
                <div className="field-group">
                  <label>Selling Price (LKR) *</label>
                  <input
                    required
                    type="number"
                    className="field-input"
                    placeholder="145000"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field-group">
                  <label>Choose Studio Image</label>
                  <select
                    className="field-input"
                    value={newProduct.imageUrl}
                    onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                  >
                    {PRESET_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field-group">
                  <label>Or Custom Image URL</label>
                  <input
                    className="field-input"
                    value={newProduct.imageUrl}
                    onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
                  />
                </div>
              </div>

              <div className="field-group">
                <label>Description</label>
                <textarea
                  rows={2}
                  className="field-input"
                  placeholder="Key product specifications..."
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                />
              </div>

              <button type="submit" className="btn-primary-caramel">
                Save Product to Storefront
              </button>
            </form>
          )}

          {/* Products Table */}
          {tab === 'products' && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Brand</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Flash Deal</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img
                            src={p.images?.[0]}
                            alt={p.title}
                            style={{ width: 42, height: 42, borderRadius: 8, objectFit: 'cover' }}
                          />
                          <span style={{ fontWeight: 600 }}>{p.title}</span>
                        </div>
                      </td>
                      <td>{p.brand}</td>
                      <td>{p.category}</td>
                      <td style={{ fontWeight: 700 }}>{formatLKR(p.price)}</td>
                      <td>{p.stock}</td>
                      <td>
                        <button
                          type="button"
                          className={`brand-pill ${p.isFlashDeal ? 'active' : ''}`}
                          onClick={() => handleToggleFlashDeal(p)}
                        >
                          <Zap size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} />
                          {p.isFlashDeal ? 'Active' : 'Off'}
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="icon-close-btn"
                          title="Delete Product"
                          onClick={() => handleDeleteProduct(p._id)}
                        >
                          <Trash2 size={15} color="#B42318" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Orders Table */}
          {tab === 'orders' && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingData ? (
                    <tr>
                      <td colSpan={6}>Loading orders...</td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan={6}>No orders placed yet.</td>
                    </tr>
                  ) : (
                    orders.map((ord) => (
                      <tr key={ord._id}>
                        <td style={{ fontWeight: 700 }}>{ord.orderNumber}</td>
                        <td>
                          <div>{ord.customer?.fullName}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>
                            {ord.customer?.phone} • {ord.customer?.city}
                          </div>
                        </td>
                        <td>{ord.items?.reduce((s, i) => s + i.quantity, 0)} pcs</td>
                        <td style={{ fontWeight: 700 }}>{formatLKR(ord.pricing?.total)}</td>
                        <td>
                          <span style={{ fontSize: 12 }}>
                            {ord.payment?.method} ({ord.payment?.status})
                          </span>
                        </td>
                        <td>
                          <select
                            className="sort-select"
                            value={ord.status}
                            onChange={(e) => handleOrderStatusChange(ord._id, e.target.value)}
                          >
                            <option value="placed">Placed</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Registered Customers Table */}
          {tab === 'customers' && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Signed Up</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.length === 0 ? (
                    <tr>
                      <td colSpan={4}>No registered customers yet.</td>
                    </tr>
                  ) : (
                    customers.map((c) => (
                      <tr key={c.id}>
                        <td style={{ fontWeight: 700 }}>{c.name}</td>
                        <td>{c.email}</td>
                        <td>{c.phone || '—'}</td>
                        <td>{c.createdAt ? new Date(c.createdAt).toLocaleDateString() : '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Inquiries Table */}
          {tab === 'inquiries' && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Buyer</th>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Message</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.length === 0 ? (
                    <tr>
                      <td colSpan={5}>No customer enquiries yet.</td>
                    </tr>
                  ) : (
                    inquiries.map((inq) => (
                      <tr key={inq._id}>
                        <td>
                          <strong>{inq.buyerName}</strong>
                          <div style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>
                            {inq.buyerPhone}
                          </div>
                        </td>
                        <td>{inq.productTitle}</td>
                        <td>{inq.quantity}</td>
                        <td style={{ maxWidth: 260 }}>{inq.message || '—'}</td>
                        <td>
                          <select
                            className="sort-select"
                            value={inq.status}
                            onChange={(e) => handleInquiryStatusChange(inq._id, e.target.value)}
                          >
                            <option value="new">New</option>
                            <option value="quoted">Quoted</option>
                            <option value="closed">Closed</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Admin Password Change */}
          {tab === 'password' && (
            <form
              onSubmit={handleChangePassword}
              className="form-card"
              style={{ maxWidth: 460, display: 'grid', gap: 14 }}
            >
              <div>
                <h4 style={{ margin: '0 0 4px', fontSize: 16 }}>Update Admin Login Password</h4>
                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--espresso-muted)' }}>
                  Enter your current password and set a new password (minimum 6 characters).
                </p>
              </div>

              <div className="form-field">
                <label>Current Password *</label>
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm((f) => ({ ...f, currentPassword: e.target.value }))
                  }
                  placeholder="Enter current password"
                />
              </div>

              <div className="form-field">
                <label>New Password *</label>
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm((f) => ({ ...f, newPassword: e.target.value }))
                  }
                  placeholder="At least 6 characters"
                />
              </div>

              <div className="form-field">
                <label>Confirm New Password *</label>
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm((f) => ({ ...f, confirmPassword: e.target.value }))
                  }
                  placeholder="Re-enter new password"
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn-secondary-ivory"
                  style={{ padding: '8px 12px', fontSize: 12.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  onClick={() => setShowPwd((v) => !v)}
                >
                  {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                  {showPwd ? 'Hide Passwords' : 'Show Passwords'}
                </button>

                <button
                  type="submit"
                  className="btn-primary-caramel"
                  disabled={pwdSaving}
                  style={{ padding: '10px 20px', fontSize: 13 }}
                >
                  <KeyRound size={14} />
                  {pwdSaving ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
