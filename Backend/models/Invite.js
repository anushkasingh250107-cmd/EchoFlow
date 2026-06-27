const mongoose = require("mongoose")
const crypto = require("crypto")

const inviteSchema = new mongoose.Schema(
  {
    // Which chain this invite belongs to
    chainId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chain",
      required: true,
    },

    // Who generated this invite link
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // The unique random token that goes in the URL
    // Generated automatically — never set manually
    // Link looks like: echoflow.app/invite/a3f9b2c1d4e5f6a7...
    token: {
      type: String,
      unique: true,
      default: () => crypto.randomBytes(24).toString("hex"),
    },

    // Whether the invite has been used or not
    status: {
      type: String,
      enum: ["pending", "accepted"],
      default: "pending",
    },

    // Link expires after exactly 1 hour
    // Date.now() gives current time in milliseconds
    // 60 * 60 * 1000 = 1 hour in milliseconds
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 60 * 60 * 1000),
    },
  },
  { timestamps: true }
)

module.exports = mongoose.model("Invite", inviteSchema)