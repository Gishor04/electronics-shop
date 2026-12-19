import mongoose from 'mongoose';
import { seedIfEmpty } from './seed.js';

let cached = global._ykpMongoose;
if (!cached) {
  cached = global._ykpMongoose = { conn: null, promise: null, seeded: false, fallbackMode: false };
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

export function isFallbackMode() {
  return cached.fallbackMode && !isDbConnected();
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    cached.fallbackMode = true;
    return null;
  }

  if (isDbConnected()) {
    return cached.conn;
  }

  try {
    if (!cached.promise) {
      cached.promise = mongoose
        .connect(uri, {
          bufferCommands: false,
          serverSelectionTimeoutMS: 6000,
        })
        .then((m) => m);
    }

    cached.conn = await cached.promise;
    cached.fallbackMode = false;

    if (!cached.seeded) {
      cached.seeded = true;
      await seedIfEmpty();
    }

    return cached.conn;
  } catch (err) {
    cached.promise = null;
    cached.fallbackMode = true;
    console.warn('MongoDB Atlas unreachable — using local in-memory catalog fallback:', err.message);
    return null;
  }
}
