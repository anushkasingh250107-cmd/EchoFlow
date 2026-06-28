const DailyWrite = require("../models/DailyWrite")

const rateLimitCommunity = async (req, res, next) => {
  try {
    // Get today as a string — "2026-06-27"
    const today = new Date().toISOString().split("T")[0]

    // Check if this user already wrote on this chain today
    const existing = await DailyWrite.findOne({
      userId: req.userId,
      chainId: req.params.id,
      date: today
    })

    if (existing) {
      return res.status(429).json({
        error: "You have already contributed to this chain today. Come back tomorrow!"
      })
    }

    // Not written today — allow through
    next()

  } catch (error) {
    console.error("Rate limit error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
}

module.exports = rateLimitCommunity