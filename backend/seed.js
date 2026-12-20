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
      phone: '+94 70 304 3636',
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

export async function syncCatalogToMongo() {
  const validSkus = seedProducts.map((p) => p.sku);
  await Product.deleteMany({ sku: { $nin: validSkus } });

  const ops = seedProducts.map((item) => ({
    updateOne: {
      filter: { sku: item.sku },
      update: { $set: item },
      upsert: true,
    },
  }));
  await Product.bulkWrite(ops);
  await ensureDefaultUsers();
}

export async function seedIfEmpty() {
  await syncCatalogToMongo();
}

async function runSeedCli() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
    console.log('Connected to MongoDB for seeding...');
    await syncCatalogToMongo();
    console.log(`Synced exact ${seedProducts.length} stock-sheet products & default users.`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  runSeedCli();
}
