import express from 'express';
import User from '../models/User.js';
import { isDbConnected } from '../db.js';
import { memoryStore } from '../utils/memoryStore.js';
import { hashPassword, requireAdmin, requireAuth, signToken, verifyPassword } from '../utils/auth.js';

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    companyName: user.companyName,
    role: user.role,
  };
}

// POST /api/auth/register - Customer registration
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone = '', companyName = '', password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    if (!isDbConnected()) {
      const exists = memoryStore.users.find((u) => u.email === normalizedEmail);
      if (exists) {
        return res.status(409).json({ message: 'An account with this email already exists.' });
      }
      const user = {
        _id: `mem-${Date.now()}`,
        name: String(name).trim(),
        email: normalizedEmail,
        phone: String(phone).trim(),
        companyName: String(companyName).trim(),
        role: 'customer',
        passwordHash: hashPassword(String(password)),
      };
      memoryStore.users.push(user);
      const token = signToken(user);
      return res.status(201).json({ token, user: sanitizeUser(user) });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: String(phone).trim(),
      companyName: String(companyName).trim(),
      role: 'customer',
      passwordHash: hashPassword(String(password)),
    });

    const token = signToken(user);
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
});

// POST /api/auth/login - Customer or Admin login
router.post('/login', async (req, res) => {
  try {
    const { email, password, portalRole } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    const user = isDbConnected()
      ? await User.findOne({ email: normalizedEmail })
      : memoryStore.users.find((u) => u.email === normalizedEmail);

    if (!user || !verifyPassword(String(password), user.passwordHash)) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (portalRole === 'admin' && user.role !== 'admin') {
      return res
        .status(403)
        .json({ message: 'This account is a Customer account. Switch to Customer Login.' });
    }

    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = isDbConnected()
      ? await User.findById(req.user.id).lean()
      : memoryStore.users.find((u) => u._id === req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load profile', error: err.message });
  }
});

// POST /api/auth/change-password - Change signed-in user/admin password
router.post('/change-password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required.' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }
    if (String(currentPassword) === String(newPassword)) {
      return res.status(400).json({ message: 'New password must be different from your current password.' });
    }

    if (!isDbConnected()) {
      const memUser = memoryStore.users.find((u) => String(u._id) === String(req.user.id));
      if (!memUser || !verifyPassword(String(currentPassword), memUser.passwordHash)) {
        return res.status(401).json({ message: 'Current password is incorrect.' });
      }
      memUser.passwordHash = hashPassword(String(newPassword));
      return res.json({ message: 'Password updated successfully.' });
    }

    const user = await User.findById(req.user.id);
    if (!user || !verifyPassword(String(currentPassword), user.passwordHash)) {
      return res.status(401).json({ message: 'Current password is incorrect.' });
    }
    user.passwordHash = hashPassword(String(newPassword));
    await user.save();
    res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update password', error: err.message });
  }
});

// GET /api/auth/customers - Admin list registered customers
router.get('/customers', requireAuth, requireAdmin, async (req, res) => {
  try {
    if (!isDbConnected()) {
      const customers = memoryStore.users
        .filter((u) => u.role === 'customer')
        .map(sanitizeUser);
      return res.json({ customers });
    }
    const users = await User.find({ role: 'customer' })
      .sort({ createdAt: -1 })
      .select('name email phone companyName role createdAt')
      .lean();
    res.json({
      customers: users.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone,
        companyName: u.companyName,
        role: u.role,
        createdAt: u.createdAt,
      })),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load customers', error: err.message });
  }
});

export default router;
