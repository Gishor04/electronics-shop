import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from './models/Product.js';
import User from './models/User.js';
import { seedProducts } from './data/seedProducts.js';
import { hashPassword } from './utils/auth.js';

dotenv.config();

async function ensureDefaultUsers() {
  const adminExists = await User.findOne({ email: 'admin@ykplaza.lk' });
  if (!adminExists) {
    await User.create({
      name: 'YK Plaza Admin',
      email: 'admin@ykplaza.lk',
      phone: '021 222 3536',
      companyName: 'YK Plaza Electronics',
      role: 'admin',
      passwordHash: hashPassword('Admin@123'),
    });
  }

  const customerExists = await User.findOne({ email: 'customer@ykplaza.lk' });
  if (!customerExists) {
    await User.create({
      name: 'Gishor Kumar',
      email: 'customer@ykplaza.lk',
      phone: '077 456 7890',
      companyName: 'Jaffna Tech Traders',
      role: 'customer',
      passwordHash: hashPassword('Customer@123'),
    });
  }
}

export async function seedIfEmpty() {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(seedProducts);
    console.log(`Seeded ${seedProducts.length} products into MongoDB.`);
  }
  await ensureDefaultUsers();
}

async function runSeedCli() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');
    for (const item of seedProducts) {
      await Product.findOneAndUpdate({ sku: item.sku }, item, {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      });
    }
    await ensureDefaultUsers();
    console.log(`Upserted ${seedProducts.length} YK Plaza electronics products & default users.`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

// Run only when invoked directly (`node seed.js`)
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  runSeedCli();
}
