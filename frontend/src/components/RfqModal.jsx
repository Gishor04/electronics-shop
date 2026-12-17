import { useState } from 'react';
import { X, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';

export default function RfqModal({ isOpen, onClose, initialProduct }) {
  const [form, setForm] = useState({
    productTitle: initialProduct?.title || '',
    buyerName: '',
    buyerPhone: '',
    buyerEmail: '',
    companyName: '',
    quantity: 10,
    targetUnitPrice: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.submitInquiry({
        productId: initialProduct?._id || null,
        ...form,
        productTitle: form.productTitle || initialProduct?.title || 'Bulk Electronics Order',
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Failed to submit quote request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 580 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileSpreadsheet size={19} color="#9C7650" />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>Request Wholesale Quotation (RFQ)</div>
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                Direct dealer pricing from YK Plaza Jaffna
              </div>
            </div>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll-body">
          {submitted ? (
            <div style={{ textAlign: 'center', padding: '20px 10px' }}>
              <CheckCircle2 size={46} color="#2F6B48" style={{ margin: '0 auto 10px' }} />
              <h3 style={{ margin: '0 0 8px' }}>Quote Request Received!</h3>
              <p style={{ fontSize: 13.5, color: 'var(--espresso-soft)', margin: '0 0 18px' }}>
                Our YK Plaza wholesale desk will contact you on <strong>{form.buyerPhone}</strong>{' '}
                with tiered carton pricing.
              </p>
              <button type="button" className="btn-primary-caramel" onClick={onClose}>
                Back to Marketplace
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="field-group">
                <label>Product / Appliance Name *</label>
                <input
                  required
                  className="field-input"
                  placeholder="e.g. Innovex 240L Refrigerator or Rinnai Gas Stoves"
                  value={form.productTitle || initialProduct?.title || ''}
                  onChange={(e) => setForm({ ...form, productTitle: e.target.value })}
                />
              </div>

              <div className="form-grid-2">
                <div className="field-group">
                  <label>Your Name *</label>
                  <input
                    required
                    className="field-input"
                    placeholder="Full name"
                    value={form.buyerName}
                    onChange={(e) => setForm({ ...form, buyerName: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label>Phone / WhatsApp *</label>
                  <input
                    required
                    className="field-input"
                    placeholder="077 123 4567"
                    value={form.buyerPhone}
                    onChange={(e) => setForm({ ...form, buyerPhone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field-group">
                  <label>Required Quantity *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    className="field-input"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label>Target Unit Price (LKR)</label>
                  <input
                    type="number"
                    className="field-input"
                    placeholder="Optional"
                    value={form.targetUnitPrice}
                    onChange={(e) => setForm({ ...form, targetUnitPrice: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field-group">
                  <label>Shop / Company Name</label>
                  <input
                    className="field-input"
                    placeholder="Optional"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  />
                </div>
                <div className="field-group">
                  <label>Email</label>
                  <input
                    type="email"
                    className="field-input"
                    placeholder="Optional"
                    value={form.buyerEmail}
                    onChange={(e) => setForm({ ...form, buyerEmail: e.target.value })}
                  />
                </div>
              </div>

              <div className="field-group">
                <label>Delivery Location &amp; Notes</label>
                <textarea
                  rows={3}
                  className="field-input"
                  placeholder="Tell us your delivery district, preferred brands, or warranty requirements..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>

              {error && (
                <div style={{ color: 'var(--danger)', fontSize: 12.5, marginBottom: 10 }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn-primary-caramel"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                {submitting ? 'Sending Quote Request...' : 'Send Bulk Quote Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
