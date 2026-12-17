import express from 'express';
import Inquiry from '../models/Inquiry.js';
import { requireAdmin, requireAuth } from '../utils/auth.js';

const router = express.Router();

// POST /api/inquiries - Alibaba-style Request for Quotation / Wholesale Inquiry
router.post('/', async (req, res) => {
  try {
    const {
      productId = null,
      productTitle,
      buyerName,
      buyerPhone,
      buyerEmail = '',
      companyName = '',
      quantity = 10,
      targetUnitPrice = null,
      message = '',
    } = req.body;

    if (!productTitle || !buyerName || !buyerPhone) {
      return res.status(400).json({
        message: 'Product, your name, and phone number are required to submit an inquiry.',
      });
    }

    const inquiry = await Inquiry.create({
      productId,
      productTitle,
      buyerName,
      buyerPhone,
      buyerEmail,
      companyName,
      quantity: Math.max(1, parseInt(quantity, 10) || 1),
      targetUnitPrice: targetUnitPrice ? Number(targetUnitPrice) : null,
      message,
    });

    res.status(201).json({
      inquiry,
      message: 'Bulk quote request sent to YK Plaza Sales Desk.',
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit inquiry', error: err.message });
  }
});

// GET /api/inquiries - Admin: list inquiries
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 }).limit(50).lean();
    res.json({ inquiries });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch inquiries', error: err.message });
  }
});

// PATCH /api/inquiries/:id - Admin: update inquiry status
router.patch('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const inquiry = await Inquiry.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });
    res.json({ inquiry });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update inquiry', error: err.message });
  }
});

export default router;
