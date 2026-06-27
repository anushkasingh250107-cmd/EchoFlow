const express = require("express")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const User = require("../models/User")

const router = express.Router()

// ─── Helper function ─────────────────────────────────────────
// Creates a JWT token containing the user's ID
// Called after both register and login
const createToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  )
}

// ─── POST /auth/register ─────────────────────────────────────
router.post("/register", async (req, res) => {
  try {
    // Get the values React sent in the request body
    const { username, displayName, email, password } = req.body

    // Check all fields are present
    if (!username || !displayName || !email || !password) {
      return res.status(400).json({
        error: "Please fill in all fields"
      })
    }

    // Check password is long enough
    if (password.length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters"
      })
    }

    // Check email is not already registered
    const existingEmail = await User.findOne({ email })
    if (existingEmail) {
      return res.status(400).json({
        error: "An account with this email already exists"
      })
    }

    // Check username is not already taken
    const existingUsername = await User.findOne({ username })
    if (existingUsername) {
      return res.status(400).json({
        error: "This username is already taken"
      })
    }

    // Hash the password before saving
    // 10 is salt rounds — industry standard
    // Higher = more secure but slower
    const passwordHash = await bcrypt.hash(password, 10)

    // Save the new user to MongoDB
    const user = await User.create({
      username,
      displayName,
      email,
      passwordHash,
    })

    // Create a JWT token for this user
    const token = createToken(user._id)

    // Send back the token and user details
    // Never send passwordHash back to the frontend
    res.status(201).json({
      token,
      user: {
        _id: user._id,
        username: user.username,
        displayName: user.displayName,
        email: user.email,
        avatar: user.avatar,
      }
    })

  } catch (error) {
    console.error("Register error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

// ─── POST /auth/login ────────────────────────────────────────
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body

    // Check fields are present
    if (!email || !password) {
      return res.status(400).json({
        error: "Please provide email and password"
      })
    }

    // Find user by email
    const user = await User.findOne({ email })
    if (!user) {
      // Never say "email not found"
      // Always say "invalid credentials"
      // This stops attackers knowing which emails are registered
      return res.status(401).json({
        error: "Invalid email or password"
      })
    }

    // Compare entered password with stored hash
    const isMatch = await bcrypt.compare(password, user.passwordHash)
    if (!isMatch) {
      return res.status(401).json({
        error: "Invalid email or password"
      })
    }

    // Create token and send back
    const token = createToken(user._id)

    res.status(200).json({
      token,
      user: {
        _id: user._id,
        username: user.username,
        displayName: user.displayName,
        email: user.email,
        avatar: user.avatar,
      }
    })

  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

// ─── GET /auth/me ────────────────────────────────────────────
// Returns the currently logged in user
// Protected — requires a valid JWT token
router.get("/me", async (req, res) => {
  try {
    // req.userId is attached by auth middleware
    // We will add the middleware soon
    // For now this route is temporarily unprotected for testing
    const { userId } = req.query

    const user = await User.findById(userId)
      .select("-passwordHash")

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    res.status(200).json({ user })

  } catch (error) {
    console.error("Get me error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

module.exports = router