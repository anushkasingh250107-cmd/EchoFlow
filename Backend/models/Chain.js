const mongoose = require("mongoose")

const chainSchema = new mongoose.Schema(
  {
    // What type of chain this is
    type: {
      type: String,
      required: true,
      enum: ["story", "debate", "perspective", "appreciation"],
    },

    // Friends mode or Community mode
    mode: {
      type: String,
      required: true,
      enum: ["friends", "community"],
    },

    // The opening prompt — the starting line for this chain
    prompt: {
      type: String,
      required: true,
    },

    // Is this chain visible to everyone or only members
    // Community chains are always true
    // Friends chains start as false
    isPublic: {
      type: Boolean,
      default: false,
    },

    // Once marked complete no more contributions allowed
    isComplete: {
      type: Boolean,
      default: false,
    },

    // The user who created this chain
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // All users who can contribute to this chain
    // Creator is always the first member
    // Maximum 6 members for friends mode
    members: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "User",
      default: [],
    },

    // Optional title — can be added when chain is complete
    title: {
      type: String,
      default: null,
    },

    // AI generated summary — added in Phase 2
    summary: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
)

module.exports = mongoose.model("Chain", chainSchema)