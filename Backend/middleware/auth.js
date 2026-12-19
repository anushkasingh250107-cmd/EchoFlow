const jwt = require("jsonwebtoken")
const User = require("../models/User")

const authMiddleware = async (req, res, next) => {
  try {
    // Step 1 — read the Authorization header
    // React sends it like: "Bearer eyJhbGci..."
    const authHeader = req.headers.authorization

    // Step 2 — check header exists
    if (!authHeader) {
      return res.status(401).json({
        error: "No token provided. Please log in."
      })
    }

    // Step 3 — check it starts with Bearer
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Invalid token format"
      })
    }

    // Step 4 — extract just the token part
    // "Bearer eyJhbGci..." → "eyJhbGci..."
    const token = authHeader.split(" ")[1]

    // Step 5 — verify the token
    // If tampered with or expired — throws an error
    // Goes straight to catch block
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // Step 6 — attach userId to request
    // Every route after this can use req.userId
    const user = await User.findById(decoded.id).select("tokenVersion")
    if (!user || (decoded.tokenVersion || 0) !== (user.tokenVersion || 0)) {
      return res.status(401).json({ error: "Session expired. Please log in again." })
    }

    req.userId = decoded.id
    next()

  } catch (error) {
    // jwt.verify throws specific error types
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        error: "Session expired. Please log in again."
      })
    }
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        error: "Invalid token. Please log in again."
      })
    }
    console.error("Authentication check failed")
    res.status(500).json({ error: "Unable to verify the session right now" })
  }
}

module.exports = authMiddleware