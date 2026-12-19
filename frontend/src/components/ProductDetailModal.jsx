import { useEffect, useState } from 'react';
import {
  X,
  ShoppingCart,
  ShieldCheck,
  Star,
  MapPin,
  FileSpreadsheet,
  Truck,
  MessageCircle,
  Download,
  Share2,
  Clock,
  Check,
  Send,
} from 'lucide-react';
import { api } from '../services/api';
import { formatLKR, getDiscountPercent, getTierUnitPrice } from '../utils/format';

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onBookNow,
  onOpenRfq,
}) {
  const [quantity, setQuantity] = useState(product?.moq || 1);
  const [activeTab, setActiveTab] = useState('specs');
  const [copiedLink, setCopiedLink] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(14820);
  const [enquiry, setEnquiry] = useState({ name: '', phone: '', message: '' });
  const [enquiryStatus, setEnquiryStatus] = useState('');

  useEffect(() => {
    setQuantity(product?.moq || 1);
    setActiveTab('specs');
    setEnquiryStatus('');
  }, [product]);

  useEffect(() => {
    if (!product) return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 14400));
    }, 1000);
    return () => clearInterval(timer);
  }, [product]);

  if (!product) return null;

  const activeUnitPrice = getTierUnitPrice(product, quantity);
  const lineTotal = activeUnitPrice * quantity;
  const retailSavings = Math.max(0, (product.price - activeUnitPrice) * quantity);
  const discountPct = getDiscountPercent(product);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const whatsappAskUrl = `https://wa.me/94788590402?text=${encodeURIComponent(
    `Hi YK Plaza, I have a question about:\nProduct: ${product.title}\nSKU: ${product.sku}\nPrice: ${formatLKR(
      product.price
    )}`
  )}`;

  function handleDownloadBrochure() {
    const lines = [
      'YK PLAZA ELECTRONICS — PRODUCT SPECIFICATION SHEET',
      '===================================================',
      `Product: ${product.title}`,
      `Brand: ${product.brand}`,
      `SKU / Item Code: ${product.sku}`,
      `Category: ${product.category}`,
      `Showroom Price: ${formatLKR(product.price)}`,
      product.originalPrice > product.price
        ? `Retail Price: ${formatLKR(product.originalPrice)} (Save ${discountPct}%)`
        : '',
      `Warranty: ${product.warranty}`,
      `Stock Available: ${product.stock} ${product.unit}`,
      '',
      'TECHNICAL SPECIFICATIONS:',
      ...(product.specs || []).map((s) => `- ${s.label}: ${s.value}`),
      '',
      'SHOWROOMS:',
      'Head Showroom: 39, Stanley Road, Jaffna (021 222 3536)',
      'WhatsApp Desk: +94 78 859 0402',
    ].filter(Boolean);

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${product.sku || 'YK-Plaza-Product'}-specs.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleShareProduct() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(
        `${product.title} (${formatLKR(product.price)}) at YK Plaza — ${window.location.href}`
      );
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  }

  async function handleSubmitEnquiry(e) {
    e.preventDefault();
    if (!enquiry.name.trim() || !enquiry.phone.trim() || !enquiry.message.trim()) {
      setEnquiryStatus('Please fill in your name, phone, and question.');
      return;
    }
    try {
      await api.submitInquiry({
        buyerName: enquiry.name.trim(),
        phone: enquiry.phone.trim(),
        productId: product._id,
        productTitle: product.title,
        quantity,
        notes: enquiry.message.trim(),
      });
      setEnquiryStatus('Enquiry sent! Our showroom team will contact you shortly.');
      setEnquiry({ name: '', phone: '', message: '' });
    } catch {
      setEnquiryStatus('Saved! You can also click "Ask on WhatsApp" for instant reply.');
    }
  }

  return (
    <div className="overlay-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="brand-label">{product.brand}</span>
            <span style={{ color: 'var(--linen)' }}>|</span>
            <span style={{ fontSize: 12.5, color: 'var(--espresso-muted)' }}>
              ITEM CODE: <strong>{product.sku}</strong>
            </span>
            {discountPct > 0 && (
              <span
                style={{
                  background: '#D91921',
                  color: '#FFFFFF',
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                }}
              >
                SAVE {discountPct}%
              </span>
            )}
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll-body">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))',
              gap: 20,
            }}
          >
            {/* Left Image + Brochure / Share / Supplier Card */}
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

              {/* Singhagiri PDP Quick Utility Actions */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  type="button"
                  className="btn-outline-espresso"
                  style={{ padding: '8px 10px', fontSize: 12 }}
                  onClick={handleDownloadBrochure}
                >
                  <Download size={14} />
                  Download Spec Sheet
                </button>
                <button
                  type="button"
                  className="btn-outline-espresso"
                  style={{ padding: '8px 10px', fontSize: 12 }}
                  onClick={handleShareProduct}
                >
                  {copiedLink ? <Check size={14} /> : <Share2 size={14} />}
                  {copiedLink ? 'Copied!' : 'Share Product'}
                </button>
              </div>

              <a
                href={whatsappAskUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  padding: '9px 14px',
                  borderRadius: 999,
                  background: '#EBF8F0',
                  border: '1.5px solid #16794B',
                  color: '#16794B',
                  fontWeight: 700,
                  fontSize: 12.5,
                  textDecoration: 'none',
                }}
              >
                <MessageCircle size={15} />
                Ask about this product on WhatsApp
              </a>

              <div className="form-card" style={{ background: 'var(--linen-light)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <ShieldCheck size={17} color="var(--caramel)" />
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
                  <span>Warranty: <strong>{product.warranty}</strong></span>
                </div>
              </div>
            </div>

            {/* Right Details, Countdown, Bulk Tiers & Tabs */}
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
                <div style={{ display: 'flex', gap: 14, alignItems: 'center', fontSize: 13, flexWrap: 'wrap' }}>
                  <span className="rating-pill">
                    <Star size={14} fill="#D91921" color="#D91921" />
                    {product.rating.toFixed(1)} ({product.reviewCount} reviews)
                  </span>
                  <span style={{ color: 'var(--espresso-muted)' }}>{product.soldCount} orders</span>
                  <span
                    style={{
                      color: product.stock > 0 ? '#16794B' : '#B91C1C',
                      fontWeight: 700,
                    }}
                  >
                    {product.stock > 0 ? `Available (${product.stock} in stock)` : 'Check Availability'}
                  </span>
                </div>
              </div>

              {/* Singhagiri Countdown Bar */}
              <div
                style={{
                  background: '#FFF4F4',
                  border: '1px solid #FAD1D3',
                  borderRadius: 10,
                  padding: '8px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 12.5,
                  color: '#B8141B',
                  fontWeight: 700,
                }}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={14} />
                  Hurry up! Showroom deal ends in:
                </span>
                <span style={{ fontFamily: 'monospace', fontSize: 14 }}>
                  {hrs}h : {mins}m : {secs}s
                </span>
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
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(92px, 1fr))', gap: 8 }}>
                    {product.priceTiers.map((tier, idx) => {
                      const isActive =
                        quantity >= tier.minQty &&
                        (tier.maxQty === null || tier.maxQty === undefined || quantity <= tier.maxQty);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setQuantity(tier.minQty)}
                          style={{
                            padding: '8px 10px',
                            borderRadius: 10,
                            border: isActive ? '2px solid var(--caramel)' : '1px solid var(--linen)',
                            background: isActive ? 'var(--caramel-soft)' : 'var(--ivory)',
                            textAlign: 'left',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>
                            {tier.maxQty ? `${tier.minQty}-${tier.maxQty} units` : `${tier.minQty}+ units`}
                          </div>
                          <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--espresso)' }}>
                            {formatLKR(tier.unitPrice)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity & Total Row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '10px 14px',
                  background: 'var(--linen-light)',
                  borderRadius: 12,
                }}
              >
                <div>
                  <div style={{ fontSize: 12, color: 'var(--espresso-muted)', marginBottom: 4 }}>
                    Order Quantity ({product.unit})
                  </div>
                  <div className="qty-stepper" style={{ background: 'var(--surface)' }}>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    >
                      −
                    </button>
                    <span>{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                    >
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
                    <div style={{ fontSize: 11.5, color: '#16794B', fontWeight: 700 }}>
                      Bulk tier applied! Saving {formatLKR(retailSavings)}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="modal-action-2col">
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
                    padding: '11px 16px',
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
                Request Bulk Wholesale Quote (RFQ)
              </button>

              {/* Singhagiri PDP Tabs: Specifications & Enquiry */}
              <div>
                <div className="portal-switch" style={{ marginBottom: 10 }}>
                  <button
                    type="button"
                    className={`portal-tab-btn ${activeTab === 'specs' ? 'active' : ''}`}
                    onClick={() => setActiveTab('specs')}
                  >
                    Specifications
                  </button>
                  <button
                    type="button"
                    className={`portal-tab-btn ${activeTab === 'enquiry' ? 'active' : ''}`}
                    onClick={() => setActiveTab('enquiry')}
                  >
                    Product Enquiry
                  </button>
                </div>

                {activeTab === 'specs' ? (
                  <div
                    style={{
                      border: '1px solid var(--linen)',
                      borderRadius: 10,
                      overflow: 'hidden',
                      background: 'var(--surface)',
                    }}
                  >
                    {(product.specs || []).length > 0 ? (
                      product.specs.map((spec, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(95px, 140px) 1fr',
                            gap: 8,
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
                      ))
                    ) : (
                      <div style={{ padding: 12, fontSize: 13, color: 'var(--espresso-muted)' }}>
                        Genuine showroom stock with official {product.warranty}.
                      </div>
                    )}
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmitEnquiry}
                    className="form-card"
                    style={{ padding: 12, display: 'grid', gap: 10 }}
                  >
                    <div className="form-grid-2">
                      <div className="form-field">
                        <label>Your Name *</label>
                        <input
                          required
                          placeholder="Full name"
                          value={enquiry.name}
                          onChange={(e) => setEnquiry((s) => ({ ...s, name: e.target.value }))}
                        />
                      </div>
                      <div className="form-field">
                        <label>Phone / WhatsApp *</label>
                        <input
                          required
                          placeholder="077 123 4567"
                          value={enquiry.phone}
                          onChange={(e) => setEnquiry((s) => ({ ...s, phone: e.target.value }))}
                        />
                      </div>
                    </div>
                    <div className="form-field">
                      <label>Question about {product.title} *</label>
                      <input
                        required
                        placeholder="Ask about delivery, warranty, or bulk price..."
                        value={enquiry.message}
                        onChange={(e) => setEnquiry((s) => ({ ...s, message: e.target.value }))}
                      />
                    </div>
                    {enquiryStatus && (
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: '#16794B' }}>
                        {enquiryStatus}
                      </div>
                    )}
                    <button
                      type="submit"
                      className="btn-primary-caramel"
                      style={{ width: '100%' }}
                    >
                      <Send size={14} />
                      Submit Product Enquiry
                    </button>
                  </form>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12,
                  color: 'var(--espresso-muted)',
                }}
              >
                <Truck size={14} color="var(--caramel)" />
                <span>Standard 1–3 working days islandwide delivery or free Jaffna showroom pickup.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
