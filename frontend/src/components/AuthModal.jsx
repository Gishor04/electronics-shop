import { useEffect, useState } from 'react';
import { X, User, LogIn, UserPlus } from 'lucide-react';
import { api } from '../services/api';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  companyName: '',
  password: '',
};

export default function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setMode('login');
      setForm(EMPTY_FORM);
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let data;
      if (mode === 'register') {
        data = await api.register(form);
      } else {
        data = await api.login({
          email: form.email,
          password: form.password,
        });
      }
      localStorage.setItem('ykp_token', data.token);
      setForm(EMPTY_FORM);
      setMode('login');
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
      <div className="modal-card" style={{ maxWidth: 460 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <User size={20} color="var(--caramel)" />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>
                {mode === 'register' ? 'Create Account' : 'Sign In to YK Plaza'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                YK Plaza Electronics • Customer &amp; Member Access
              </div>
            </div>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll-body">
          <div className="portal-switch">
            <button
              type="button"
              className={`portal-tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
              }}
            >
              <LogIn size={15} />
              Sign In
            </button>
            <button
              type="button"
              className={`portal-tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
              }}
            >
              <UserPlus size={15} />
              New Customer
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="field-group">
                  <label>Full Name *</label>
                  <input
                    required
                    className="field-input"
                    placeholder="e.g. K. Sutharsan"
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
                placeholder="you@example.com"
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
              {mode === 'register' ? (
                <>
                  <UserPlus size={16} />
                  {loading ? 'Creating Account...' : 'Create Customer Account'}
                </>
              ) : (
                <>
                  <LogIn size={16} />
                  {loading ? 'Signing In...' : 'Sign In'}
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
