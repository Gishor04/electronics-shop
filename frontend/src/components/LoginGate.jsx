import { useState } from 'react';
import {
  User,
  Shield,
  LogIn,
  UserPlus,
  Sparkles,
  ShieldCheck,
  MapPin,
  PhoneCall,
  Palette,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';
import { api } from '../services/api';

export default function LoginGate({ onAuthSuccess, theme, onChangeTheme }) {
  const [portal, setPortal] = useState('customer'); // 'customer' | 'admin'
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
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--ivory)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Bar */}
      <div className="top-bar">
        <div className="container top-bar-inner">
          <div className="top-bar-left">
            <span className="top-bar-pill">
              <MapPin size={13} className="top-bar-accent" />
              <strong>YK Plaza Showroom:</strong> 39, Stanley Road, Jaffna
            </span>
            <span className="top-bar-pill">
              <PhoneCall size={13} className="top-bar-accent" />
              Hotline: 021 222 3536
            </span>
          </div>
          <div className="top-bar-right">
            <div className="theme-switcher" title="Switch Colour Theme">
              <Palette size={12} color="#F4B956" style={{ marginLeft: 4 }} />
              {[
                { id: 'vibrant', label: 'YK Signature' },
                { id: 'midnight', label: 'Midnight Gold' },
                { id: 'espresso', label: 'Ivory Espresso' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`theme-dot-btn ${theme === t.id ? 'active' : ''}`}
                  onClick={() => onChangeTheme(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Centered Split Auth Gate */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '28px 18px',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 1040,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            background: 'var(--surface)',
            border: '1px solid var(--linen)',
            borderRadius: 24,
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          {/* Left Showroom Brand Showcase */}
          <div
            style={{
              position: 'relative',
              background: 'var(--hero-bg)',
              color: '#FFFFFF',
              padding: '36px 32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: 460,
            }}
          >
            <img
              src="/images/yk-plaza-storefront.jpg"
              alt="YK Plaza Showroom"
              className="hero-bg-photo"
              style={{ opacity: 0.25 }}
            />
            <div className="hero-gradient" />

            <div style={{ position: 'relative', zIndex: 2 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
                <div className="brand-mark" style={{ width: 62, height: 62 }}>
                  <img src="/images/yk-plaza-logo.jpg" alt="YK Plaza Logo" />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: "'Playfair Display', Georgia, serif",
                      fontSize: 26,
                      fontWeight: 700,
                      lineHeight: 1.1,
                    }}
                  >
                    YK PLAZA
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      color: 'var(--hero-accent)',
                      fontWeight: 700,
                    }}
                  >
                    Jaffna • Chavakachcheri • Nelliyadi
                  </div>
                </div>
              </div>

              <div className="hero-eyebrow" style={{ marginBottom: 14 }}>
                <ShieldCheck size={14} />
                Member &amp; Partner Access Portal
              </div>

              <h1
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: 'clamp(26px, 3vw, 34px)',
                  lineHeight: 1.18,
                  margin: '0 0 12px',
                }}
              >
                Sign in to Enter the YK Plaza Marketplace
              </h1>
              <p
                style={{
                  margin: 0,
                  fontSize: 14,
                  color: 'rgba(248, 250, 252, 0.85)',
                  lineHeight: 1.6,
                }}
              >
                Choose <strong>Customer Login</strong> to browse electronics, unlock bulk wholesale
                tiers, add to cart, and checkout — or choose <strong>Admin Login</strong> to manage
                inventory, orders, and bulk quote requests.
              </p>
            </div>

            <div
              style={{
                position: 'relative',
                zIndex: 2,
                display: 'grid',
                gap: 10,
                borderTop: '1px solid rgba(255,255,255,0.16)',
                paddingTop: 18,
                marginTop: 22,
                fontSize: 13,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <ShoppingBag size={16} color="#F4B956" />
                <span>
                  <strong>Customer Portal:</strong> Retail + Alibaba-style bulk tiers &amp; cart
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Shield size={16} color="#F4B956" />
                <span>
                  <strong>Admin Portal:</strong> Add/Edit products, track orders &amp; RFQs
                </span>
              </div>
            </div>
          </div>

          {/* Right Login / Register Form */}
          <div style={{ padding: '34px 32px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--caramel)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Step 1 • Select Portal
              </div>
              <h2
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: 24,
                  margin: '4px 0 0',
                  color: 'var(--espresso)',
                }}
              >
                {portal === 'admin' ? 'Admin Sign In' : mode === 'register' ? 'Create Customer Account' : 'Customer Sign In'}
              </h2>
            </div>

            {/* Customer vs Admin Portal Switch */}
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
              <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                <button
                  type="button"
                  className={`brand-pill ${mode === 'login' ? 'active' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                >
                  Existing Customer
                </button>
                <button
                  type="button"
                  className={`brand-pill ${mode === 'register' ? 'active' : ''}`}
                  style={{ flex: 1 }}
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                >
                  New Customer Sign Up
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
                      <label>Shop / Company (Optional)</label>
                      <input
                        className="field-input"
                        placeholder="Optional"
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
                  placeholder={portal === 'admin' ? 'admin@ykplaza.lk' : 'customer@ykplaza.lk'}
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
                  placeholder="Enter password"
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
                style={{ width: '100%', padding: '12px 18px', fontSize: 14 }}
                disabled={loading}
              >
                {portal === 'customer' && mode === 'register' ? (
                  <>
                    <UserPlus size={16} />
                    {loading ? 'Creating Account...' : 'Sign Up & Enter Storefront'}
                  </>
                ) : (
                  <>
                    <LogIn size={16} />
                    {loading
                      ? 'Verifying...'
                      : portal === 'admin'
                      ? 'Enter Admin Dashboard'
                      : 'Enter Electronics Storefront'}
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>

            {/* Quick 1-Click Demo Access */}
            <div
              style={{
                marginTop: 18,
                background: 'var(--linen-light)',
                border: '1px solid var(--linen)',
                borderRadius: 12,
                padding: 13,
                fontSize: 12,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontWeight: 700,
                  marginBottom: 8,
                }}
              >
                <Sparkles size={14} color="var(--caramel)" />
                Quick Demo Accounts (1-Click Fill)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  type="button"
                  className="btn-outline-espresso"
                  style={{ padding: '7px 10px', fontSize: 12 }}
                  onClick={() => fillDemo('customer')}
                >
                  Fill Customer Demo
                </button>
                <button
                  type="button"
                  className="btn-outline-espresso"
                  style={{ padding: '7px 10px', fontSize: 12 }}
                  onClick={() => fillDemo('admin')}
                >
                  Fill Admin Demo
                </button>
              </div>
              <div style={{ marginTop: 8, color: 'var(--espresso-muted)', fontSize: 11.5 }}>
                Customer: <code>customer@ykplaza.lk</code> / <code>Customer@123</code>
                <br />
                Admin: <code>admin@ykplaza.lk</code> / <code>Admin@123</code>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
