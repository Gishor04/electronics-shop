import { useState } from 'react';
import { X, User, Shield, LogIn, UserPlus, Sparkles } from 'lucide-react';
import { api } from '../services/api';

export default function AuthModal({ isOpen, onClose, initialPortal = 'customer', onAuthSuccess }) {
  const [portal, setPortal] = useState(initialPortal); // 'customer' | 'admin'
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    companyName: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  function fillDemo(type) {
    setError('');
    if (type === 'admin') {
      setPortal('admin');
      setMode('login');
      setForm((f) => ({ ...f, email: 'admin@ykplaza.lk', password: 'Admin@123' }));
    } else {
      setPortal('customer');
      setMode('login');
      setForm((f) => ({ ...f, email: 'customer@ykplaza.lk', password: 'Customer@123' }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let data;
      if (portal === 'customer' && mode === 'register') {
        data = await api.register(form);
      } else {
        data = await api.login({
          email: form.email,
          password: form.password,
          portalRole: portal,
        });
      }
      localStorage.setItem('ykp_token', data.token);
      onAuthSuccess(data.user);
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {portal === 'admin' ? (
              <Shield size={20} color="#E05324" />
            ) : (
              <User size={20} color="#E05324" />
            )}
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>
                {portal === 'admin' ? 'Admin Control Portal' : 'Customer Account'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                YK Plaza Electronics • Separate Customer &amp; Admin Access
              </div>
            </div>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll-body">
          {/* Role Switcher */}
          <div className="portal-switch">
            <button
              type="button"
              className={`portal-tab-btn ${portal === 'customer' ? 'active' : ''}`}
              onClick={() => {
                setPortal('customer');
                setError('');
              }}
            >
              <User size={15} />
              Customer Login
            </button>
            <button
              type="button"
              className={`portal-tab-btn ${portal === 'admin' ? 'active' : ''}`}
              onClick={() => {
                setPortal('admin');
                setMode('login');
                setError('');
              }}
            >
              <Shield size={15} />
              Admin Login
            </button>
          </div>

          {portal === 'customer' && (
            <div style={{ display: 'flex', gap: 10, marginBottom: 14, fontSize: 13 }}>
              <button
                type="button"
                className={`brand-pill ${mode === 'login' ? 'active' : ''}`}
                style={{ flex: 1 }}
                onClick={() => setMode('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`brand-pill ${mode === 'register' ? 'active' : ''}`}
                style={{ flex: 1 }}
                onClick={() => setMode('register')}
              >
                Create Account
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {portal === 'customer' && mode === 'register' && (
              <>
                <div className="field-group">
                  <label>Full Name *</label>
                  <input
                    required
                    className="field-input"
                    placeholder="e.g. Gishor Kumar"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-grid-2">
                  <div className="field-group">
                    <label>Phone / WhatsApp</label>
                    <input
                      className="field-input"
                      placeholder="077 123 4567"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label>Company (Optional)</label>
                    <input
                      className="field-input"
                      placeholder="Shop / Business"
                      value={form.companyName}
                      onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    />
                  </div>
                </div>
              </>
            )}

            <div className="field-group">
              <label>Email Address *</label>
              <input
                required
                type="email"
                className="field-input"
                placeholder={portal === 'admin' ? 'admin@ykplaza.lk' : 'you@example.com'}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="field-group">
              <label>Password *</label>
              <input
                required
                type="password"
                className="field-input"
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            {error && (
              <div
                style={{
                  background: '#FCEAE8',
                  color: 'var(--danger)',
                  padding: '9px 12px',
                  borderRadius: 8,
                  fontSize: 12.5,
                  marginBottom: 12,
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary-caramel"
              style={{ width: '100%', padding: '12px 18px' }}
              disabled={loading}
            >
              {mode === 'register' && portal === 'customer' ? (
                <>
                  <UserPlus size={16} />
                  {loading ? 'Creating Account...' : 'Create Customer Account'}
                </>
              ) : (
                <>
                  <LogIn size={16} />
                  {loading
                    ? 'Signing In...'
                    : portal === 'admin'
                    ? 'Sign In as Admin'
                    : 'Sign In as Customer'}
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials Box */}
          <div
            style={{
              marginTop: 16,
              background: 'var(--linen-light)',
              border: '1px solid var(--linen)',
              borderRadius: 12,
              padding: 12,
              fontSize: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 8 }}>
              <Sparkles size={14} color="#E05324" />
              Quick Demo Credentials (1-Click Fill)
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                type="button"
                className="btn-outline-espresso"
                style={{ padding: '7px 10px', fontSize: 12 }}
                onClick={() => fillDemo('customer')}
              >
                Demo Customer
              </button>
              <button
                type="button"
                className="btn-outline-espresso"
                style={{ padding: '7px 10px', fontSize: 12 }}
                onClick={() => fillDemo('admin')}
              >
                Demo Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
