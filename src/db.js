import mongoose from "mongoose"

export async function connectDB(uri) {
  if (!uri) throw new Error("MONGODB_URI is required")
  if (mongoose.connection.readyState >= 1) return mongoose.connection
  mongoose.set("strictQuery", true)
  await mongoose.connect(uri, { autoIndex: true })
  return mongoose.connection
}
