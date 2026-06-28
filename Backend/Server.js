require("dotenv").config()

const express = require("express")
const cors = require("cors")
const connectDB = require("./config/db")

connectDB()

const app = express()

app.use(express.json())
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}))

// ─── Routes ───────────────────────────────────────────────────
const authRoutes         = require("./routes/auth")
const promptRoutes       = require("./routes/prompts")
const chainRoutes        = require("./routes/chains")
const contributionRoutes = require("./routes/contributions")
const inviteRoutes       = require("./routes/invites")
const userRoutes         = require("./routes/users")

app.use("/auth",                     authRoutes)
app.use("/prompts",                  promptRoutes)
app.use("/chains",                   chainRoutes)
app.use("/chains/:id/contributions", contributionRoutes)
app.use("/invites",                  inviteRoutes)
app.use("/users",                    userRoutes)

// ─── Test route ───────────────────────────────────────────────
app.get("/", (req, res) => {
  res.send("EchoFlow Backend Running")
})

// ─── Global error handler ─────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message)
  res.status(500).json({
    error: "Something went wrong on the server"
  })
})

// ─── 404 handler ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    error: `Route ${req.method} ${req.url} not found`
  })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})