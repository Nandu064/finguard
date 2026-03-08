import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI as string

type MongooseCache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null }

const g = globalThis as typeof globalThis & { _mongooseCache?: MongooseCache }

if (!g._mongooseCache) {
  g._mongooseCache = { conn: null, promise: null }
}

const cached = g._mongooseCache

export async function connectDB() {
  if (!MONGODB_URI) throw new Error('MONGODB_URI is not defined in .env.local')
  if (cached.conn) return cached.conn

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false })
  }

  cached.conn = await cached.promise
  return cached.conn
}
