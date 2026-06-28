const jwt = require("jsonwebtoken")

const authMiddleware = (req, res, next) => {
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
    req.userId = decoded.id

    // Step 7 — pass control to the next function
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
    res.status(401).json({ error: "Authentication failed" })
  }
}

module.exports = authMiddleware