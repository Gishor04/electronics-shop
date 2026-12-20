import { useState } from 'react';
import { X, ShieldCheck, QrCode, Wrench, CheckCircle2, Search } from 'lucide-react';
import { api } from '../services/api';

export default function WarrantyVaultModal({ isOpen, onClose, products, currentUser }) {
  const [selectedSku, setSelectedSku] = useState(products[0]?.sku || 'YKP-REF-240I');
  const [orderLookup, setOrderLookup] = useState('');
  const [verifiedOrder, setVerifiedOrder] = useState(null);
  const [lookupError, setLookupError] = useState('');

  const [serviceForm, setServiceForm] = useState({
    buyerName: currentUser?.name || '',
    buyerPhone: currentUser?.phone || '',
    issue: '',
  });
  const [serviceSent, setServiceSent] = useState(false);

  if (!isOpen) return null;

  const activeProduct = products.find((p) => p.sku === selectedSku) || products[0];

  async function handleOrderVerify(e) {
    e.preventDefault();
    setLookupError('');
    setVerifiedOrder(null);
    if (!orderLookup.trim()) return;
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderLookup.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Order not found');
      setVerifiedOrder(data.order);
    } catch (err) {
      setLookupError(err.message);
    }
  }

  async function handleServiceSubmit(e) {
    e.preventDefault();
    try {
      await api.submitInquiry({
        productId: activeProduct?._id || null,
        productTitle: `[WARRANTY SERVICE] ${activeProduct?.title || selectedSku}`,
        buyerName: serviceForm.buyerName,
        buyerPhone: serviceForm.buyerPhone,
        buyerEmail: currentUser?.email || '',
        quantity: 1,
        message: `Service / Installation Request for SKU ${selectedSku}: ${serviceForm.issue}`,
      });
      setServiceSent(true);
    } catch {
      // handled softly
    }
  }

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 920 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={21} color="var(--caramel)" />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>
                YK Plaza Digital Warranty Vault &amp; Service Desk
              </div>
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                Paperless Digital E-Warranty Certificate + Instant Technician Booking
              </div>
            </div>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll-body">
          <div className="checkout-grid">
            {/* Left: Digital Warranty Certificate Card */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-card">
                <label style={{ fontSize: 12.5, fontWeight: 700, display: 'block', marginBottom: 6 }}>
                  Verify Order Number (Optional)
                </label>
                <form onSubmit={handleOrderVerify} style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="field-input"
                    style={{ flex: 1 }}
                    placeholder="e.g. YKP-384159-162"
                    value={orderLookup}
                    onChange={(e) => setOrderLookup(e.target.value)}
                  />
                  <button type="submit" className="btn-primary-caramel" style={{ padding: '9px 14px' }}>
                    <Search size={14} /> Verify
                  </button>
                </form>
                {lookupError && (
                  <div style={{ fontSize: 12, color: 'var(--danger)', marginTop: 6 }}>{lookupError}</div>
                )}
                {verifiedOrder && (
                  <div style={{ fontSize: 12.5, color: 'var(--success)', fontWeight: 600, marginTop: 6 }}>
                    Verified Order for {verifiedOrder.customer?.fullName} ({verifiedOrder.items?.length} item(s))
                  </div>
                )}

                <div className="field-group" style={{ marginTop: 12, marginBottom: 0 }}>
                  <label>Preview Product E-Warranty Certificate</label>
                  <select
                    className="field-input"
                    value={selectedSku}
                    onChange={(e) => setSelectedSku(e.target.value)}
                  >
                    {products.map((p) => (
                      <option key={p._id} value={p.sku}>
                        {p.sku} — {p.brand} {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Stylized Digital Certificate */}
              {activeProduct && (
                <div
                  style={{
                    background: 'linear-gradient(135deg, #121826 0%, #1E293B 100%)',
                    color: '#FFFFFF',
                    borderRadius: 16,
                    padding: 20,
                    border: '2px solid var(--gold)',
                    boxShadow: 'var(--shadow-md)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                    <div>
                      <div style={{ fontSize: 11, letterSpacing: '0.1em', color: '#F4B956', fontWeight: 700 }}>
                        YK PLAZA OFFICIAL E-WARRANTY
                      </div>
                      <div style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 20, fontWeight: 700 }}>
                        {activeProduct.brand} Authorized Coverage
                      </div>
                    </div>
                    <div style={{ background: '#FFFFFF', padding: 6, borderRadius: 8 }}>
                      <QrCode size={48} color="#121826" />
                    </div>
                  </div>

                  <div style={{ fontSize: 13.5, fontWeight: 600, marginBottom: 10 }}>
                    {activeProduct.title}
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 10,
                      fontSize: 12,
                      background: 'rgba(255,255,255,0.08)',
                      padding: 12,
                      borderRadius: 10,
                    }}
                  >
                    <div>
                      <span style={{ opacity: 0.72, display: 'block' }}>Model SKU</span>
                      <strong>{activeProduct.sku}</strong>
                    </div>
                    <div>
                      <span style={{ opacity: 0.72, display: 'block' }}>Coverage Plan</span>
                      <strong style={{ color: '#F4B956' }}>{activeProduct.warranty}</strong>
                    </div>
                    <div>
                      <span style={{ opacity: 0.72, display: 'block' }}>Authorized Center</span>
                      <strong>39 Stanley Rd, Jaffna</strong>
                    </div>
                    <div>
                      <span style={{ opacity: 0.72, display: 'block' }}>Service Hotline</span>
                      <strong>+94 70 304 3636</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Instant Technician / Installation Booking */}
            <div className="form-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <Wrench size={18} color="var(--caramel)" />
                <h3 style={{ margin: 0, fontSize: 16 }}>Book Installation or Warranty Service</h3>
              </div>

              {serviceSent ? (
                <div style={{ textAlign: 'center', padding: '24px 10px' }}>
                  <CheckCircle2 size={44} color="var(--success)" style={{ margin: '0 auto 10px' }} />
                  <h4 style={{ margin: '0 0 6px' }}>Technician Ticket Created!</h4>
                  <p style={{ fontSize: 13, color: 'var(--espresso-soft)', margin: '0 0 14px' }}>
                    YK Plaza Jaffna Service Desk will call <strong>{serviceForm.buyerPhone}</strong> to confirm your slot.
                  </p>
                  <button
                    type="button"
                    className="btn-outline-espresso"
                    onClick={() => setServiceSent(false)}
                  >
                    Book Another Ticket
                  </button>
                </div>
              ) : (
                <form onSubmit={handleServiceSubmit}>
                  <div className="field-group">
                    <label>Your Name *</label>
                    <input
                      required
                      className="field-input"
                      value={serviceForm.buyerName}
                      onChange={(e) => setServiceForm({ ...serviceForm, buyerName: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label>Phone / WhatsApp *</label>
                    <input
                      required
                      className="field-input"
                      placeholder="077 123 4567"
                      value={serviceForm.buyerPhone}
                      onChange={(e) => setServiceForm({ ...serviceForm, buyerPhone: e.target.value })}
                    />
                  </div>
                  <div className="field-group">
                    <label>Installation / Service Request *</label>
                    <textarea
                      required
                      rows={4}
                      className="field-input"
                      placeholder="e.g. Requesting AC wall installation in Nallur, or gas burner checkup..."
                      value={serviceForm.issue}
                      onChange={(e) => setServiceForm({ ...serviceForm, issue: e.target.value })}
                    />
                  </div>
                  <button type="submit" className="btn-primary-caramel" style={{ width: '100%' }}>
                    Submit Service Request
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
