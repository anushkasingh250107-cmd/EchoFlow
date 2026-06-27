const mongoose = require("mongoose")

const promptSchema = new mongoose.Schema(
  {
    // Which chain type this prompt belongs to
    // One collection stores all 4 types
    // We filter by type when fetching random prompts
    type: {
      type: String,
      required: true,
      enum: ["story", "debate", "perspective", "appreciation"],
    },

    // The actual prompt text shown to the user
    content: {
      type: String,
      required: true,
      trim: true,
    },

    // Optional genre tag for story prompts
    // Examples: "mystery", "fantasy", "thriller", "comedy"
    // Not required — only useful for story type
    genre: {
      type: String,
      default: null,
    },
  },
  { timestamps: true }
)

module.exports = mongoose.model("Prompt", promptSchema)