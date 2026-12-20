import { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  Truck,
  Store,
  MessageCircle,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../services/api';
import { formatLKR, getTierUnitPrice } from '../utils/format';

const WHATSAPP_NUMBER = '94703043636';
const WHATSAPP_DISPLAY = '+94 70 304 3636';

function buildWhatsAppOrderText({
  orderNumber,
  customer,
  items,
  subtotal,
  shippingFee,
  total,
  bulkSavings,
}) {
  const customerName = customer.fullName.trim();
  const lines = [
    `*YK PLAZA ELECTRONICS — NEW BOOKING (${customerName})*`,
    `Order Ref: ${orderNumber || 'Pending'}`,
    '',
    '*Customer Details:*',
    `*Customer Name:* ${customerName}`,
    `*Phone / WhatsApp:* ${customer.phone.trim()}`,
  ];

  if (customer.email) {
    lines.push(`Email: ${customer.email}`);
  }
  if (customer.companyName) {
    lines.push(`Company / Shop: ${customer.companyName}`);
  }

  const deliveryLabel =
    customer.deliveryType === 'showroom_pickup'
      ? 'Showroom Pickup (39, Stanley Road, Jaffna)'
      : `Islandwide Delivery (${customer.city || 'Jaffna'})`;
  lines.push(`Fulfillment: ${deliveryLabel}`);

  if (customer.deliveryType !== 'showroom_pickup' && customer.address) {
    lines.push(
      `Address: ${customer.address}${customer.postalCode ? ` (${customer.postalCode})` : ''}`
    );
  }
  if (customer.notes) {
    lines.push(`Notes: ${customer.notes}`);
  }

  lines.push('', '*Ordered Items:*');
  items.forEach((item, idx) => {
    const title = item.title || item.product?.title || 'Product';
    const sku = item.sku || item.product?.sku || '';
    const skuTag = sku ? ` [${sku}]` : '';
    lines.push(
      `${idx + 1}. ${title}${skuTag} x ${item.quantity} @ ${formatLKR(item.unitPrice)} = ${formatLKR(
        item.lineTotal
      )}`
    );
  });

  lines.push('', '*Order Summary:*');
  lines.push(`Subtotal: ${formatLKR(subtotal)}`);
  if (bulkSavings > 0) {
    lines.push(`Bulk Tier Savings: -${formatLKR(bulkSavings)}`);
  }
  lines.push(`Delivery: ${shippingFee === 0 ? 'FREE' : formatLKR(shippingFee)}`);
  lines.push(`*Total Payable: ${formatLKR(total)}*`);
  lines.push('', 'Please confirm availability and dispatch timing. Thank you!');

  return lines.join('\n');
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  isQuickBook = false,
  onOrderComplete,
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

  useEffect(() => {
    if (currentUser) {
      setCustomer((prev) => ({
        ...prev,
        fullName: prev.fullName || currentUser.name || '',
        phone: prev.phone || currentUser.phone || '',
        email: prev.email || currentUser.email || '',
        companyName: prev.companyName || currentUser.companyName || '',
      }));
    }
  }, [currentUser]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [copied, setCopied] = useState(false);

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

  async function handleSubmitOrder(e) {
    e.preventDefault();
    setError('');

    if (!customer.fullName.trim() || customer.fullName.trim().length < 2) {
      setError('Please enter your name so your WhatsApp booking includes your name.');
      return;
    }

    if (!customer.phone.trim()) {
      setError('Please enter your mobile / WhatsApp number.');
      return;
    }

    if (customer.deliveryType === 'delivery' && !customer.address.trim()) {
      setError('Please enter your delivery address.');
      return;
    }

    setSubmitting(true);

    try {
      const preparedCustomer = {
        ...customer,
        address:
          customer.deliveryType === 'showroom_pickup'
            ? 'Showroom Pickup — 39, Stanley Road, Jaffna'
            : customer.address.trim(),
        city: customer.city?.trim() || 'Jaffna',
      };

      const payload = {
        customer: preparedCustomer,
        items: computedItems.map((item) => ({
          productId: item.product._id,
          quantity: item.quantity,
        })),
        paymentMethod: 'whatsapp_order',
      };

      const data = await api.createOrder(payload);
      const savedOrder = data.order || {};
      const savedPricing = savedOrder.pricing || {};
      const whatsappText = buildWhatsAppOrderText({
        orderNumber: savedOrder.orderNumber,
        customer: preparedCustomer,
        items: computedItems,
        subtotal: savedPricing.subtotal ?? subtotal,
        shippingFee: savedPricing.shippingFee ?? shippingFee,
        total: savedPricing.total ?? total,
        bulkSavings: savedPricing.bulkSavings ?? bulkSavings,
      });
      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        whatsappText
      )}`;

      setReceipt({
        order: savedOrder,
        whatsappUrl,
        whatsappText,
      });
      onOrderComplete(isQuickBook);

      // Open WhatsApp chat directly with pre-filled order message
      try {
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      } catch {
        // Popup blocker fallback handled via the confirmation screen link
      }
    } catch (err) {
      setError(err.message || 'Unable to place WhatsApp order right now.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyMessage() {
    if (!receipt?.whatsappText) return;
    try {
      await navigator.clipboard.writeText(receipt.whatsappText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  function handleResetAndClose() {
    setReceipt(null);
    setError('');
    setCopied(false);
    onClose();
  }

  return (
    <div className="modal-backdrop" onClick={handleResetAndClose}>
      <div
        className="modal-panel"
        style={{ width: 'min(920px, 100%)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: '#E6F7EE',
                color: '#16794B',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <MessageCircle size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 18 }}>
                {receipt
                  ? 'Order Saved & Ready on WhatsApp'
                  : `Confirm & Send Order via WhatsApp (${WHATSAPP_DISPLAY})`}
              </h3>
              <span style={{ fontSize: 12, color: 'var(--espresso-muted)' }}>
                No online payment required • Direct YK Plaza showroom confirmation on WhatsApp
              </span>
            </div>
          </div>

          <button type="button" className="icon-close-btn" onClick={handleResetAndClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {receipt ? (
            <div style={{ padding: '12px 6px' }}>
              <div style={{ textAlign: 'center', marginBottom: 18 }}>
                <CheckCircle2
                  size={54}
                  color="#16794B"
                  style={{ margin: '0 auto 10px' }}
                />
                <h2
                  style={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    margin: '0 0 6px',
                  }}
                >
                  Order Sent to YK Plaza WhatsApp!
                </h2>
                <p
                  style={{
                    color: 'var(--espresso-soft)',
                    maxWidth: 540,
                    margin: '0 auto',
                    fontSize: 13.5,
                  }}
                >
                  Order <strong>{receipt.order?.orderNumber}</strong> has been saved. Click below
                  if WhatsApp did not open automatically to send your order details to{' '}
                  <strong>{WHATSAPP_DISPLAY}</strong>.
                </p>
              </div>

              <div
                style={{
                  background: '#F4FAF6',
                  border: '1.5px solid #B5E4C9',
                  borderRadius: 16,
                  padding: 18,
                  maxWidth: 640,
                  margin: '0 auto 18px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 10,
                    paddingBottom: 12,
                    marginBottom: 12,
                    borderBottom: '1px solid #CBEBD7',
                    fontSize: 13.5,
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--espresso-muted)' }}>Order Ref: </span>
                    <strong>{receipt.order?.orderNumber}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--espresso-muted)' }}>Total: </span>
                    <strong style={{ color: '#16794B' }}>
                      {formatLKR(receipt.order?.pricing?.total ?? total)}
                    </strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--espresso-muted)' }}>WhatsApp: </span>
                    <strong>{WHATSAPP_DISPLAY}</strong>
                  </div>
                </div>

                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#16794B',
                    marginBottom: 6,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  WhatsApp Message Preview
                </div>
                <pre
                  style={{
                    margin: 0,
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'inherit',
                    fontSize: 12.5,
                    lineHeight: 1.5,
                    color: '#1D293D',
                    background: '#FFFFFF',
                    border: '1px solid #DCEFE3',
                    borderRadius: 10,
                    padding: 12,
                    maxHeight: 210,
                    overflowY: 'auto',
                  }}
                >
                  {receipt.whatsappText}
                </pre>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                }}
              >
                <a
                  href={receipt.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    background: '#16794B',
                    color: '#FFFFFF',
                    padding: '11px 22px',
                    borderRadius: 999,
                    fontWeight: 700,
                    fontSize: 13.5,
                    textDecoration: 'none',
                  }}
                >
                  <MessageCircle size={17} />
                  Open WhatsApp Chat ({WHATSAPP_DISPLAY})
                  <ExternalLink size={14} />
                </a>

                <button
                  type="button"
                  className="btn-outline-espresso"
                  style={{ width: 'auto', padding: '10px 18px' }}
                  onClick={handleCopyMessage}
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? 'Copied!' : 'Copy Order Message'}
                </button>

                <button
                  type="button"
                  className="btn-primary-caramel"
                  onClick={handleResetAndClose}
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitOrder}>
              <div className="checkout-grid">
                {/* Left Column: Customer & Delivery Info */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div
                    style={{
                      background: '#F2FBF6',
                      border: '1.5px solid #B6E3C9',
                      borderRadius: 12,
                      padding: 14,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                    }}
                  >
                    <MessageCircle
                      size={20}
                      color="#16794B"
                      style={{ flexShrink: 0, marginTop: 2 }}
                    />
                    <div style={{ fontSize: 13, color: '#143D29', lineHeight: 1.5 }}>
                      <strong>Direct WhatsApp Ordering Enabled:</strong> No card or online payment
                      needed. Enter your details below and click confirm to send your complete order
                      directly to <strong>YK Plaza WhatsApp ({WHATSAPP_DISPLAY})</strong>.
                    </div>
                  </div>

                  <div>
                    <h4 style={{ margin: '0 0 10px', fontSize: 15 }}>
                      1. Fulfillment &amp; Contact Information
                    </h4>
                    <div className="delivery-toggle" style={{ marginBottom: 12 }}>
                      <button
                        type="button"
                        className={`delivery-pill ${
                          customer.deliveryType === 'delivery' ? 'active' : ''
                        }`}
                        onClick={() =>
                          setCustomer((c) => ({ ...c, deliveryType: 'delivery' }))
                        }
                      >
                        <Truck size={15} /> Islandwide Delivery
                      </button>
                      <button
                        type="button"
                        className={`delivery-pill ${
                          customer.deliveryType === 'showroom_pickup' ? 'active' : ''
                        }`}
                        onClick={() =>
                          setCustomer((c) => ({ ...c, deliveryType: 'showroom_pickup' }))
                        }
                      >
                        <Store size={15} /> Jaffna Showroom Pickup
                      </button>
                    </div>

                    <div className="form-grid-2">
                      <div className="form-field">
                        <label>Customer Full Name * (Sent in WhatsApp Booking)</label>
                        <input
                          required
                          placeholder="e.g. K. Sutharsan"
                          value={customer.fullName}
                          onChange={(e) =>
                            setCustomer((c) => ({ ...c, fullName: e.target.value }))
                          }
                        />
                      </div>
                      <div className="form-field">
                        <label>Your Mobile / WhatsApp Number *</label>
                        <input
                          required
                          placeholder="077 123 4567"
                          value={customer.phone}
                          onChange={(e) =>
                            setCustomer((c) => ({ ...c, phone: e.target.value }))
                          }
                        />
                      </div>
                      <div className="form-field">
                        <label>Email Address</label>
                        <input
                          type="email"
                          placeholder="buyer@company.lk"
                          value={customer.email}
                          onChange={(e) =>
                            setCustomer((c) => ({ ...c, email: e.target.value }))
                          }
                        />
                      </div>
                      <div className="form-field">
                        <label>Company / Shop Name (Optional)</label>
                        <input
                          placeholder="Retailer or home buyer"
                          value={customer.companyName}
                          onChange={(e) =>
                            setCustomer((c) => ({ ...c, companyName: e.target.value }))
                          }
                        />
                      </div>
                    </div>

                    {customer.deliveryType === 'delivery' ? (
                      <div className="form-grid-2" style={{ marginTop: 10 }}>
                        <div className="form-field" style={{ gridColumn: '1 / -1' }}>
                          <label>Delivery Address *</label>
                          <input
                            required
                            placeholder="Street address, landmark"
                            value={customer.address}
                            onChange={(e) =>
                              setCustomer((c) => ({ ...c, address: e.target.value }))
                            }
                          />
                        </div>
                        <div className="form-field">
                          <label>City / District</label>
                          <input
                            value={customer.city}
                            onChange={(e) =>
                              setCustomer((c) => ({ ...c, city: e.target.value }))
                            }
                          />
                        </div>
                        <div className="form-field">
                          <label>Order Notes (Optional)</label>
                          <input
                            placeholder="Preferred delivery time or warranty request"
                            value={customer.notes}
                            onChange={(e) =>
                              setCustomer((c) => ({ ...c, notes: e.target.value }))
                            }
                          />
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{
                          marginTop: 10,
                          padding: '11px 13px',
                          background: 'var(--ivory-deep)',
                          borderRadius: 10,
                          fontSize: 13,
                        }}
                      >
                        <strong>Pickup Point:</strong> YK Plaza Head Showroom — 39, Stanley Road,
                        Jaffna (+94 70 304 3636). Zero shipping fee.
                        <div className="form-field" style={{ marginTop: 10 }}>
                          <label>Pickup Notes (Optional)</label>
                          <input
                            placeholder="Preferred pickup branch or time"
                            value={customer.notes}
                            onChange={(e) =>
                              setCustomer((c) => ({ ...c, notes: e.target.value }))
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Order Summary */}
                <div className="summary-card" style={{ height: 'fit-content' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: 15 }}>Order Summary</h4>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      maxHeight: 240,
                      overflowY: 'auto',
                      marginBottom: 12,
                    }}
                  >
                    {computedItems.map((item) => (
                      <div
                        key={item.product._id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 8,
                          fontSize: 13,
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600 }}>{item.product.title}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--espresso-muted)' }}>
                            {item.quantity} × {formatLKR(item.unitPrice)}
                          </div>
                        </div>
                        <strong>{formatLKR(item.lineTotal)}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="summary-line">
                    <span>Items Subtotal</span>
                    <strong>{formatLKR(subtotal)}</strong>
                  </div>
                  {bulkSavings > 0 && (
                    <div className="summary-line" style={{ color: '#2E7D32' }}>
                      <span>Bulk Tier Savings</span>
                      <strong>-{formatLKR(bulkSavings)}</strong>
                    </div>
                  )}
                  <div className="summary-line">
                    <span>Shipping</span>
                    <strong>{shippingFee === 0 ? 'FREE' : formatLKR(shippingFee)}</strong>
                  </div>
                  <div className="summary-total">
                    <span>Total Estimate</span>
                    <span>{formatLKR(total)}</span>
                  </div>

                  <div
                    style={{
                      marginTop: 10,
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: '#F4FAF6',
                      border: '1px solid #C8EAD5',
                      fontSize: 11.5,
                      color: '#16794B',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <ShieldCheck size={14} style={{ flexShrink: 0 }} />
                    <span>Pay at showroom or on delivery after WhatsApp confirmation</span>
                  </div>

                  {error && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: 8,
                        background: '#FEE2E2',
                        color: '#991B1B',
                        borderRadius: 8,
                        fontSize: 12.5,
                      }}
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || cartItems.length === 0}
                    style={{
                      width: '100%',
                      marginTop: 14,
                      padding: '12px 18px',
                      borderRadius: 999,
                      border: 'none',
                      background: '#16794B',
                      color: '#FFFFFF',
                      fontWeight: 700,
                      fontSize: 13.5,
                      cursor: submitting || cartItems.length === 0 ? 'not-allowed' : 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                    }}
                  >
                    <MessageCircle size={17} />
                    {submitting ? 'Saving Order...' : 'Confirm & Send Order on WhatsApp'}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
