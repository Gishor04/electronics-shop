import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
    productTitle: { type: String, required: true },
    buyerName: { type: String, required: true },
    buyerPhone: { type: String, required: true },
    buyerEmail: { type: String, default: '' },
    companyName: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    targetUnitPrice: { type: Number, default: null },
    message: { type: String, default: '' },
    status: {
      type: String,
      enum: ['new', 'quoted', 'closed'],
      default: 'new',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Inquiry', inquirySchema);
