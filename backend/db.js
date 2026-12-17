import mongoose from 'mongoose';
import { seedIfEmpty } from './seed.js';

let cached = global._ykpMongoose;
if (!cached) {
  cached = global._ykpMongoose = { conn: null, promise: null, seeded: false };
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is missing.');
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
      })
      .then((m) => m);
  }

  cached.conn = await cached.promise;

  if (!cached.seeded) {
    cached.seeded = true;
    await seedIfEmpty();
  }

  return cached.conn;
}
