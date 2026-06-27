const mongoose = require("mongoose")

const dailyWriteSchema = new mongoose.Schema(
  {
    // Who wrote the contribution
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Which chain they wrote on
    chainId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chain",
      required: true,
    },

    // The date they wrote — stored as "YYYY-MM-DD" string
    // Example: "2026-06-27"
    // Tomorrow will be "2026-06-28" — different string
    // This is how the limit resets automatically at midnight
    // No cron job or scheduled reset ever needed
    date: {
      type: String,
      required: true,
    },
  }
)

// This is the most important line in this file
// It creates a unique compound index on all three fields together
// Meaning: one user can only have ONE record per chain per day
// If someone tries to save a duplicate — MongoDB rejects it
// Even if two requests arrive at exactly the same time
// MongoDB's index blocks the second one at the database level
dailyWriteSchema.index(
  { userId: 1, chainId: 1, date: 1 },
  { unique: true }
)

module.exports = mongoose.model("DailyWrite", dailyWriteSchema)