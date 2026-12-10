import mongoose from "mongoose";
import { getServerEnv } from "@/lib/env";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var __mongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = globalThis.__mongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.__mongooseCache = cache;

export function normalizeDatabaseUrl(databaseUrl: string): string {
  const value = databaseUrl.trim();
  if (!value.startsWith("mongodb+srv://")) return value;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return value;
  }

  if (!url.hostname.endsWith(".mongodb.net")) return value;

  // Atlas publishes its replica set via DNS. Ignore the local Docker default
  // if it was carried over when switching to the Atlas connection string.
  let changed = false;
  for (const [name, option] of url.searchParams) {
    if (name.toLowerCase() === "replicaset" && option === "rs0") {
      url.searchParams.delete(name, option);
      changed = true;
      break;
    }
  }

  return changed ? url.toString() : value;
}

export function isDatabaseConfigured(): boolean {
  const { DATABASE_URL } = getServerEnv();
  return Boolean(DATABASE_URL && DATABASE_URL.trim().length > 0);
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cache.conn) {
    return cache.conn;
  }

  const { DATABASE_URL } = getServerEnv();
  if (!DATABASE_URL || DATABASE_URL.trim().length === 0) {
    throw new Error(
      "DATABASE_URL is not configured. Add your MongoDB connection string to .env."
    );
  }

  if (!cache.promise) {
    cache.promise = mongoose.connect(normalizeDatabaseUrl(DATABASE_URL), {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
  }

  try {
    cache.conn = await cache.promise;
    return cache.conn;
  } catch (error) {
    cache.promise = null;
    throw error;
  }
}
