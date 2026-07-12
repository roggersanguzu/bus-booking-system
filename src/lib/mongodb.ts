import mongoose from "mongoose";
type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null; retryAfter: number };
const globalWithMongoose = global as typeof globalThis & { mongooseCache?: Cache };
const cache = globalWithMongoose.mongooseCache ?? { conn: null, promise: null, retryAfter: 0 };
globalWithMongoose.mongooseCache = cache;
export async function connectDatabase() {
  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) throw new Error("MONGODB_URI is not configured");
  if (cache.conn) return cache.conn;
  if (cache.retryAfter > Date.now()) throw new Error("MongoDB is temporarily unavailable");
  cache.promise ??= mongoose.connect(MONGODB_URI, {
    bufferCommands: false,
    serverSelectionTimeoutMS: Number(process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS || 2500),
    connectTimeoutMS: Number(process.env.MONGODB_CONNECT_TIMEOUT_MS || 5000),
  });
  try {
    cache.conn = await cache.promise;
    cache.retryAfter = 0;
    return cache.conn;
  } catch (error) {
    cache.promise = null;
    cache.conn = null;
    cache.retryAfter = Date.now() + (process.env.NODE_ENV === "production" ? 5_000 : 15_000);
    throw error;
  }
}
