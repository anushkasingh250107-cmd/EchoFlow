const express = require("express")
const Prompt = require("../models/Prompt")

const router = express.Router()

// GET /prompts/random?type=story
// Returns one random prompt for the given chain type
// No auth needed — anyone can fetch a prompt
router.get("/random", async (req, res) => {
  try {
    const { type } = req.query

    // Check type was provided
    if (!type) {
      return res.status(400).json({
        error: "Please provide a chain type"
      })
    }

    // Check type is valid
    const validTypes = ["story", "debate", "perspective", "appreciation"]
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        error: "Invalid chain type"
      })
    }

    // Pick one random prompt of this type
    // $match filters by type
    // $sample picks 1 randomly from the matched documents
    const result = await Prompt.aggregate([
      { $match: { type } },
      { $sample: { size: 1 } }
    ])

    // If no prompts found for this type
    if (!result || result.length === 0) {
      return res.status(404).json({
        error: "No prompts found for this type"
      })
    }

    res.status(200).json({
      prompt: result[0]
    })

  } catch (error) {
    console.error("Get prompt error:", error)
    res.status(500).json({ error: "Something went wrong" })
  }
})

module.exports = router