const express = require("express")
const Chain = require("../models/Chain")
const authMiddleware = require("../middleware/auth")
const Contribution = require("../models/Contribution")
const Invite = require("../models/Invite")
const DailyWrite = require("../models/DailyWrite")

const router = express.Router()

// ─── POST /chains ─────────────────────────────────────────────
// Create a new chain
// Protected — must be logged in
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { type, mode, prompt } = req.body

    // Check all fields are present
    if (!type || !mode || !prompt) {
      return res.status(400).json({
        error: "Please provide type, mode and prompt"
      })
    }

    // Check type is valid
    const validTypes = ["story", "debate", "perspective", "appreciation"]
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        error: "Invalid chain type"
      })
    }

    // Check mode is valid
    const validModes = ["friends", "community"]
    if (!validModes.includes(mode)) {
      return res.status(400).json({
        error: "Invalid mode"
      })
    }

    // Appreciation chains cannot be community mode
    if (type === "appreciation" && mode === "community") {
      return res.status(400).json({
        error: "Appreciation chains can only be created in friends mode"
      })
    }

    // Community chains are always public
    // Friends chains start as private
    const isPublic = mode === "community"

    // Create the chain
    // Creator is automatically added as first member
    const chain = await Chain.create({
      type,
      mode,
      prompt,
      isPublic,
      createdBy: req.userId,
      members: [req.userId],
    })

    res.status(201).json({ chain })

  } catch (error) {
    console.error("Create chain error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

// ─── GET /chains ──────────────────────────────────────────────
// Get all public chains — for the explore feed
// No auth needed — anyone can see public chains
router.get("/", async (req, res) => {
  try {
    const { type, search, mode } = req.query

    const query = {
      isPublic: true,
    }

    if (type) {
      query.type = type
    }

    if (mode) {
      query.mode = mode
    }

    if (search) {
      query.prompt = { $regex: search, $options: "i" }
    }

    const chains = await Chain.find(query)
      .populate("createdBy", "username displayName avatar")
      .populate("members", "username displayName avatar")
      .sort({ createdAt: -1 })

    res.status(200).json({ chains })

  } catch (error) {
    console.error("Get chains error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

// ─── GET /chains/mine ─────────────────────────────────────────
// Get all chains the logged in user is part of
// For the dashboard page
// Protected — must be logged in
router.get("/mine", authMiddleware, async (req, res) => {
  try {
    // Find all chains where this user is in the members array
    const chains = await Chain.find({ members: req.userId })
      .populate("createdBy", "username displayName avatar")
      .populate("members", "username displayName avatar")
      .sort({ createdAt: -1 })

    res.status(200).json({ chains })

  } catch (error) {
    console.error("Get my chains error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

// ─── GET /chains/:id ──────────────────────────────────────────
// Get a single chain by its ID
// Public chains — anyone can read
// Private chains — only members can read
router.get("/:id", async (req, res) => {
  try {
    const chain = await Chain.findById(req.params.id)
      .populate("createdBy", "username displayName avatar")
      .populate("members", "username displayName avatar")

    // Chain not found
    if (!chain) {
      return res.status(404).json({ error: "Chain not found" })
    }

    // If chain is public — anyone can read it
    if (chain.isPublic) {
      return res.status(200).json({ chain })
    }

    // If chain is private — check if user is a member
    // Get token from header if it exists
    const authHeader = req.headers.authorization
    if (!authHeader) {
      return res.status(403).json({
        error: "This chain is private"
      })
    }

    const jwt = require("jsonwebtoken")
    const token = authHeader.split(" ")[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const userId = decoded.id

    // Check if this user is in the members array
    const isMember = chain.members.some(
      member => member._id.toString() === userId
    )

    if (!isMember) {
      return res.status(403).json({
        error: "This chain is private"
      })
    }

    res.status(200).json({ chain })

  } catch (error) {
    console.error("Get chain error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

// ─── PATCH /chains/:id/privacy ────────────────────────────────
// Toggle chain between public and private
// Friends mode only
// Protected — must be a member
router.patch("/:id/privacy", authMiddleware, async (req, res) => {
  try {
    const { isPublic } = req.body

    if (typeof isPublic !== "boolean") {
      return res.status(400).json({
        error: "isPublic must be true or false"
      })
    }

    const chain = await Chain.findById(req.params.id)

    if (!chain) {
      return res.status(404).json({ error: "Chain not found" })
    }

    // Community chains are always public — cannot be changed
    if (chain.mode === "community") {
      return res.status(400).json({
        error: "Community chains are always public"
      })
    }

    // Check user is a member
    const isMember = chain.members.some(
      member => member.toString() === req.userId
    )

    if (!isMember) {
      return res.status(403).json({
        error: "Only members can change privacy settings"
      })
    }

    // Update privacy
    chain.isPublic = isPublic
    await chain.save()

    res.status(200).json({
      message: `Chain is now ${isPublic ? "public" : "private"}`,
      chain
    })

  } catch (error) {
    console.error("Privacy toggle error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

// ─── PATCH /chains/:id/complete ───────────────────────────────
// Mark a chain as complete
// No more contributions allowed after this
// Protected — must be a member
router.patch("/:id/complete", authMiddleware, async (req, res) => {
  try {
    const chain = await Chain.findById(req.params.id)

    if (!chain) {
      return res.status(404).json({ error: "Chain not found" })
    }

    // Check if already complete
    if (chain.isComplete) {
      return res.status(400).json({
        error: "This chain is already complete"
      })
    }

    // Check user is a member
    const isMember = chain.members.some(
      member => member.toString() === req.userId
    )

    if (!isMember) {
      return res.status(403).json({
        error: "Only members can mark a chain complete"
      })
    }

    // Mark complete
    chain.isComplete = true
    await chain.save()

    res.status(200).json({
      message: "Chain marked as complete",
      chain
    })

  } catch (error) {
    console.error("Complete chain error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

// ─── DELETE /chains/:id ────────────────────────────────────────
// Delete a chain and everything tied to it
// Only the creator can delete
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const chain = await Chain.findById(req.params.id)

    if (!chain) {
      return res.status(404).json({ error: "Chain not found" })
    }

    // Only the creator can delete — not just any member
    if (chain.createdBy.toString() !== req.userId) {
      return res.status(403).json({
        error: "Only the creator can delete this chain"
      })
    }

    // Clean up everything tied to this chain
    await Contribution.deleteMany({ chainId: chain._id })
    await Invite.deleteMany({ chainId: chain._id })
    await DailyWrite.deleteMany({ chainId: chain._id })
    await Chain.findByIdAndDelete(chain._id)

    res.status(200).json({ message: "Chain deleted successfully" })

  } catch (error) {
    console.error("Delete chain error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

module.exports = router