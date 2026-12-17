import express from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { requireAdmin, requireAuth } from '../utils/auth.js';

const router = express.Router();

// GET /api/products/categories - category summary with counts
router.get('/categories', async (req, res) => {
  try {
    const counts = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          minPrice: { $min: '$price' },
        },
      },
      { $sort: { count: -1, _id: 1 } },
    ]);

    res.json({
      categories: counts.map((c) => ({
        name: c._id,
        count: c.count,
        minPrice: c.minPrice,
      })),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load categories', error: err.message });
  }
});

// GET /api/products - search, filter, sort, paginate
router.get('/', async (req, res) => {
  try {
    const {
      q = '',
      category = '',
      brand = '',
      minPrice = '',
      maxPrice = '',
      featured = '',
      flashDeal = '',
      readyToShip = '',
      sort = 'popular',
      page = '1',
      limit = '24',
    } = req.query;

    const filter = {};

    if (q.trim()) {
      const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { brand: regex },
        { category: regex },
        { subCategory: regex },
        { description: regex },
        { tags: regex },
      ];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (brand && brand !== 'All') {
      filter.brand = new RegExp(`^${brand.trim()}$`, 'i');
    }

    if (minPrice !== '' || maxPrice !== '') {
      filter.price = {};
      if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
        filter.price.$lte = Number(maxPrice);
      }
    }

    if (featured === 'true') filter.isFeatured = true;
    if (flashDeal === 'true') filter.isFlashDeal = true;
    if (readyToShip === 'true') filter.readyToShip = true;

    const sortOptions = {
      popular: { soldCount: -1, rating: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { rating: -1, reviewCount: -1 },
      newest: { createdAt: -1 },
    };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 24));
    const skip = (pageNum - 1) * limitNum;

    const [products, total, brands] = await Promise.all([
      Product.find(filter)
        .sort(sortOptions[sort] || sortOptions.popular)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(filter),
      Product.distinct('brand'),
    ]);

    res.json({
      products,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      brands: brands.sort(),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load products', error: err.message });
  }
});

// GET /api/products/:id - get single product by Mongo ObjectId or slug
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id };
    const product = await Product.findOne(query).lean();

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
    })
      .limit(4)
      .lean();

    res.json({ product, related });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch product', error: err.message });
  }
});

// POST /api/products - Admin create product
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const {
      title,
      brand,
      category,
      description,
      price,
      originalPrice,
      stock = 20,
      moq = 1,
      unit = 'unit',
      imageUrl = '/images/products/smart-tv.jpg',
      warranty = '1 Year Official Warranty',
      isFlashDeal = false,
      isFeatured = false,
    } = req.body;

    if (!title || !brand || !category || !price) {
      return res.status(400).json({ message: 'Title, brand, category, and price are required.' });
    }

    const numericPrice = Number(price);
    const numericOriginal = Number(originalPrice) || Math.round(numericPrice * 1.15);
    const slugBase = String(title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const suffix = Date.now().toString().slice(-4);

    const product = await Product.create({
      title: String(title).trim(),
      slug: `${slugBase}-${suffix}`,
      sku: `YKP-ADM-${suffix}`,
      brand: String(brand).trim(),
      category: String(category).trim(),
      description: String(description || `${brand} ${title} available at YK Plaza.`).trim(),
      images: [imageUrl || '/images/products/smart-tv.jpg'],
      price: numericPrice,
      originalPrice: numericOriginal,
      unit,
      moq: Math.max(1, Number(moq) || 1),
      stock: Math.max(0, Number(stock) || 0),
      warranty,
      isFlashDeal: Boolean(isFlashDeal),
      isFeatured: Boolean(isFeatured),
      priceTiers: [
        { minQty: 1, maxQty: 4, unitPrice: numericPrice },
        { minQty: 5, maxQty: 14, unitPrice: Math.round(numericPrice * 0.92) },
        { minQty: 15, maxQty: null, unitPrice: Math.round(numericPrice * 0.85) },
      ],
    });

    res.status(201).json({ product });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create product', error: err.message });
  }
});

// PUT /api/products/:id - Admin update product
router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.imageUrl) {
      updates.images = [updates.imageUrl];
      delete updates.imageUrl;
    }
    const product = await Product.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ product });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update product', error: err.message });
  }
});

// DELETE /api/products/:id - Admin delete product
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete product', error: err.message });
  }
});

export default router;
