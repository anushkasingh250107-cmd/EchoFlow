const express = require("express")
const User = require("../models/User")
const Chain = require("../models/Chain")

const router = express.Router()

// ─── GET /users/:id ───────────────────────────────────────────
// Get a user's public profile info
// No auth needed — profiles are public
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-passwordHash -email")

    if (!user) {
      return res.status(404).json({
        error: "User not found"
      })
    }

    res.status(200).json({ user })

  } catch (error) {
    console.error("Get user error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

// ─── GET /users/:id/chains ────────────────────────────────────
// Get all public completed chains by this user
// For the profile page
// No auth needed — public chains are visible to everyone
router.get("/:id/chains", async (req, res) => {
  try {
    // Only return chains that are:
    // 1. This user is a member of
    // 2. Public
    // 3. Complete
    const chains = await Chain.find({
      members: req.params.id,
      isPublic: true,
      isComplete: true,
    })
      .populate("createdBy", "username displayName avatar")
      .populate("members", "username displayName avatar")
      .sort({ createdAt: -1 })

    res.status(200).json({ chains })

  } catch (error) {
    console.error("Get user chains error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

module.exports = router