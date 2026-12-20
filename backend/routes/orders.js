import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { isDbConnected } from '../db.js';
import { memoryStore } from '../utils/memoryStore.js';
import { createPaymentSession, getPaymentGatewayStatus } from '../services/paymentGateway.js';
import { optionalAuth, requireAdmin, requireAuth } from '../utils/auth.js';

const router = express.Router();

function resolveTierUnitPrice(product, quantity) {
  if (!product.priceTiers || product.priceTiers.length === 0) {
    return product.price;
  }
  let matched = product.price;
  for (const tier of product.priceTiers) {
    const withinMin = quantity >= tier.minQty;
    const withinMax = tier.maxQty === null || tier.maxQty === undefined || quantity <= tier.maxQty;
    if (withinMin && withinMax) {
      matched = tier.unitPrice;
    }
  }
  return matched;
}

// GET /api/orders/payment-status
router.get('/payment-status', (req, res) => {
  res.json(getPaymentGatewayStatus());
});

// GET /api/orders/my - Logged-in Customer's own orders
router.get('/my', requireAuth, async (req, res) => {
  try {
    if (!isDbConnected()) {
      const orders = memoryStore.orders
        .filter((o) => o.userId === req.user.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.json({ orders });
    }
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch your orders', error: err.message });
  }
});

// GET /api/orders - Admin: list all customer orders
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.json({ orders: [...memoryStore.orders].reverse() });
    }
    const orders = await Order.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders', error: err.message });
  }
});

// PATCH /api/orders/:id/status - Admin: update order & payment status
router.patch('/:id/status', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;
    if (!isDbConnected()) {
      const order = memoryStore.orders.find((o) => o._id === req.params.id);
      if (!order) return res.status(404).json({ message: 'Order not found' });
      if (status) order.status = status;
      if (paymentStatus) order.payment.status = paymentStatus;
      return res.json({ order });
    }

    const update = {};
    if (status) update.status = status;
    if (paymentStatus) update['payment.status'] = paymentStatus;

    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update order status', error: err.message });
  }
});

// POST /api/orders - Create order and generate payment preview / gateway session
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { customer, items, paymentMethod = 'whatsapp_order', cardLast4 = '', returnUrl, cancelUrl } =
      req.body;

    const normalizedCustomer = customer
      ? {
          ...customer,
          address:
            customer.address?.trim() ||
            (customer.deliveryType === 'showroom_pickup'
              ? 'Showroom Pickup — 39, Stanley Road, Jaffna'
              : ''),
          city: customer.city?.trim() || (customer.deliveryType === 'showroom_pickup' ? 'Jaffna' : ''),
        }
      : null;

    if (
      !normalizedCustomer ||
      !normalizedCustomer.fullName ||
      !normalizedCustomer.phone ||
      !normalizedCustomer.address ||
      !normalizedCustomer.city
    ) {
      return res
        .status(400)
        .json({ message: 'Please complete your name, phone, address, and city.' });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty.' });
    }

    const productIds = items.map((i) => i.productId);
    const dbProducts = isDbConnected()
      ? await Product.find({ _id: { $in: productIds } }).lean()
      : memoryStore.products.filter((p) => productIds.includes(p._id));

    const productMap = new Map(dbProducts.map((p) => [String(p._id), p]));

    let subtotal = 0;
    let retailTotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = productMap.get(String(item.productId));
      if (!product) {
        return res.status(400).json({ message: `Product not found: ${item.productId}` });
      }
      const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
      const unitPrice = resolveTierUnitPrice(product, qty);
      const lineTotal = unitPrice * qty;

      subtotal += lineTotal;
      retailTotal += product.price * qty;

      orderItems.push({
        productId: product._id,
        title: product.title,
        brand: product.brand,
        image: product.images?.[0] || '',
        quantity: qty,
        unitPrice,
        lineTotal,
      });
    }

    const bulkSavings = Math.max(0, retailTotal - subtotal);
    const shippingFee =
      normalizedCustomer.deliveryType === 'showroom_pickup' || subtotal >= 75000 ? 0 : 1250;
    const total = subtotal + shippingFee;

    const orderNumber = `YKP-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const gatewayStatus = getPaymentGatewayStatus();

    const orderData = {
      userId: req.user?.id || null,
      orderNumber,
      customer: normalizedCustomer,
      items: orderItems,
      pricing: {
        subtotal,
        bulkSavings,
        shippingFee,
        total,
        currency: 'LKR',
      },
      payment: {
        method: paymentMethod,
        status: paymentMethod === 'whatsapp_order' ? 'whatsapp_sent' : 'design_preview',
        gatewayConfigured: gatewayStatus.configured,
        cardLast4,
        note:
          paymentMethod === 'whatsapp_order'
            ? 'Direct WhatsApp order sent to +94 70 304 3636.'
            : 'Order placed.',
      },
      status: 'placed',
    };

    const paymentSession = await createPaymentSession({
      order: orderData,
      paymentMethod,
      returnUrl,
      cancelUrl,
    });
    orderData.payment.gatewayReference = paymentSession.gatewayReference;

    if (!isDbConnected()) {
      const memOrder = {
        ...orderData,
        _id: `ord-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      memoryStore.orders.push(memOrder);
      return res.status(201).json({ order: memOrder, paymentSession });
    }

    const order = await Order.create(orderData);
    res.status(201).json({ order, paymentSession });
  } catch (err) {
    res.status(500).json({ message: 'Failed to place order', error: err.message });
  }
});

// GET /api/orders/:orderNumber
router.get('/:orderNumber', async (req, res) => {
  try {
    const order = isDbConnected()
      ? await Order.findOne({ orderNumber: req.params.orderNumber }).lean()
      : memoryStore.orders.find((o) => o.orderNumber === req.params.orderNumber);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch order', error: err.message });
  }
});

export default router;
