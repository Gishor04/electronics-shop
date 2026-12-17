import { useEffect, useState } from 'react';
import { X, PackageCheck } from 'lucide-react';
import { api } from '../services/api';
import { formatLKR } from '../utils/format';

export default function MyOrdersModal({ isOpen, onClose, user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !user) return;
    setLoading(true);
    api
      .getMyOrders()
      .then((res) => setOrders(res.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [isOpen, user]);

  if (!isOpen) return null;

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <div className="modal-card" style={{ maxWidth: 740 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <PackageCheck size={20} color="#E05324" />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>My Orders — {user?.name}</div>
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                Track your YK Plaza electronics orders
              </div>
            </div>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll-body">
          {loading ? (
            <p>Loading your orders...</p>
          ) : orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 30, color: 'var(--espresso-muted)' }}>
              You haven’t placed any orders under this account yet.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {orders.map((ord) => (
                <div key={ord._id} className="form-card">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 8,
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <strong>Order {ord.orderNumber}</strong>
                    <span
                      style={{
                        background: 'var(--caramel-soft)',
                        color: 'var(--espresso)',
                        padding: '3px 10px',
                        borderRadius: 999,
                        fontSize: 12,
                        fontWeight: 700,
                        textTransform: 'capitalize',
                      }}
                    >
                      {ord.status}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--espresso-soft)', marginBottom: 8 }}>
                    {ord.items.map((i) => `${i.quantity}× ${i.title}`).join(', ')}
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 13,
                      borderTop: '1px solid var(--linen)',
                      paddingTop: 8,
                    }}
                  >
                    <span>Payment: {ord.payment?.method} ({ord.payment?.status})</span>
                    <strong>{formatLKR(ord.pricing?.total)}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
