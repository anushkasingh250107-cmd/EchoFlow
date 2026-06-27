const mongoose = require("mongoose")
const dotenv = require("dotenv")

dotenv.config()

// Import the Prompt model
const Prompt = require("./models/Prompt")

// All your starting prompts — 5 per chain type = 20 total
const prompts = [

  // ─── Story prompts ───────────────────────────────────────────
  {
    type: "story",
    genre: "mystery",
    content: "The map said the village should be here. But there was nothing — just an old well and a dog that wouldn't stop staring."
  },
  {
    type: "story",
    genre: "thriller",
    content: "She found the letter buried under her grandmother's floorboards — dated three years from now."
  },
  {
    type: "story",
    genre: "mystery",
    content: "He had been missing for eleven years. The voicemail he left me was dated yesterday."
  },
  {
    type: "story",
    genre: "fantasy",
    content: "The dragon was small — barely the size of a cat — and it kept sneezing fire onto my homework."
  },
  {
    type: "story",
    genre: "thriller",
    content: "Every morning at 7am my neighbour leaves a red envelope outside my door. I have never opened one. Until today."
  },

  // ─── Debate prompts ──────────────────────────────────────────
  {
    type: "debate",
    content: "Social media has done more harm than good to human relationships and mental health."
  },
  {
    type: "debate",
    content: "Artificial intelligence will create more jobs than it destroys over the next decade."
  },
  {
    type: "debate",
    content: "University education is no longer worth the time and money it costs in today's world."
  },
  {
    type: "debate",
    content: "Smartphones should be completely banned in schools for students under 16."
  },
  {
    type: "debate",
    content: "Fame and public attention do more damage than good to a person's mental wellbeing."
  },

  // ─── Perspective prompts ─────────────────────────────────────
  {
    type: "perspective",
    content: "A massive protest breaks out in the city centre at noon. Thousands of people fill the streets."
  },
  {
    type: "perspective",
    content: "A new shopping mall opens in a small town, replacing the old marketplace that existed for 50 years."
  },
  {
    type: "perspective",
    content: "A 16 year old student goes viral overnight for a video they posted without thinking."
  },
  {
    type: "perspective",
    content: "A wildfire breaks out near a small village and the evacuation order comes at midnight."
  },
  {
    type: "perspective",
    content: "The last bookshop in the neighbourhood puts up a closing down sign on a Monday morning."
  },

  // ─── Appreciation prompts ────────────────────────────────────
  {
    type: "appreciation",
    content: "Courage"
  },
  {
    type: "appreciation",
    content: "Kindness"
  },
  {
    type: "appreciation",
    content: "Resilience"
  },
  {
    type: "appreciation",
    content: "Loyalty"
  },
  {
    type: "appreciation",
    content: "Creativity"
  },

]

// Connect to MongoDB, clear old prompts, insert new ones, disconnect
const seedDB = async () => {
  try {
    // Connect to your local MongoDB
    await mongoose.connect(process.env.MONGO_URI)
    console.log("MongoDB connected")

    // Delete any existing prompts first
    // So running this file twice does not create duplicates
    await Prompt.deleteMany({})
    console.log("Old prompts cleared")

    // Insert all 20 prompts at once
    await Prompt.insertMany(prompts)
    console.log("20 prompts inserted successfully")

    // Disconnect cleanly after done
    await mongoose.disconnect()
    console.log("MongoDB disconnected")

    // Exit the process successfully
    process.exit(0)

  } catch (error) {
    console.error("Seed error:", error)
    process.exit(1)
  }
}

// Run the function
seedDB()