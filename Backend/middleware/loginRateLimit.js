const WINDOW_MS = 15 * 60 * 1000
const MAX_ATTEMPTS_PER_IP = 20
const MAX_ATTEMPTS_PER_EMAIL = 20
const attempts = new Map()

const loginRateLimit = (req, res, next) => {
  const now = Date.now()
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : ""
  const keys = [`ip:${req.ip || req.socket.remoteAddress || "unknown"}`]
  if (email) keys.push(`email:${email}`)

  // Expire old buckets occasionally so the map stays bounded over time.
  for (const [key, entry] of attempts) {
    if (now - entry.startedAt >= WINDOW_MS) attempts.delete(key)
  }

  const limits = [MAX_ATTEMPTS_PER_IP, ...(email ? [MAX_ATTEMPTS_PER_EMAIL] : [])]
  for (let i = 0; i < keys.length; i += 1) {
    const entry = attempts.get(keys[i])
    const count = entry && now - entry.startedAt < WINDOW_MS ? entry.count : 0
    if (count >= limits[i]) {
      res.set("Retry-After", String(Math.ceil((WINDOW_MS - (now - entry.startedAt)) / 1000)))
      return res.status(429).json({ error: "Too many sign-in attempts. Please try again later." })
    }
  }

  keys.forEach((key) => {
    const entry = attempts.get(key)
    if (!entry || now - entry.startedAt >= WINDOW_MS) {
      attempts.set(key, { startedAt: now, count: 1 })
    } else {
      entry.count += 1
    }
  })

  next()
}

module.exports = loginRateLimit
