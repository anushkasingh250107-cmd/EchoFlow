const express = require("express")
const crypto = require("crypto")
const Invite = require("../models/Invite")
const Chain = require("../models/Chain")
const authMiddleware = require("../middleware/auth")

const router = express.Router()

// ─── POST /invites ────────────────────────────────────────────
// Generate a new invite link for a friends mode chain
// Protected — must be logged in and a member
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { chainId } = req.body

    if (!chainId) {
      return res.status(400).json({
        error: "Please provide a chainId"
      })
    }

    // Find the chain
    const chain = await Chain.findById(chainId)
    if (!chain) {
      return res.status(404).json({
        error: "Chain not found"
      })
    }

    // Only friends mode chains can have invites
    if (chain.mode !== "friends") {
      return res.status(400).json({
        error: "Community chains do not need invites"
      })
    }

    // Only members can generate invite links
    const isMember = chain.members.some(
      member => member.toString() === req.userId
    )
    if (!isMember) {
      return res.status(403).json({
        error: "Only members can generate invite links"
      })
    }

    // Check chain is not already full
    if (chain.members.length >= 6) {
      return res.status(400).json({
        error: "This chain already has 6 members"
      })
    }

    // Check chain is not complete
    if (chain.isComplete) {
      return res.status(400).json({
        error: "Cannot invite to a completed chain"
      })
    }

    // Generate invite
    // Token is generated automatically by the Invite model
    // expiresAt is set automatically to 1 hour from now
    const invite = await Invite.create({
      chainId,
      createdBy: req.userId,
    })

    // Build the full invite URL
    const inviteUrl = `${process.env.FRONTEND_URL}/invite/${invite.token}`

    res.status(201).json({
      inviteUrl,
      token: invite.token,
      expiresAt: invite.expiresAt,
    })

  } catch (error) {
    console.error("Create invite error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

// ─── GET /invites/:token ──────────────────────────────────────
// Preview an invite — shows chain details before joining
// Protected — must be logged in to preview
router.get("/:token", authMiddleware, async (req, res) => {
  try {
    const { token } = req.params

    // Find invite by token
    const invite = await Invite.findOne({ token })
    if (!invite) {
      return res.status(404).json({
        error: "This invite link is invalid or does not exist"
      })
    }

    // Check if expired
    if (invite.expiresAt < new Date()) {
      return res.status(410).json({
        error: "This invite link has expired. Ask the creator to generate a new one."
      })
    }

    // Get the chain
    const chain = await Chain.findById(invite.chainId)
      .populate("members", "username displayName avatar")
      .populate("createdBy", "username displayName avatar")

    if (!chain) {
      return res.status(404).json({
        error: "Chain not found"
      })
    }

    // Check chain is not full
    if (chain.members.length >= 6) {
      return res.status(400).json({
        error: "This chain is already full — 6 of 6 members"
      })
    }

    // Check if already a member
    const alreadyMember = chain.members.some(
      member => member._id.toString() === req.userId
    )
    if (alreadyMember) {
      // Already a member — send them straight to the chain
      return res.status(200).json({
        alreadyMember: true,
        chainId: chain._id,
      })
    }

    // All checks passed — return chain preview
    res.status(200).json({
      chainId: chain._id,
      type: chain.type,
      mode: chain.mode,
      prompt: chain.prompt,
      memberCount: chain.members.length,
      members: chain.members,
      createdBy: chain.createdBy,
      expiresAt: invite.expiresAt,
    })

  } catch (error) {
    console.error("Get invite error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

// ─── POST /invites/:token/accept ──────────────────────────────
// Join a chain using an invite token
// Protected — must be logged in
router.post("/:token/accept", authMiddleware, async (req, res) => {
  try {
    const { token } = req.params

    // Find the invite
    const invite = await Invite.findOne({ token })
    if (!invite) {
      return res.status(404).json({
        error: "This invite link is invalid"
      })
    }

    // Check not expired
    if (invite.expiresAt < new Date()) {
      return res.status(410).json({
        error: "This invite link has expired"
      })
    }

    // Get the chain
    const chain = await Chain.findById(invite.chainId)
    if (!chain) {
      return res.status(404).json({
        error: "Chain not found"
      })
    }

    // Check not full
    if (chain.members.length >= 6) {
      return res.status(400).json({
        error: "This chain is already full"
      })
    }

    // Add user to chain members
    // $addToSet prevents duplicates if button clicked twice
    await Chain.findByIdAndUpdate(
      invite.chainId,
      { $addToSet: { members: req.userId } }
    )

    // Mark invite as accepted
    await Invite.findOneAndUpdate(
      { token },
      { status: "accepted" }
    )

    // Return chainId so React can navigate to the chain
    res.status(200).json({
      chainId: invite.chainId,
      message: "You have joined the chain successfully"
    })

  } catch (error) {
    console.error("Accept invite error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

module.exports = router