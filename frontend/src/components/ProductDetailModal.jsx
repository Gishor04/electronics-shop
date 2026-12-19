import { useState } from 'react';
import {
  X,
  ShoppingCart,
  ShieldCheck,
  CheckCircle2,
  Star,
  MapPin,
  FileSpreadsheet,
  Truck,
  MessageCircle,
} from 'lucide-react';
import { formatLKR, getTierUnitPrice } from '../utils/format';

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onBookNow,
  onOpenRfq,
}) {
  const [quantity, setQuantity] = useState(product?.moq || 1);

  if (!product) return null;

  const activeUnitPrice = getTierUnitPrice(product, quantity);
  const lineTotal = activeUnitPrice * quantity;
  const retailSavings = Math.max(0, (product.price - activeUnitPrice) * quantity);

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="brand-label">{product.brand}</span>
            <span style={{ margin: '0 8px', color: 'var(--linen)' }}>|</span>
            <span style={{ fontSize: 12.5, color: 'var(--espresso-muted)' }}>
              SKU: {product.sku}
            </span>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll-body">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: 24,
            }}
          >
            {/* Left Image + Supplier Card */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  background: '#FFFFFF',
                  border: '1px solid var(--linen)',
                  borderRadius: 16,
                  padding: 24,
                  height: 290,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <img
                  src={product.images?.[0] || '/images/products/refrigerator.jpg'}
                  alt={product.title}
                  style={{ maxHeight: 240, objectFit: 'contain' }}
                />
              </div>

              <div className="form-card" style={{ background: 'var(--linen-light)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <ShieldCheck size={17} color="#9C7650" />
                  <strong style={{ fontSize: 14 }}>{product.supplier?.name || 'YK Plaza Direct'}</strong>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--espresso-soft)', display: 'grid', gap: 4 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={13} /> {product.supplier?.location || '39 Stanley Road, Jaffna'}
                  </span>
                  <span>
                    {product.supplier?.yearsInBusiness || 15} Yrs Showroom • Response Rate:{' '}
                    <strong>{product.supplier?.responseRate || '99.1%'}</strong>
                  </span>
                  <span>Warranty: {product.warranty}</span>
                </div>
              </div>
            </div>

            {/* Right Details, Alibaba Bulk Tiers & Specs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <h2
                  style={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: 23,
                    margin: '0 0 8px',
                    lineHeight: 1.25,
                  }}
                >
                  {product.title}
                </h2>
                <div style={{ display: 'flex', gap: 14, alignItems: 'center', fontSize: 13 }}>
                  <span className="rating-pill">
                    <Star size={14} fill="#9C7650" color="#9C7650" />
                    {product.rating.toFixed(1)} ({product.reviewCount} reviews)
                  </span>
                  <span style={{ color: 'var(--espresso-muted)' }}>{product.soldCount} orders</span>
                  <span style={{ color: 'var(--success)', fontWeight: 600 }}>
                    {product.stock} in stock
                  </span>
                </div>
              </div>

              {/* Alibaba Tiered Pricing Grid */}
              {product.priceTiers && product.priceTiers.length > 0 && (
                <div
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--linen)',
                    borderRadius: 12,
                    padding: 12,
                  }}
                >
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: 'var(--espresso-muted)',
                      marginBottom: 8,
                    }}
                  >
                    Wholesale &amp; Retail Tier Pricing (Click tier to apply)
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${product.priceTiers.length}, 1fr)`,
                      gap: 8,
                    }}
                  >
                    {product.priceTiers.map((tier, idx) => {
                      const isActive =
                        quantity >= tier.minQty &&
                        (tier.maxQty === null || quantity <= tier.maxQty);
                      const label = tier.maxQty
                        ? `${tier.minQty}–${tier.maxQty} ${product.unit}s`
                        : `${tier.minQty}+ ${product.unit}s`;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setQuantity(tier.minQty)}
                          style={{
                            border: isActive
                              ? '2px solid var(--caramel)'
                              : '1px solid var(--linen)',
                            background: isActive ? 'var(--caramel-soft)' : 'var(--ivory)',
                            borderRadius: 10,
                            padding: '10px 8px',
                            cursor: 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <div style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>{label}</div>
                          <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--espresso)' }}>
                            {formatLKR(tier.unitPrice)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--espresso-soft)' }}>
                {product.description}
              </p>

              {/* Highlights */}
              {product.highlights && product.highlights.length > 0 && (
                <div style={{ display: 'grid', gap: 5 }}>
                  {product.highlights.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: 13,
                        color: 'var(--espresso)',
                      }}
                    >
                      <CheckCircle2 size={15} color="#9C7650" style={{ flexShrink: 0 }} />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Quantity & Total Box */}
              <div
                style={{
                  background: 'var(--linen-light)',
                  borderRadius: 12,
                  padding: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontSize: 12, color: 'var(--espresso-muted)', marginBottom: 4 }}>
                    Select Quantity ({product.unit}s)
                  </div>
                  <div className="qty-stepper">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    >
                      -
                    </button>
                    <span>{quantity}</span>
                    <button type="button" onClick={() => setQuantity((q) => q + 1)}>
                      +
                    </button>
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                    Unit: {formatLKR(activeUnitPrice)}
                  </div>
                  <div style={{ fontSize: 21, fontWeight: 800, color: 'var(--espresso)' }}>
                    {formatLKR(lineTotal)}
                  </div>
                  {retailSavings > 0 && (
                    <div style={{ fontSize: 11.5, color: 'var(--success)', fontWeight: 700 }}>
                      Bulk tier applied! Saving {formatLKR(retailSavings)}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => {
                    onBookNow(product, quantity);
                    onClose();
                  }}
                  style={{
                    background: '#16794B',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: 999,
                    padding: '11px 18px',
                    fontWeight: 700,
                    fontSize: 13.5,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                  }}
                >
                  <MessageCircle size={16} />
                  Book Now ({quantity}) via WhatsApp
                </button>
                <button
                  type="button"
                  className="btn-primary-caramel"
                  onClick={() => {
                    onAddToCart(product, quantity);
                    onClose();
                  }}
                >
                  <ShoppingCart size={16} />
                  Add {quantity} to Cart
                </button>
              </div>
              <button
                type="button"
                className="btn-outline-espresso"
                onClick={() => {
                  onClose();
                  onOpenRfq(product);
                }}
              >
                <FileSpreadsheet size={16} />
                Request Bulk Quote (RFQ)
              </button>

              {/* Specs Table */}
              {product.specs && product.specs.length > 0 && (
                <div style={{ marginTop: 4 }}>
                  <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 8 }}>
                    Technical Specifications
                  </div>
                  <div
                    style={{
                      border: '1px solid var(--linen)',
                      borderRadius: 10,
                      overflow: 'hidden',
                      background: 'var(--surface)',
                    }}
                  >
                    {product.specs.map((spec, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '140px 1fr',
                          padding: '8px 12px',
                          fontSize: 12.5,
                          borderBottom:
                            idx < product.specs.length - 1 ? '1px solid var(--linen)' : 'none',
                        }}
                      >
                        <span style={{ color: 'var(--espresso-muted)', fontWeight: 600 }}>
                          {spec.label}
                        </span>
                        <span style={{ color: 'var(--espresso)', fontWeight: 500 }}>
                          {spec.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12,
                  color: 'var(--espresso-muted)',
                }}
              >
                <Truck size={14} color="#9C7650" />
                <span>Free delivery on orders above Rs. 75,000 or free Jaffna showroom pickup.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
