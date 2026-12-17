import { useState } from 'react';
import {
  X,
  CreditCard,
  QrCode,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Sparkles,
  Truck,
  Store,
} from 'lucide-react';
import { api } from '../services/api';
import { formatLKR, getTierUnitPrice } from '../utils/format';

const PAYMENT_METHODS = [
  {
    id: 'card_gateway',
    label: 'Credit / Debit Card',
    sub: 'Visa, Mastercard, Amex',
    icon: CreditCard,
  },
  {
    id: 'qr_upi',
    label: 'LankaQR / Mobile Pay',
    sub: 'Scan & pay instant UI',
    icon: QrCode,
  },
  {
    id: 'bank_transfer',
    label: 'Online Bank Transfer',
    sub: 'BOC, Commercial, Sampath',
    icon: Landmark,
  },
  {
    id: 'trade_assurance',
    label: 'Trade Assurance / COD',
    sub: 'Pay on delivery / pickup',
    icon: ShieldCheck,
  },
];

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  onOrderComplete,
  paymentMode,
  currentUser,
}) {
  const [customer, setCustomer] = useState({
    fullName: currentUser?.name || '',
    phone: currentUser?.phone || '',
    email: currentUser?.email || '',
    companyName: currentUser?.companyName || '',
    deliveryType: 'delivery',
    address: '',
    city: 'Jaffna',
    postalCode: '',
    notes: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('card_gateway');
  const [cardForm, setCardForm] = useState({
    holderName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  if (!isOpen) return null;

  let subtotal = 0;
  let retailTotal = 0;
  const computedItems = cartItems.map((item) => {
    const unitPrice = getTierUnitPrice(item.product, item.quantity);
    const lineTotal = unitPrice * item.quantity;
    subtotal += lineTotal;
    retailTotal += item.product.price * item.quantity;
    return { ...item, unitPrice, lineTotal };
  });

  const bulkSavings = Math.max(0, retailTotal - subtotal);
  const shippingFee =
    customer.deliveryType === 'showroom_pickup' || subtotal >= 75000 ? 0 : 1250;
  const total = subtotal + shippingFee;

  const formattedCardPreview =
    cardForm.cardNumber.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim() ||
    '4532  ••••  ••••  8842';

  async function handleSubmitOrder(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        customer: {
          ...customer,
          address:
            customer.deliveryType === 'showroom_pickup'
              ? 'Pickup at YK Plaza Showroom, 39 Stanley Road, Jaffna'
              : customer.address,
        },
        items: cartItems.map((i) => ({
          productId: i.product._id,
          quantity: i.quantity,
        })),
        paymentMethod,
        cardLast4: cardForm.cardNumber.replace(/\D/g, '').slice(-4),
      };

      const res = await api.createOrder(payload);
      setReceipt(res);
      onOrderComplete();
    } catch (err) {
      setError(err.message || 'Could not submit order. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleCloseModal() {
    setReceipt(null);
    setError('');
    onClose();
  }

  return (
    <div className="overlay-backdrop" onClick={handleCloseModal}>
      <div className="modal-card" style={{ maxWidth: 1020 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Lock size={18} color="#9C7650" />
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>
                {receipt ? 'Order & Payment Design Receipt' : 'YK Plaza Secure Checkout'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                {paymentMode === 'live'
                  ? 'Live Payment Gateway Connected'
                  : 'Payment UI Design Preview • Ready for Payment API URL Integration'}
              </div>
            </div>
          </div>
          <button type="button" className="icon-close-btn" onClick={handleCloseModal}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-scroll-body">
          {receipt ? (
            <div style={{ maxWidth: 680, margin: '8px auto', textAlign: 'center' }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: 'var(--success-bg)',
                  color: 'var(--success)',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 14px',
                }}
              >
                <CheckCircle2 size={34} />
              </div>

              <h2
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: 26,
                  margin: '0 0 8px',
                }}
              >
                Order Placed &amp; Saved!
              </h2>
              <p style={{ color: 'var(--espresso-soft)', margin: '0 0 18px', fontSize: 14 }}>
                Order Reference: <strong>{receipt.order.orderNumber}</strong>
              </p>

              <div className="form-card" style={{ textAlign: 'left', marginBottom: 16 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingBottom: 10,
                    marginBottom: 12,
                    borderBottom: '1px solid var(--linen)',
                    flexWrap: 'wrap',
                    gap: 8,
                  }}
                >
                  <span style={{ fontWeight: 700, fontSize: 14 }}>Payment Gateway Status</span>
                  <span
                    style={{
                      background: 'var(--caramel-soft)',
                      color: 'var(--espresso)',
                      padding: '4px 10px',
                      borderRadius: 999,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {receipt.paymentSession?.mode === 'live'
                      ? 'Live Gateway Session'
                      : 'Design Preview Mode'}
                  </span>
                </div>

                <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--espresso-soft)' }}>
                  {receipt.paymentSession?.message}
                </p>

                <div style={{ fontSize: 13, display: 'grid', gap: 6 }}>
                  <div>
                    <strong>Method Selected:</strong> {receipt.order.payment.method}
                  </div>
                  <div>
                    <strong>Gateway Reference:</strong> {receipt.order.payment.gatewayReference}
                  </div>
                  <div>
                    <strong>Total Amount:</strong> {formatLKR(receipt.order.pricing.total)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn-primary-caramel"
                onClick={handleCloseModal}
              >
                Continue Shopping at YK Plaza
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitOrder} className="checkout-grid">
              {/* Left Column: Customer + Payment UI Design */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Delivery Information */}
                <div className="form-card">
                  <h3 style={{ margin: '0 0 12px', fontSize: 16 }}>1. Buyer &amp; Delivery Details</h3>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                    <button
                      type="button"
                      className={`payment-tab ${customer.deliveryType === 'delivery' ? 'active' : ''}`}
                      onClick={() => setCustomer((c) => ({ ...c, deliveryType: 'delivery' }))}
                    >
                      <Truck size={18} color="#9C7650" />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>Islandwide Delivery</div>
                        <div style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>
                          Free over Rs. 75,000
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      className={`payment-tab ${
                        customer.deliveryType === 'showroom_pickup' ? 'active' : ''
                      }`}
                      onClick={() =>
                        setCustomer((c) => ({ ...c, deliveryType: 'showroom_pickup' }))
                      }
                    >
                      <Store size={18} color="#9C7650" />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13 }}>Showroom Pickup</div>
                        <div style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>
                          39 Stanley Rd, Jaffna
                        </div>
                      </div>
                    </button>
                  </div>

                  <div className="form-grid-2">
                    <div className="field-group">
                      <label>Full Name *</label>
                      <input
                        required
                        className="field-input"
                        placeholder="e.g. Gishor Kumar"
                        value={customer.fullName}
                        onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                      />
                    </div>
                    <div className="field-group">
                      <label>Phone / WhatsApp *</label>
                      <input
                        required
                        className="field-input"
                        placeholder="077 123 4567"
                        value={customer.phone}
                        onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-grid-2">
                    <div className="field-group">
                      <label>Email (for Invoice)</label>
                      <input
                        type="email"
                        className="field-input"
                        placeholder="buyer@example.com"
                        value={customer.email}
                        onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                      />
                    </div>
                    <div className="field-group">
                      <label>Shop / Company (Optional)</label>
                      <input
                        className="field-input"
                        placeholder="For wholesale tax invoice"
                        value={customer.companyName}
                        onChange={(e) => setCustomer({ ...customer, companyName: e.target.value })}
                      />
                    </div>
                  </div>

                  {customer.deliveryType === 'delivery' && (
                    <div className="form-grid-2">
                      <div className="field-group">
                        <label>Street Address *</label>
                        <input
                          required
                          className="field-input"
                          placeholder="No. 14, Hospital Road"
                          value={customer.address}
                          onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                        />
                      </div>
                      <div className="field-group">
                        <label>City / District *</label>
                        <input
                          required
                          className="field-input"
                          placeholder="Jaffna / Colombo / Kandy"
                          value={customer.city}
                          onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Payment UI Design Section */}
                <div className="form-card">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 12,
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <h3 style={{ margin: 0, fontSize: 16 }}>2. Payment Method Design</h3>
                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        background: 'var(--caramel-soft)',
                        color: 'var(--espresso)',
                        padding: '4px 10px',
                        borderRadius: 999,
                      }}
                    >
                      UI Design Preview • Plug API URL Later
                    </span>
                  </div>

                  <div className="payment-tabs">
                    {PAYMENT_METHODS.map((pm) => {
                      const Icon = pm.icon;
                      return (
                        <button
                          key={pm.id}
                          type="button"
                          className={`payment-tab ${paymentMethod === pm.id ? 'active' : ''}`}
                          onClick={() => setPaymentMethod(pm.id)}
                        >
                          <Icon size={18} color="#9C7650" />
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13 }}>{pm.label}</div>
                            <div style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>
                              {pm.sub}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Card Design UI */}
                  {paymentMethod === 'card_gateway' && (
                    <div>
                      <div className="virtual-card-preview">
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 18,
                          }}
                        >
                          <span style={{ fontSize: 12, letterSpacing: '0.08em', opacity: 0.85 }}>
                            YK PLAZA TRADE PAY
                          </span>
                          <CreditCard size={22} color="#DFBD96" />
                        </div>
                        <div
                          style={{
                            fontSize: 19,
                            letterSpacing: '0.14em',
                            fontWeight: 700,
                            marginBottom: 16,
                          }}
                        >
                          {formattedCardPreview}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: 12,
                            opacity: 0.9,
                          }}
                        >
                          <span>{cardForm.holderName || 'CARDHOLDER NAME'}</span>
                          <span>{cardForm.expiry || 'MM/YY'}</span>
                        </div>
                      </div>

                      <div className="field-group">
                        <label>Cardholder Name (Preview Design)</label>
                        <input
                          className="field-input"
                          placeholder="Name on Card"
                          value={cardForm.holderName}
                          onChange={(e) =>
                            setCardForm({ ...cardForm, holderName: e.target.value })
                          }
                        />
                      </div>

                      <div className="field-group">
                        <label>Card Number (Demo UI — No Real Charge)</label>
                        <input
                          className="field-input"
                          placeholder="4532 0000 0000 8842"
                          maxLength={19}
                          value={cardForm.cardNumber}
                          onChange={(e) =>
                            setCardForm({ ...cardForm, cardNumber: e.target.value })
                          }
                        />
                      </div>

                      <div className="form-grid-2">
                        <div className="field-group">
                          <label>Expiry Date</label>
                          <input
                            className="field-input"
                            placeholder="08/29"
                            maxLength={5}
                            value={cardForm.expiry}
                            onChange={(e) => setCardForm({ ...cardForm, expiry: e.target.value })}
                          />
                        </div>
                        <div className="field-group">
                          <label>Security Code (CVV)</label>
                          <input
                            className="field-input"
                            placeholder="123"
                            maxLength={4}
                            type="password"
                            value={cardForm.cvv}
                            onChange={(e) => setCardForm({ ...cardForm, cvv: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* LankaQR / Mobile Pay Design */}
                  {paymentMethod === 'qr_upi' && (
                    <div
                      style={{
                        background: 'var(--linen-light)',
                        borderRadius: 12,
                        padding: 18,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 18,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div
                        style={{
                          width: 112,
                          height: 112,
                          background: '#FFFFFF',
                          borderRadius: 12,
                          border: '2px solid var(--espresso)',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        <QrCode size={76} color="#3B2A20" />
                      </div>
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 4 }}>
                          LankaQR / Instant Wallet Scan (Design Preview)
                        </div>
                        <p style={{ margin: '0 0 8px', fontSize: 12.5, color: 'var(--espresso-soft)' }}>
                          When your Payment Gateway API URL is connected, this QR code will bind dynamically
                          to the live transaction session for <strong>{formatLKR(total)}</strong>.
                        </p>
                        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--caramel-hover)' }}>
                          Merchant: YK PLAZA JAFFNA
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Bank Transfer Design */}
                  {paymentMethod === 'bank_transfer' && (
                    <div
                      style={{
                        background: 'var(--linen-light)',
                        borderRadius: 12,
                        padding: 16,
                        fontSize: 13,
                        display: 'grid',
                        gap: 6,
                      }}
                    >
                      <div style={{ fontWeight: 700 }}>YK Plaza Direct Settlement Account (Preview)</div>
                      <div>Bank: Commercial Bank of Ceylon • Jaffna Branch</div>
                      <div>Account Name: YK Plaza Electronics (Pvt) Ltd</div>
                      <div>Reference: Use your phone number or generated Order ID</div>
                    </div>
                  )}

                  {/* Trade Assurance / COD */}
                  {paymentMethod === 'trade_assurance' && (
                    <div
                      style={{
                        background: 'var(--linen-light)',
                        borderRadius: 12,
                        padding: 16,
                        fontSize: 13,
                      }}
                    >
                      <strong>YK Trade Assurance Protection:</strong> Reserve your order now and pay upon
                      showroom inspection or doorstep delivery.
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Order Summary */}
              <div className="form-card" style={{ position: 'sticky', top: 10 }}>
                <h3 style={{ margin: '0 0 14px', fontSize: 16 }}>Order Summary</h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
                  {computedItems.map(({ product, quantity, lineTotal }) => (
                    <div
                      key={product._id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 10,
                        fontSize: 13,
                        paddingBottom: 8,
                        borderBottom: '1px solid var(--linen)',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600 }}>{product.title}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>
                          Qty: {quantity} {product.unit}(s)
                        </div>
                      </div>
                      <strong style={{ whiteSpace: 'nowrap' }}>{formatLKR(lineTotal)}</strong>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gap: 8, fontSize: 13.5, marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--espresso-muted)' }}>Items Subtotal</span>
                    <span>{formatLKR(subtotal)}</span>
                  </div>

                  {bulkSavings > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        color: 'var(--success)',
                        fontWeight: 700,
                      }}
                    >
                      <span>Wholesale Tier Savings</span>
                      <span>-{formatLKR(bulkSavings)}</span>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--espresso-muted)' }}>Delivery Fee</span>
                    <span>{shippingFee === 0 ? 'FREE' : formatLKR(shippingFee)}</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      paddingTop: 10,
                      borderTop: '2px solid var(--linen)',
                      fontSize: 17,
                      fontWeight: 800,
                    }}
                  >
                    <span>Total Payable</span>
                    <span>{formatLKR(total)}</span>
                  </div>
                </div>

                {error && (
                  <div
                    style={{
                      background: '#FCEAE8',
                      color: 'var(--danger)',
                      padding: '8px 12px',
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
                  style={{ width: '100%', padding: '13px 18px', fontSize: 14.5 }}
                  disabled={submitting}
                >
                  <Sparkles size={16} />
                  {submitting ? 'Processing Order...' : 'Complete Order (Payment Design)'}
                </button>

                <p
                  style={{
                    margin: '10px 0 0',
                    fontSize: 11.5,
                    color: 'var(--espresso-muted)',
                    textAlign: 'center',
                  }}
                >
                  Saves order to MongoDB &amp; prepares payment payload in{' '}
                  <code>backend/services/paymentGateway.js</code>.
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
