import { X, Scale, MessageCircle, Trash2 } from 'lucide-react';
import { formatLKR } from '../utils/format';

export default function CompareProfitModal({
  isOpen,
  onClose,
  products,
  compareIds,
  onRemoveCompare,
  onAddCompare,
  onBookNow,
}) {
  if (!isOpen) return null;

  const selectedProducts =
    compareIds.length > 0
      ? products.filter((p) => compareIds.includes(p._id))
      : products.slice(0, 3);

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 1080 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Scale size={20} color="var(--caramel)" />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>
                Side-by-Side Spec Comparator
              </div>
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                Compare appliances directly by price, stock &amp; specifications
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
          <div className="admin-table-wrap">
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
                  <td><strong>Price</strong></td>
                  {selectedProducts.map((p) => (
                    <td key={p._id} style={{ fontWeight: 800, fontSize: 15, color: 'var(--caramel)' }}>
                      {formatLKR(p.price)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Stock</strong></td>
                  {selectedProducts.map((p) => (
                    <td key={p._id} style={{ fontWeight: 700, color: p.stock > 0 ? '#16794B' : '#B91C1C' }}>
                      {p.stock > 0 ? `${p.stock} In Stock` : 'Check Showroom'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Warranty</strong></td>
                  {selectedProducts.map((p) => (
                    <td key={p._id}>{p.warranty || 'Warranty Available'}</td>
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
        </div>
      </div>
    </div>
  );
}
