import { useEffect, useRef, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import api from "../api/api"

const TYPES = ["story", "debate", "perspective", "appreciation"]

const PROMPT_LABEL = {
  story: "Starting prompt",
  debate: "Debate topic",
  perspective: "The event",
  appreciation: "Who/what to appreciate",
}

const WRITE_LABEL = {
  story: "Continue the story...",
  debate: "Share your argument...",
  perspective: "Share your perspective...",
  appreciation: "Write your appreciation...",
}

export default function NewChain() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [type, setType] = useState(searchParams.get("type") || "story")
  const [mode, setMode] = useState("friends")
  const [promptText, setPromptText] = useState("")
  const [loadingPrompt, setLoadingPrompt] = useState(false)
  const [promptError, setPromptError] = useState("")

  const [suggestions, setSuggestions] = useState([])
  const [suggesting, setSuggesting] = useState(false)
  const [suggestionError, setSuggestionError] = useState("")
  const suggestionRequest = useRef(0)
  const [content, setContent] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const isAppreciation = type === "appreciation"
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0

  const fetchRandomPrompt = async (chainType) => {
    setPromptError("")
    setLoadingPrompt(true)
    try {
      const res = await api.get(`/prompts/random?type=${chainType}`)
      setPromptText(res.data.prompt.content)
    } catch (err) {
      setPromptError(err.response?.data?.error || "Failed to get a topic")
    } finally {
      setLoadingPrompt(false)
    }
  }

  // Automatically fetch a topic as soon as the page loads / type changes
  useEffect(() => {
    fetchRandomPrompt(type)
  }, [type])

  const handleTypeChange = (t) => {
    setType(t)
    if (t === "appreciation") setMode("friends")
    setContent("")
  }

  const handleGetSuggestions = async () => {
    const request = ++suggestionRequest.current
    setSuggesting(true)
    setSuggestionError("")
    setSuggestions([])
    try {
      const res = await api.post("/ai/draft-suggestions", { type, prompt: promptText })
      if (request === suggestionRequest.current) setSuggestions(res.data.suggestions || [])
    } catch (err) {
      if (request === suggestionRequest.current) {
        setSuggestionError(err.response?.data?.error || "AI suggestions are unavailable right now.")
      }
    } finally {
      if (request === suggestionRequest.current) setSuggesting(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    if (wordCount === 0) {
      setError("Write something before starting the chain")
      return
    }
    if (wordCount > 500) {
      setError(`Too long — ${wordCount} words. Maximum is 500.`)
      return
    }

    setLoading(true)
    try {
      // Step 1: create the chain with the fetched prompt
      const chainRes = await api.post("/chains", { type, mode, prompt: promptText })
      const chainId = chainRes.data.chain._id

      // Step 2: submit the user's first contribution to it
      await api.post(`/chains/${chainId}/contributions`, { content })

      navigate(`/chains/${chainId}`)
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create chain")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-4 sm:mx-auto mt-6 sm:mt-12 p-4 sm:p-6 border rounded-lg bg-white">
      <h1 className="text-xl font-semibold mb-6">Create a new chain</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="text-sm font-medium block mb-2">Type</label>
          <div className="grid grid-cols-2 gap-2">
            {TYPES.map((t) => (
              <button
                type="button"
                key={t}
                onClick={() => handleTypeChange(t)}
                className={`text-sm px-3 py-2 rounded hover:scale-95 hover:bg-rose-400  border ${
                  type === t ? "bg-black text-white" : "text-brown-600"
                }`}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium block mb-2">Mode</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode("friends")}
              className={`text-sm px-3 py-2 rounded border ${
                mode === "friends" ? "bg-black text-white" : "text-gray-600"
              }`}
            >
              Friends
            </button>
            <button
              type="button"
              onClick={() => !isAppreciation && setMode("community")}
              disabled={isAppreciation}
              className={`text-sm px-3 py-2 rounded border ${
                mode === "community" ? "bg-black text-white" : "text-gray-600"
              } ${isAppreciation ? "opacity-40 cursor-not-allowed" : ""}`}
            >
              Community
            </button>
          </div>
          {isAppreciation && (
            <p className="text-xs text-gray-500 mt-1">
              Appreciation chains can only be created in Friends mode
            </p>
          )}
        </div>

        {/* The topic — auto-fetched, shown prominently */}
        <div>
          {loadingPrompt ? (
            <p className="text-sm text-gray-400 italic">Getting a topic...</p>
          ) : promptText ? (
            <div className="pl-3 py-2 bg-gray-50 rounded">
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">
                {PROMPT_LABEL[type]}
              </p>
              <p className="text-sm font-medium text-pink-700">{promptText}</p>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => fetchRandomPrompt(type)}
            disabled={loadingPrompt}
            className="mt-2 text-xs underline text-gray-500 disabled:opacity-50"
          >
            Get a different topic
          </button>

          {promptError && <p className="text-xs text-red-500 mt-1">{promptError}</p>}
        </div>

        <section className="space-y-2" aria-label="AI suggestions">
          <button
            type="button"
            onClick={handleGetSuggestions}
            disabled={suggesting || loadingPrompt || !promptText}
            className="text-sm px-3 py-2 rounded border border-rose-300 text-rose-700 disabled:opacity-50"
          >
            {suggesting ? "Thinking of ideas..." : "Suggest ideas with Gemini"}
          </button>
          <p className="text-xs text-gray-500">The selected topic is sent to Google Gemini. Avoid private details.</p>
          {suggestionError && <p role="alert" className="text-xs text-red-500">{suggestionError}</p>}
          <div className="space-y-2" aria-live="polite">
            {suggestions.map((suggestion, index) => (
              <div key={`${index}-${suggestion}`} className="rounded border border-rose-200 bg-white p-3 text-gray-800">
                <p className="text-sm">{suggestion}</p>
                <button
                  type="button"
                  onClick={() => setContent((current) => current.trim() ? `${current.trim()}\n\n${suggestion}` : suggestion)}
                  className="mt-2 text-xs font-medium text-rose-700 underline"
                >Add to my draft</button>
              </div>
            ))}
          </div>
        </section>

        {/* Space to write their first thought, right here */}
        <div>
          <label className="text-sm font-medium block mb-2">Your thoughts</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={5}
            placeholder={WRITE_LABEL[type]}
            className="w-full border rounded px-3 py-2 text-sm resize-y min-h-32"
          />
          <p className={`text-xs mt-1 ${wordCount > 500 ? "text-red-500" : "text-gray-400"}`}>
            {wordCount} / 500 words
          </p>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={loading || loadingPrompt || wordCount === 0}
          className="w-full active:scale-95 bg-rose-600 text-white rounded-full py-2 text-sm font-medium disabled:opacity-40"
        >
          {loading ? "Creating..." : "Start this chain"}
        </button>
      </form>
    </div>
  )
}
