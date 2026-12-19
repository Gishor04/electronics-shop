import { useState } from 'react';
import { X, Scale, TrendingUp, MessageCircle, Star, Trash2 } from 'lucide-react';
import { formatLKR, getLowestTierPrice, getTierUnitPrice } from '../utils/format';

export default function CompareProfitModal({
  isOpen,
  onClose,
  products,
  compareIds,
  onRemoveCompare,
  onAddCompare,
  onBookNow,
}) {
  const [dealerProductId, setDealerProductId] = useState('');
  const [dealerQty, setDealerQty] = useState(10);
  const [markupPct, setMarkupPct] = useState(18);

  if (!isOpen) return null;

  const selectedProducts =
    compareIds.length > 0
      ? products.filter((p) => compareIds.includes(p._id))
      : products.slice(0, 3);

  const profitProduct =
    products.find((p) => p._id === dealerProductId) || selectedProducts[0] || products[0];

  const wholesaleUnit = profitProduct ? getTierUnitPrice(profitProduct, dealerQty) : 0;
  const resaleUnit = Math.round(wholesaleUnit * (1 + markupPct / 100));
  const unitProfit = resaleUnit - wholesaleUnit;
  const totalInvestment = wholesaleUnit * dealerQty;
  const totalNetProfit = unitProfit * dealerQty;

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 1080 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Scale size={20} color="var(--caramel)" />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>
                Side-by-Side Spec Comparator &amp; Dealer Profit Simulator
              </div>
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                Compare appliances directly &amp; calculate wholesale resale profit margins
              </div>
            </div>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll-body">
          {/* Add Product to Compare Picker */}
          {compareIds.length < 3 && products.length > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 14,
                flexWrap: 'wrap',
              }}
            >
              <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--espresso-muted)' }}>
                Add product to compare ({compareIds.length}/3):
              </span>
              <select
                className="sort-select"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    onAddCompare(e.target.value);
                    e.target.value = '';
                  }
                }}
              >
                <option value="" disabled>
                  + Select an appliance...
                </option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.brand} — {p.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Side-by-Side Table */}
          <div className="admin-table-wrap" style={{ marginBottom: 20 }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: 150 }}>Feature</th>
                  {selectedProducts.map((p) => (
                    <th key={p._id} style={{ minWidth: 210 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>{p.brand}</span>
                        {compareIds.includes(p._id) && (
                          <button
                            type="button"
                            onClick={() => onRemoveCompare(p._id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
                            title="Remove from compare"
                          >
                            <Trash2 size={14} color="#B42318" />
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Product</strong></td>
                  {selectedProducts.map((p) => (
                    <td key={p._id}>
                      <img
                        src={p.images?.[0]}
                        alt={p.title}
                        style={{ width: 110, height: 82, objectFit: 'cover', borderRadius: 8, marginBottom: 6 }}
                      />
                      <div style={{ fontWeight: 700, fontSize: 13 }}>{p.title}</div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Single Unit Price</strong></td>
                  {selectedProducts.map((p) => (
                    <td key={p._id} style={{ fontWeight: 800, fontSize: 15, color: 'var(--caramel)' }}>
                      {formatLKR(p.price)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Lowest Bulk Tier</strong></td>
                  {selectedProducts.map((p) => (
                    <td key={p._id} style={{ fontWeight: 700, color: 'var(--success)' }}>
                      {formatLKR(getLowestTierPrice(p))} / {p.unit}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Warranty</strong></td>
                  {selectedProducts.map((p) => (
                    <td key={p._id}>{p.warranty}</td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Rating &amp; Sold</strong></td>
                  {selectedProducts.map((p) => (
                    <td key={p._id}>
                      <span className="rating-pill">
                        <Star size={13} fill="var(--gold)" color="var(--gold)" />
                        {p.rating.toFixed(1)} • {p.soldCount} sold
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Key Specs</strong></td>
                  {selectedProducts.map((p) => (
                    <td key={p._id}>
                      <div style={{ display: 'grid', gap: 3, fontSize: 12 }}>
                        {(p.specs || []).slice(0, 3).map((s, idx) => (
                          <div key={idx}>
                            <strong>{s.label}:</strong> {s.value}
                          </div>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Action</strong></td>
                  {selectedProducts.map((p) => (
                    <td key={p._id}>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onBookNow(p, 1);
                        }}
                        style={{
                          width: '100%',
                          background: '#16794B',
                          color: '#FFFFFF',
                          border: 'none',
                          borderRadius: 999,
                          padding: '8px 12px',
                          fontSize: 12.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                        }}
                      >
                        <MessageCircle size={14} /> Book Now
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {/* Unique Reseller / Dealer Profit Calculator */}
          {profitProduct && (
            <div className="form-card" style={{ background: 'var(--linen-light)', borderColor: 'var(--caramel)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <TrendingUp size={18} color="var(--caramel)" />
                <h3 style={{ margin: 0, fontSize: 16 }}>
                  Shop Dealer &amp; Reseller Bulk Profit Estimator
                </h3>
              </div>

              <div className="form-grid-2" style={{ marginBottom: 12 }}>
                <div className="field-group" style={{ marginBottom: 0 }}>
                  <label>Select Product for Wholesale Lot</label>
                  <select
                    className="field-input"
                    value={profitProduct._id}
                    onChange={(e) => setDealerProductId(e.target.value)}
                  >
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.brand} — {p.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-grid-2">
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label>Order Quantity ({dealerQty} units)</label>
                    <input
                      type="number"
                      min="1"
                      className="field-input"
                      value={dealerQty}
                      onChange={(e) => setDealerQty(Math.max(1, Number(e.target.value) || 1))}
                    />
                  </div>
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label>Resale Markup ({markupPct}%)</label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      className="field-input"
                      value={markupPct}
                      onChange={(e) => setMarkupPct(Math.max(1, Number(e.target.value) || 1))}
                    />
                  </div>
                </div>
              </div>

              <div className="admin-stats-grid" style={{ marginBottom: 12 }}>
                <div className="admin-stat-box">
                  <div style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>Your Bulk Unit Cost</div>
                  <strong style={{ fontSize: 17 }}>{formatLKR(wholesaleUnit)}</strong>
                </div>
                <div className="admin-stat-box">
                  <div style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>Suggested Retail Price</div>
                  <strong style={{ fontSize: 17 }}>{formatLKR(resaleUnit)}</strong>
                </div>
                <div className="admin-stat-box">
                  <div style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>Batch Capital</div>
                  <strong style={{ fontSize: 17 }}>{formatLKR(totalInvestment)}</strong>
                </div>
                <div className="admin-stat-box" style={{ background: 'var(--success-bg)', borderColor: 'var(--success)' }}>
                  <div style={{ fontSize: 11.5, color: 'var(--success)', fontWeight: 700 }}>Estimated Net Profit</div>
                  <strong style={{ fontSize: 18, color: 'var(--success)' }}>{formatLKR(totalNetProfit)}</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookNow(profitProduct, dealerQty);
                }}
                style={{
                  background: '#16794B',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: 999,
                  padding: '10px 18px',
                  fontSize: 13.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                }}
              >
                <MessageCircle size={15} />
                Book Wholesale Lot ({dealerQty} × {profitProduct.brand}) at {formatLKR(wholesaleUnit)}/unit
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
