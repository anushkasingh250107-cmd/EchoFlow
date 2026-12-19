const express = require("express")
const crypto = require("crypto")
const bcrypt = require("bcryptjs")
const User = require("../models/User")
const sendPasswordResetEmail = require("../services/sendPasswordResetEmail")
const passwordResetRequestLimit = require("../middleware/passwordResetRequestLimit")

const router = express.Router()
const RESET_WINDOW_MS = 15 * 60 * 1000
const resetAttempts = new Map()

const resetSubmissionLimit = (req, res, next) => {
  const now = Date.now()
  const ip = req.ip || req.socket.remoteAddress || "unknown"
  const key = `reset:${ip}`
  for (const [bucketKey, entry] of resetAttempts) {
    if (now - entry.startedAt >= RESET_WINDOW_MS) resetAttempts.delete(bucketKey)
  }
  const entry = resetAttempts.get(key)
  if (entry && now - entry.startedAt < RESET_WINDOW_MS && entry.count >= 10) {
    res.set("Retry-After", String(Math.ceil((RESET_WINDOW_MS - (now - entry.startedAt)) / 1000)))
    return res.status(429).json({ error: "Too many requests. Please try again later." })
  }
  if (!entry || now - entry.startedAt >= RESET_WINDOW_MS) resetAttempts.set(key, { startedAt: now, count: 1 })
  else entry.count += 1
  next()
}

router.post("/forgot-password", passwordResetRequestLimit, async (req, res) => {
  if (!process.env.RESEND_API_KEY || !process.env.RESET_EMAIL_FROM || !process.env.FRONTEND_URL) {
    return res.status(503).json({ error: "Password reset is temporarily unavailable. Please try again later." })
  }

  try {
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : ""
    if (email) {
      const user = await User.findOne({ email })
      if (user) {
        const rawToken = crypto.randomBytes(32).toString("hex")
        const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex")
        user.passwordResetTokenHash = tokenHash
        user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000)
        await user.save()

        const frontendUrl = process.env.FRONTEND_URL.replace(/\/$/, "")
        const resetUrl = `${frontendUrl}/reset-password#token=${rawToken}`
        try {
          await sendPasswordResetEmail({ to: user.email, resetUrl })
        } catch {
          console.error("Password reset email delivery failed")
        }
      }
    }

    return res.status(200).json({
      message: "If an account exists for that email, a password reset link has been sent.",
    })
  } catch {
    console.error("Password reset request failed")
    return res.status(200).json({
      message: "If an account exists for that email, a password reset link has been sent.",
    })
  }
})

router.post("/reset-password", resetSubmissionLimit, async (req, res) => {
  try {
    const { token, password } = req.body || {}
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/i.test(token)) {
      return res.status(400).json({ error: "This reset link is invalid or expired. Request a new one." })
    }
    if (typeof password !== "string" || password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({ error: "Password must be at least 12 characters and no more than 72 bytes." })
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex")
    const candidate = await User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { $gt: new Date() },
    }).select("_id")
    if (!candidate) {
      return res.status(400).json({ error: "This reset link is invalid or expired. Request a new one." })
    }

    const passwordHash = await bcrypt.hash(password, 12)
    const updated = await User.updateOne(
      {
        _id: candidate._id,
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { $gt: new Date() },
      },
      {
        $set: { passwordHash },
        $inc: { tokenVersion: 1 },
        $unset: { passwordResetTokenHash: 1, passwordResetExpiresAt: 1 },
      }
    )
    if (updated.modifiedCount !== 1) {
      return res.status(400).json({ error: "This reset link is invalid or expired. Request a new one." })
    }

    return res.status(200).json({ message: "Password updated. You can now log in." })
  } catch {
    console.error("Password reset completion failed")
    return res.status(500).json({ error: "Unable to reset your password right now. Please try again." })
  }
})

module.exports = router
