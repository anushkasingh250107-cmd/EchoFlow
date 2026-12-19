const crypto = require("crypto")

const buckets = new Map()
const WINDOW_MS = 15 * 60 * 1000
const MAX_PER_IP = 5
const MAX_PER_EMAIL = 3

const passwordResetRequestLimit = (req, res, next) => {
  const now = Date.now()
  const ip = req.ip || req.socket.remoteAddress || "unknown"
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : ""
  const emailKey = email ? `email:${crypto.createHash("sha256").update(email).digest("hex")}` : null

  for (const [key, entry] of buckets) {
    if (now - entry.startedAt >= WINDOW_MS) buckets.delete(key)
  }

  const checks = [[`ip:${ip}`, MAX_PER_IP]]
  if (emailKey) checks.push([emailKey, MAX_PER_EMAIL])
  for (const [key, limit] of checks) {
    const entry = buckets.get(key)
    if (entry && now - entry.startedAt < WINDOW_MS && entry.count >= limit) {
      res.set("Retry-After", String(Math.ceil((WINDOW_MS - (now - entry.startedAt)) / 1000)))
      return res.status(429).json({ error: "Too many requests. Please try again later." })
    }
  }

  for (const [key] of checks) {
    const entry = buckets.get(key)
    if (!entry || now - entry.startedAt >= WINDOW_MS) buckets.set(key, { startedAt: now, count: 1 })
    else entry.count += 1
  }
  next()
}

module.exports = passwordResetRequestLimit
