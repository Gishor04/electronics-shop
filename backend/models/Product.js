import mongoose from 'mongoose';

const priceTierSchema = new mongoose.Schema(
  {
    minQty: { type: Number, required: true },
    maxQty: { type: Number, default: null },
    unitPrice: { type: Number, required: true },
  },
  { _id: false }
);

const specSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    value: { type: String, required: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    sku: { type: String, required: true, unique: true },
    brand: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    subCategory: { type: String, default: '' },
    description: { type: String, required: true },
    highlights: [{ type: String }],
    specs: [specSchema],
    images: [{ type: String }],
    price: { type: Number, required: true },
    originalPrice: { type: Number, required: true },
    currency: { type: String, default: 'LKR' },
    unit: { type: String, default: 'piece' },
    moq: { type: Number, default: 1 },
    priceTiers: [priceTierSchema],
    stock: { type: Number, default: 25 },
    soldCount: { type: Number, default: 0 },
    rating: { type: Number, default: 4.7 },
    reviewCount: { type: Number, default: 18 },
    warranty: { type: String, default: '1 Year Official Warranty' },
    isFeatured: { type: Boolean, default: false },
    isFlashDeal: { type: Boolean, default: false },
    readyToShip: { type: Boolean, default: true },
    catalogPriority: { type: Number, default: 100 },
    supplier: {
      name: { type: String, default: 'YK Plaza Direct' },
      location: { type: String, default: '39 Stanley Road, Jaffna' },
      verified: { type: Boolean, default: true },
      yearsInBusiness: { type: Number, default: 12 },
      responseRate: { type: String, default: '98.4%' },
      badge: { type: String, default: 'Verified Showroom' },
    },
    tags: [{ type: String }],
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', brand: 'text', category: 'text', description: 'text', tags: 'text' });

export default mongoose.model('Product', productSchema);
