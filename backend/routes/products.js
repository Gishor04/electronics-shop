import express from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import { isDbConnected } from '../db.js';
import { memoryStore } from '../utils/memoryStore.js';
import { requireAdmin, requireAuth } from '../utils/auth.js';

const router = express.Router();

// GET /api/products/categories - category summary with counts
router.get('/categories', async (req, res) => {
  try {
    if (!isDbConnected()) {
      const map = new Map();
      for (const p of memoryStore.products) {
        const entry = map.get(p.category) || { name: p.category, count: 0, minPrice: p.price };
        entry.count += 1;
        entry.minPrice = Math.min(entry.minPrice, p.price);
        map.set(p.category, entry);
      }
      return res.json({
        categories: Array.from(map.values()).sort((a, b) => b.count - a.count),
      });
    }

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
      limit = '120',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(150, Math.max(1, parseInt(limit, 10) || 120));
    const skip = (pageNum - 1) * limitNum;

    if (!isDbConnected()) {
      let list = [...memoryStore.products];
      if (q.trim()) {
        const tokens = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
        list = list.filter((p) => {
          const haystack = [
            p.title,
            p.brand,
            p.category,
            p.subCategory,
            p.sku,
            p.description,
            ...(p.tags || []),
            ...(p.highlights || []),
            ...(p.specs || []).flatMap((s) => [s?.label, s?.value]),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return tokens.every((tok) => haystack.includes(tok));
        });
      }
      if (category && category !== 'All') {
        list = list.filter((p) => p.category === category);
      }
      if (brand && brand !== 'All') {
        list = list.filter((p) => p.brand.toLowerCase() === brand.trim().toLowerCase());
      }
      if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
        list = list.filter((p) => p.price >= Number(minPrice));
      }
      if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
        list = list.filter((p) => p.price <= Number(maxPrice));
      }
      if (featured === 'true') list = list.filter((p) => p.isFeatured);
      if (flashDeal === 'true') list = list.filter((p) => p.isFlashDeal);
      if (readyToShip === 'true') list = list.filter((p) => p.readyToShip);

      if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
      else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
      else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
      else list.sort((a, b) => (a.catalogPriority || 100) - (b.catalogPriority || 100));

      const brands = Array.from(new Set(memoryStore.products.map((p) => p.brand))).sort();
      return res.json({
        products: list.slice(skip, skip + limitNum),
        total: list.length,
        page: pageNum,
        totalPages: Math.ceil(list.length / limitNum),
        brands,
      });
    }

    const filter = {};
    if (q.trim()) {
      const tokens = q.trim().split(/\s+/).filter(Boolean);
      const tokenClauses = tokens.map((tok) => {
        const regex = new RegExp(tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        return {
          $or: [
            { title: regex },
            { brand: regex },
            { category: regex },
            { subCategory: regex },
            { description: regex },
            { sku: regex },
            { tags: regex },
            { highlights: regex },
            { 'specs.label': regex },
            { 'specs.value': regex },
          ],
        };
      });
      if (tokenClauses.length === 1) {
        filter.$or = tokenClauses[0].$or;
      } else if (tokenClauses.length > 1) {
        filter.$and = tokenClauses;
      }
    }

    if (category && category !== 'All') filter.category = category;
    if (brand && brand !== 'All') filter.brand = new RegExp(`^${brand.trim()}$`, 'i');

    if (minPrice !== '' || maxPrice !== '') {
      filter.price = {};
      if (minPrice !== '' && !Number.isNaN(Number(minPrice))) filter.price.$gte = Number(minPrice);
      if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) filter.price.$lte = Number(maxPrice);
    }

    if (featured === 'true') filter.isFeatured = true;
    if (flashDeal === 'true') filter.isFlashDeal = true;
    if (readyToShip === 'true') filter.readyToShip = true;

    const sortOptions = {
      popular: { catalogPriority: 1, soldCount: -1, rating: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { rating: -1, reviewCount: -1 },
      newest: { createdAt: -1 },
    };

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

// GET /api/products/:id - get single product by Mongo ObjectId, SKU, or slug
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isDbConnected()) {
      const product = memoryStore.products.find(
        (p) => p._id === id || p.sku === id || p.slug === id
      );
      if (!product) return res.status(404).json({ message: 'Product not found' });
      const related = memoryStore.products
        .filter((p) => p.category === product.category && p._id !== product._id)
        .slice(0, 4);
      return res.json({ product, related });
    }

    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { $or: [{ slug: id }, { sku: id }] };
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
      warranty = '',
      isFlashDeal = false,
      isFeatured = false,
    } = req.body;

    if (!title || !brand || !category || !price) {
      return res.status(400).json({ message: 'Title, brand, category, and price are required.' });
    }

    const numericPrice = Number(price);
    const numericOriginal = numericPrice;
    const suffix = Date.now().toString().slice(-4);
    const payload = {
      title: String(title).trim(),
      slug: `${String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${suffix}`,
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
      soldCount: 0,
      rating: 0,
      reviewCount: 0,
      warranty,
      isFlashDeal: Boolean(isFlashDeal),
      isFeatured: Boolean(isFeatured),
      catalogPriority: 1,
      priceTiers: [],
    };

    if (!isDbConnected()) {
      const created = { ...payload, _id: payload.sku };
      memoryStore.products.unshift(created);
      return res.status(201).json({ product: created });
    }

    const product = await Product.create(payload);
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

    if (!isDbConnected()) {
      const idx = memoryStore.products.findIndex((p) => p._id === req.params.id);
      if (idx === -1) return res.status(404).json({ message: 'Product not found' });
      memoryStore.products[idx] = { ...memoryStore.products[idx], ...updates };
      return res.json({ product: memoryStore.products[idx] });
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
    if (!isDbConnected()) {
      const idx = memoryStore.products.findIndex((p) => p._id === req.params.id);
      if (idx === -1) return res.status(404).json({ message: 'Product not found' });
      memoryStore.products.splice(idx, 1);
      return res.json({ message: 'Product deleted', id: req.params.id });
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete product', error: err.message });
  }
});

export default router;
