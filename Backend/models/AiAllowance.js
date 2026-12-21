const mongoose = require("mongoose")

const aiAllowanceSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  requests: { type: Number, required: true },
  expiresAt: { type: Date, required: true },
}, { versionKey: false })

aiAllowanceSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

module.exports = mongoose.model("AiAllowance", aiAllowanceSchema)