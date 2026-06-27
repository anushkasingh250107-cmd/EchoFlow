const chainTypes = {

  story: {
    // Display label shown in UI
    label: "Story Chain",

    // Short description shown on the type picker cards
    description: "Build a story together one paragraph at a time",

    // Example shown to users before they create
    example: "The map said the village should be here...",

    // Extra fields WriteBox shows for this type
    // Story needs nothing extra — just the textarea
    extraFields: [],

    // Can this type be used in community mode
    allowCommunity: true,

    // Can contributions be posted anonymously
    allowAnon: true,

    // Colour used for the badge in UI
    color: "purple",
  },

  debate: {
    label: "Debate Chain",
    description: "Argue for and against a topic with others",
    example: "Social media has done more harm than good...",

    // WriteBox shows a For/Against selector for debate
    extraFields: ["position"],

    // The two allowed values for position field
    positions: ["for", "against"],

    allowCommunity: true,
    allowAnon: true,
    color: "teal",
  },

  perspective: {
    label: "Perspective Chain",
    description: "Describe the same event from different viewpoints",
    example: "A protest breaks out in the city centre at noon...",

    // WriteBox shows a role dropdown for perspective
    extraFields: ["role"],

    // Available roles — each person picks one unique role
    roles: [
        "cse student",
        "ece student",
      "mechanical student",
      "civil student",
      "chemical student",
      "ee student",
      "student",
      "journalist",
      "police officer",
       "shopkeeper",
      "parent",
      "tourist",
      "official",
      "others"
    ],

    allowCommunity: true,
    allowAnon: true,
    color: "amber",
  },

  appreciation: {
    label: "Appreciation Chain",
    description: "Write about a friend using a positive word as inspiration",
    example: "Courage — write about someone who showed it...",

    // WriteBox shows a name input for appreciation
    extraFields: ["subjectName"],

    // Appreciation is friends only — too personal for strangers
    allowCommunity: false,

    // Cannot be anonymous — you are writing about a named friend
    allowAnon: false,

    color: "pink",
  },

}

module.exports = chainTypes