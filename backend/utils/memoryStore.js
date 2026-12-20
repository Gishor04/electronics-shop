import { seedProducts } from '../data/seedProducts.js';
import { hashPassword } from './auth.js';

const memoryProducts = seedProducts.map((p) => ({
  ...p,
  _id: p.sku,
}));

const memoryUsers = [
  {
    _id: 'mem-admin-1',
    name: 'YK Plaza Admin',
    email: 'admin@ykplaza.lk',
    phone: '+94 70 304 3636',
    companyName: 'YK Plaza Electronics',
    role: 'admin',
    passwordHash: hashPassword('Admin@123'),
  },
  {
    _id: 'mem-cust-1',
    name: 'Gishor Kumar',
    email: 'customer@ykplaza.lk',
    phone: '077 456 7890',
    companyName: 'Jaffna Tech Traders',
    role: 'customer',
    passwordHash: hashPassword('Customer@123'),
  },
];

const memoryOrders = [];
const memoryInquiries = [];

export const memoryStore = {
  products: memoryProducts,
  users: memoryUsers,
  orders: memoryOrders,
  inquiries: memoryInquiries,
};
