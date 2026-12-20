import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    title: { type: String, required: true },
    brand: { type: String, default: '' },
    image: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true },
    lineTotal: { type: Number, required: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    orderNumber: { type: String, required: true, unique: true },
    customer: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      email: { type: String, default: '' },
      companyName: { type: String, default: '' },
      address: { type: String, required: true },
      city: { type: String, required: true },
      postalCode: { type: String, default: '' },
      deliveryType: { type: String, enum: ['delivery', 'showroom_pickup'], default: 'delivery' },
      notes: { type: String, default: '' },
    },
    items: [orderItemSchema],
    pricing: {
      subtotal: { type: Number, required: true },
      bulkSavings: { type: Number, default: 0 },
      shippingFee: { type: Number, default: 0 },
      total: { type: Number, required: true },
      currency: { type: String, default: 'LKR' },
    },
    payment: {
      method: {
        type: String,
        enum: ['whatsapp_order', 'card_gateway', 'qr_upi', 'bank_transfer', 'trade_assurance', 'cash_on_delivery'],
        default: 'whatsapp_order',
      },
      status: {
        type: String,
        enum: ['whatsapp_sent', 'design_preview', 'pending_gateway', 'awaiting_transfer', 'paid'],
        default: 'whatsapp_sent',
      },
      gatewayConfigured: { type: Boolean, default: false },
      gatewayReference: { type: String, default: '' },
      cardLast4: { type: String, default: '' },
      note: { type: String, default: 'Order sent via YK Plaza WhatsApp (+94 70 304 3636).' },
    },
    status: {
      type: String,
      enum: ['placed', 'confirmed', 'processing', 'shipped', 'delivered'],
      default: 'placed',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
