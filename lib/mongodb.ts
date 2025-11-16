import mongoose, { type ConnectOptions, type Mongoose } from 'mongoose';

/**
 * MongoDB connection URI.
 *
 * Must be defined in your environment (e.g. `.env.local`) as MONGODB_URI.
 * This is intentionally read once at module load so that misconfiguration
 * fails fast during application startup.
 */
const MONGODB_URI = process.env.MONGO_DB_URI;

if (!MONGODB_URI) {
  throw new Error(
    'Please define the MONGODB_URI environment variable in your environment (e.g. .env.local).',
  );
}

/**
 * Shape of the cached Mongoose connection that we store on the Node.js global object.
 *
 * - `conn` holds the resolved, ready-to-use Mongoose instance.
 * - `promise` holds the in-flight connection promise while a connection
 *   is being established.
 */
interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

/**
 * Extend the global object type so TypeScript knows about `globalThis.mongooseCache`.
 *
 * Using a global cache avoids creating multiple connections in development
 * when Next.js reloads modules on file changes.
 */
interface GlobalWithMongooseCache {
  mongooseCache?: MongooseCache;
}

const globalWithMongooseCache = globalThis as typeof globalThis & GlobalWithMongooseCache;

// Initialize the cache if it doesn't exist yet.
if (!globalWithMongooseCache.mongooseCache) {
  globalWithMongooseCache.mongooseCache = { conn: null, promise: null };
}

const cached = globalWithMongooseCache.mongooseCache;

/**
 * Establishes (or retrieves) a cached Mongoose connection.
 *
 * This function is safe to call multiple times across serverless functions,
 * API routes, and Next.js route handlers. In development, it reuses the
 * same connection thanks to the global cache, preventing the creation of
 * multiple concurrent connections as modules are reloaded.
 */
export async function connectToDatabase(): Promise<Mongoose> {
  // If we already have an established connection, reuse it.
  if (cached.conn) {
    return cached.conn;
  }

  // If a connection is already in progress, wait for it instead of creating a new one.
  if (!cached.promise) {
    const options: ConnectOptions = {
      // Disable Mongoose's internal buffering of commands. This is often
      // preferable in production so that errors surface immediately when
      // the connection is not ready.
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI as string, options);
  }

  // Wait for the connection to resolve and cache the result for future calls.
  cached.conn = await cached.promise;
  return cached.conn;
}

export default connectToDatabase;
