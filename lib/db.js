import "server-only";
import mongoose from "mongoose";

/**
 * One shared MongoDB connection per server process.
 *   MONGODB_URI  e.g. mongodb://127.0.0.1:27017/bainama  or an Atlas mongodb+srv:// string
 *   MONGODB_DB   optional database name when the URI does not include one (default "bainama")
 *
 * The connection is kept on `globalThis` so `next dev` hot reloads reuse it instead of
 * opening a new one on every edit.
 */
export function dbConfigured() {
  return Boolean(process.env.MONGODB_URI);
}

const cached = globalThis.__bainamaMongo || (globalThis.__bainamaMongo = { conn: null, promise: null });

export async function connectDB() {
  if (!dbConfigured()) throw new Error("MONGODB_URI is not set. Add it to the environment (see .env.example).");
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    mongoose.set("strictQuery", true);
    cached.promise = mongoose
      .connect(process.env.MONGODB_URI, {
        dbName: process.env.MONGODB_DB || undefined,
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
      })
      .catch((error) => {
        cached.promise = null; // let the next request retry
        throw error;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

/** Close the shared connection. Only command-line scripts need this; the server keeps it open. */
export async function disconnectDB() {
  cached.conn = null;
  cached.promise = null;
  await mongoose.disconnect();
}
