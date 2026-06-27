require("dotenv").config()

const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
const connectDB = require("./config/db")

connectDB()

const app = express()

app.use(express.json())
app.use(cors({
  origin: "http://localhost:5173"
}))

// Routes
const authRoutes = require("./routes/auth")
app.use("/auth", authRoutes)

app.get("/", (req, res) => {
  res.send("EchoFlow Backend Running")
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})