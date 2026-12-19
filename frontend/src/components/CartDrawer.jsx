import { X, Trash2, ShoppingBag, ArrowRight, Sparkles, Truck } from 'lucide-react';
import { formatLKR, getTierUnitPrice } from '../utils/format';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQty,
  onRemoveItem,
  onProceedCheckout,
}) {
  if (!isOpen) return null;

  let subtotal = 0;
  let retailTotal = 0;

  const enrichedItems = cartItems.map((item) => {
    const unitPrice = getTierUnitPrice(item.product, item.quantity);
    const lineTotal = unitPrice * item.quantity;
    subtotal += lineTotal;
    retailTotal += item.product.price * item.quantity;
    return {
      ...item,
      unitPrice,
      lineTotal,
      tierApplied: unitPrice < item.product.price,
    };
  });

  const bulkSavings = Math.max(0, retailTotal - subtotal);
  const freeShippingThreshold = 75000;
  const remainingForFree = Math.max(0, freeShippingThreshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShoppingBag size={20} color="#9C7650" />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>Your Sourcing Cart</div>
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                {cartItems.reduce((sum, i) => sum + i.quantity, 0)} item(s) • Bulk tiers auto-apply
              </div>
            </div>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close cart">
            <X size={18} />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {cartItems.length > 0 && (
          <div
            style={{
              background: 'var(--linen-light)',
              padding: '10px 22px',
              borderBottom: '1px solid var(--linen)',
              fontSize: 12.5,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <Truck size={14} color="#9C7650" />
              {remainingForFree === 0 ? (
                <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                  Unlocked FREE Islandwide Delivery!
                </span>
              ) : (
                <span>
                  Add <strong>{formatLKR(remainingForFree)}</strong> more for free delivery
                </span>
              )}
            </div>
            <div
              style={{
                height: 6,
                background: 'var(--linen)',
                borderRadius: 999,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: '100%',
                  background: 'var(--caramel)',
                  transition: 'width 0.25s ease',
                }}
              />
            </div>
          </div>
        )}

        {/* Cart Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {enrichedItems.length === 0 ? (
            <div
              style={{
                margin: 'auto 0',
                textAlign: 'center',
                padding: '40px 20px',
                color: 'var(--espresso-muted)',
              }}
            >
              <ShoppingBag size={42} color="#9C7650" style={{ margin: '0 auto 12px' }} />
              <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--espresso)', marginBottom: 6 }}>
                Your cart is empty
              </div>
              <p style={{ fontSize: 13.5, margin: 0 }}>
                Add refrigerators, gas cookers, mixer grinders, or speakers to see bulk tier pricing.
              </p>
            </div>
          ) : (
            enrichedItems.map(({ product, quantity, unitPrice, lineTotal, tierApplied }) => (
              <div
                key={product._id}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--linen)',
                  borderRadius: 12,
                  padding: 12,
                  display: 'grid',
                  gridTemplateColumns: '72px 1fr',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    background: 'var(--ivory)',
                    borderRadius: 10,
                    padding: 6,
                    height: 72,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <img
                    src={product.images?.[0] || '/images/products/refrigerator.jpg'}
                    alt={product.title}
                    style={{ maxHeight: 58, objectFit: 'contain' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5, lineHeight: 1.3 }}>
                      {product.title}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(product._id)}
                      aria-label="Remove item"
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--espresso-muted)',
                        cursor: 'pointer',
                        padding: 2,
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                    <span style={{ fontWeight: 600, color: 'var(--espresso-soft)' }}>
                      {formatLKR(unitPrice)} / {product.unit}
                    </span>
                    {tierApplied && (
                      <span
                        style={{
                          background: 'var(--success-bg)',
                          color: 'var(--success)',
                          fontWeight: 700,
                          padding: '1px 7px',
                          borderRadius: 999,
                          fontSize: 11,
                        }}
                      >
                        Bulk Tier
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginTop: 2,
                    }}
                  >
                    <div className="qty-stepper">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product._id, quantity - 1)}
                      >
                        -
                      </button>
                      <span>{quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(product._id, quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <strong style={{ fontSize: 14.5 }}>{formatLKR(lineTotal)}</strong>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals */}
        {enrichedItems.length > 0 && (
          <div
            style={{
              background: 'var(--surface)',
              borderTop: '1px solid var(--linen)',
              padding: 18,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            {bulkSavings > 0 && (
              <div
                style={{
                  background: 'var(--success-bg)',
                  color: 'var(--success)',
                  padding: '7px 12px',
                  borderRadius: 8,
                  fontSize: 12.5,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Sparkles size={14} />
                Wholesale Tier Savings: {formatLKR(bulkSavings)}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
              <span style={{ color: 'var(--espresso-muted)' }}>Subtotal</span>
              <strong style={{ fontSize: 18 }}>{formatLKR(subtotal)}</strong>
            </div>

            <button
              type="button"
              className="btn-primary-caramel"
              style={{
                width: '100%',
                padding: '13px 20px',
                fontSize: 14.5,
                background: '#16794B',
                color: '#FFFFFF',
              }}
              onClick={onProceedCheckout}
            >
              Order Now via WhatsApp
              <ArrowRight size={17} />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
