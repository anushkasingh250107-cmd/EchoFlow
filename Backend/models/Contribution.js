const mongoose = require("mongoose")

// Word count function — same one used in Express route and React
const countWords = (text) => {
  return text.trim().split(/\s+/).filter(Boolean).length
}

const contributionSchema = new mongoose.Schema(
  {
    // Which chain this contribution belongs to
    chainId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chain",
      required: true,
    },

    // Who wrote this — always stored even if anonymous
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // The actual text the person wrote
    content: {
      type: String,
      required: true,
      minlength: [1, "Contribution cannot be empty"],
      validate: {
        validator: function (text) {
          return countWords(text) <= 500
        },
        message: "Contribution cannot exceed 500 words",
      },
    },

    // Position in the chain — first contribution = 0, second = 1
    // This keeps contributions in correct order always
    order: {
      type: Number,
      required: true,
    },

    // Community mode — user can choose to hide their identity
    // authorId is still stored for moderation
    // but frontend shows "Anonymous" when this is true
    isAnonymous: {
      type: Boolean,
      default: false,
    },

    // Extra info specific to each chain type
    // Story    → metadata: {}
    // Debate   → metadata: { position: "for" or "against" }
    // Perspect → metadata: { role: "student" or "journalist" etc }
    // Apprecia → metadata: { subjectName: "Kavya" }
    metadata: {
      type: Object,
      default: {},
    },
  },
  { timestamps: true }
)

// Index for fast querying — get all contributions for a chain in order
// Without this MongoDB scans every document — slow for large chains
contributionSchema.index({ chainId: 1, order: 1 })

module.exports = mongoose.model("Contribution", contributionSchema)