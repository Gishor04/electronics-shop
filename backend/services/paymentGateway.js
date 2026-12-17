/**
 * Payment Gateway Integration Adapter
 * -----------------------------------
 * Currently operating in DESIGN PREVIEW mode when PAYMENT_API_URL is unset.
 *
 * When you obtain your Payment Gateway API URL (e.g. PayHere, Stripe, Razorpay,
 * or a custom bank gateway):
 *   1. Set PAYMENT_API_URL and PAYMENT_API_KEY in backend/.env
 *   2. Update the `fetch(gatewayUrl, ...)` payload mapping below to match your provider.
 */

export function getPaymentGatewayStatus() {
  const apiUrl = (process.env.PAYMENT_API_URL || '').trim();
  return {
    configured: Boolean(apiUrl),
    mode: apiUrl ? 'live' : 'design_preview',
    apiUrlPreview: apiUrl ? `${apiUrl.slice(0, 32)}...` : null,
  };
}

export async function createPaymentSession({ order, paymentMethod, returnUrl, cancelUrl }) {
  const apiUrl = (process.env.PAYMENT_API_URL || '').trim();
  const apiKey = (process.env.PAYMENT_API_KEY || '').trim();

  const requestPayload = {
    orderNumber: order.orderNumber,
    amount: order.pricing.total,
    currency: order.pricing.currency || 'LKR',
    paymentMethod,
    customer: {
      name: order.customer.fullName,
      phone: order.customer.phone,
      email: order.customer.email,
    },
    returnUrl: returnUrl || `${process.env.CLIENT_URL || 'http://localhost:5173'}/checkout/success`,
    cancelUrl: cancelUrl || `${process.env.CLIENT_URL || 'http://localhost:5173'}/checkout`,
  };

  if (!apiUrl) {
    return {
      mode: 'design_preview',
      configured: false,
      gatewayReference: `DESIGN-${order.orderNumber}`,
      checkoutUrl: null,
      payloadPreview: requestPayload,
      message:
        'Payment UI is running in Design Preview mode. Add PAYMENT_API_URL in backend/.env when ready to connect live checkout.',
    };
  }

  // Live Gateway Hook — ready for your external Payment API URL
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
    body: JSON.stringify(requestPayload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Payment gateway returned ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  return {
    mode: 'live',
    configured: true,
    gatewayReference: data.reference || data.sessionId || `LIVE-${order.orderNumber}`,
    checkoutUrl: data.checkoutUrl || data.redirectUrl || null,
    raw: data,
  };
}
