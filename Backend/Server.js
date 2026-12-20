require("dotenv").config()

const express = require("express")
const cors = require("cors")
const connectDB = require("./config/db")

if (!process.env.MONGO_URI) {
  console.error("Missing required environment variable: MONGO_URI")
  process.exit(1)
}
if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET, "utf8") < 32) {
  console.error("JWT_SECRET must be set to a random secret of at least 32 bytes")
  process.exit(1)
}
connectDB()

const app = express()
// Render runs behind a trusted proxy; use its forwarded client IP for throttling.
app.set("trust proxy", 1)

app.use(express.json())
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}))

// â”€â”€â”€ Routes â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const authRoutes         = require("./routes/auth")
const aiRoutes           = require("./routes/ai")
const passwordResetRoutes = require("./routes/passwordReset")
const promptRoutes       = require("./routes/prompts")
const chainRoutes        = require("./routes/chains")
const contributionRoutes = require("./routes/contributions")
const inviteRoutes       = require("./routes/invites")
const userRoutes         = require("./routes/users")

app.use("/auth",                     authRoutes)
app.use("/ai",                       aiRoutes)
app.use("/auth",                     passwordResetRoutes)
app.use("/prompts",                  promptRoutes)
app.use("/chains",                   chainRoutes)
app.use("/chains/:id/contributions", contributionRoutes)
app.use("/invites",                  inviteRoutes)
app.use("/users",                    userRoutes)

// â”€â”€â”€ Test route â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.get("/", (req, res) => {
  res.send("EchoFlow Backend Running")
})

// â”€â”€â”€ Global error handler â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message)
  res.status(500).json({
    error: "Something went wrong on the server"
  })
})

// â”€â”€â”€ 404 handler â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
app.use((req, res) => {
  res.status(404).json({
    error: `Route ${req.method} ${req.url} not found`
  })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
