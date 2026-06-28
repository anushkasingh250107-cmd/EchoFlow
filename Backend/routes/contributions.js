const express = require("express")
const Contribution = require("../models/Contribution")
const Chain = require("../models/Chain")
const DailyWrite = require("../models/DailyWrite")
const authMiddleware = require("../middleware/auth")
const rateLimitCommunity = require("../middleware/rateLimit")

const router = express.Router({ mergeParams: true })

// ─── Word count helper ────────────────────────────────────────
const countWords = (text) => {
  return text.trim().split(/\s+/).filter(Boolean).length
}

// ─── GET /chains/:id/contributions ───────────────────────────
// Get all contributions for a chain in order
// No auth needed — public chains are readable by anyone
router.get("/", async (req, res) => {
  try {
    const { id } = req.params

    // Find all contributions for this chain
    // Sort by order field — smallest first
    const contributions = await Contribution.find({ chainId: id })
      .sort({ order: 1 })
      .populate("authorId", "username displayName avatar")

    // Handle anonymous contributions
    // Replace author details with Anonymous before sending
    // The real authorId stays in MongoDB — never deleted
    const safeContributions = contributions.map((contribution) => {
      const contrib = contribution.toObject()

      if (contrib.isAnonymous) {
        contrib.authorId = {
          username: "Anonymous",
          displayName: "Anonymous",
          avatar: null,
        }
      }

      return contrib
    })

    res.status(200).json({ contributions: safeContributions })

  } catch (error) {
    console.error("Get contributions error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

// ─── GET /chains/:id/canWrite ─────────────────────────────────
// Check if the current user can write today
// Used by React to decide whether to show WriteBox
// Protected — must be logged in
router.get("/canWrite", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params

    const chain = await Chain.findById(id)

    if (!chain) {
      return res.status(404).json({ error: "Chain not found" })
    }

    // Completed chains — nobody can write
    if (chain.isComplete) {
      return res.status(200).json({
        canWrite: false,
        reason: "This chain is complete"
      })
    }

    // Friends mode — check if user is a member
    if (chain.mode === "friends") {
      const isMember = chain.members.some(
        member => member.toString() === req.userId
      )
      return res.status(200).json({
        canWrite: isMember,
        reason: isMember ? null : "You are not a member of this chain"
      })
    }

    // Community mode — check daily rate limit
    const today = new Date().toISOString().split("T")[0]
    const existing = await DailyWrite.findOne({
      userId: req.userId,
      chainId: id,
      date: today,
    })

    res.status(200).json({
      canWrite: !existing,
      reason: existing
        ? "You have already contributed today"
        : null
    })

  } catch (error) {
    console.error("Can write error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

// ─── POST /chains/:id/contributions ──────────────────────────
// Add a new contribution to a chain
// Protected — must be logged in
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params
    const { content, isAnonymous, metadata } = req.body

    // Check content exists
    if (!content || content.trim() === "") {
      return res.status(400).json({
        error: "Contribution cannot be empty"
      })
    }

    // Check word count — 500 word maximum
    const wordCount = countWords(content)
    if (wordCount > 500) {
      return res.status(400).json({
        error: `Too long — ${wordCount} words. Maximum is 500 words.`
      })
    }

    // Find the chain
    const chain = await Chain.findById(id)
    if (!chain) {
      return res.status(404).json({ error: "Chain not found" })
    }

    // Check chain is not complete
    if (chain.isComplete) {
      return res.status(400).json({
        error: "This chain is complete — no more contributions allowed"
      })
    }

    // Friends mode — check user is a member
    if (chain.mode === "friends") {
      const isMember = chain.members.some(
        member => member.toString() === req.userId
      )
      if (!isMember) {
        return res.status(403).json({
          error: "You are not a member of this chain"
        })
      }
    }

    // Community mode — check daily rate limit
    if (chain.mode === "community") {
      const today = new Date().toISOString().split("T")[0]
      const existing = await DailyWrite.findOne({
        userId: req.userId,
        chainId: id,
        date: today,
      })
      if (existing) {
        return res.status(429).json({
          error: "You have already contributed to this chain today. Come back tomorrow!"
        })
      }
    }

    // Appreciation chains cannot be anonymous
    if (chain.type === "appreciation" && isAnonymous) {
      return res.status(400).json({
        error: "Appreciation chains cannot be anonymous"
      })
    }

    // Get the next order number
    // Count existing contributions — new one gets that number
    const order = await Contribution.countDocuments({ chainId: id })

    // Save the contribution
    const contribution = await Contribution.create({
      chainId: id,
      authorId: req.userId,
      content,
      order,
      isAnonymous: isAnonymous || false,
      metadata: metadata || {},
    })

    // If community mode — save DailyWrite record
    // This prevents them writing again today
    if (chain.mode === "community") {
      const today = new Date().toISOString().split("T")[0]
      await DailyWrite.create({
        userId: req.userId,
        chainId: id,
        date: today,
      })
    }

    // Populate author details before sending back
    await contribution.populate("authorId", "username displayName avatar")

    // If anonymous — replace author details
    const responseContribution = contribution.toObject()
    if (responseContribution.isAnonymous) {
      responseContribution.authorId = {
        username: "Anonymous",
        displayName: "Anonymous",
        avatar: null,
      }
    }

    res.status(201).json({ contribution: responseContribution })

  } catch (error) {
    console.error("Add contribution error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

module.exports = router