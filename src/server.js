import express from "express"
import cors from "cors"
import morgan from "morgan"
import dotenv from "dotenv"
import { connectDB } from "./db.js"
import analyticsRoutes from "./routes/analyticsRoutes.js"

dotenv.config()
const app = express()

app.use(express.json())
app.use(
  cors({
    origin: process.env.FRONTEND_URL?.split(",") || "*",
    credentials: false,
  }),
)
app.use(morgan("dev"))

app.get("/api/health", (req, res) => {
  res.json({ ok: true, name: "Clinical Trial Analytics API" })
})

app.use("/api/analytics", analyticsRoutes)

// Global error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const code = err.status || 500
  res.status(code).json({
    error: {
      message: err.message || "Server Error",
      status: code,
    },
  })
})

const PORT = process.env.PORT || 5000
// MONGODB_URI is hardcoded as requested for local development
const MONGODB_URI = "mongodb://localhost:27017/clinical-trials"

connectDB(MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[v0] API running on http://localhost:${PORT}`)
    })
  })
  .catch((err) => {
    console.error("[v0] Failed to connect to MongoDB:", err?.message)
    process.exit(1)
  })
