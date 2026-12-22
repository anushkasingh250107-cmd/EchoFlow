import { useParams, useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import api from "../api/api"
import { useAuth } from "../context/AuthContext"

export default function Chain() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [chain, setChain] = useState(null)
  const [contributions, setContributions] = useState([])
  const [canWrite, setCanWrite] = useState(false)
  const [writeReason, setWriteReason] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [content, setContent] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [suggestions, setSuggestions] = useState([])
  const [suggesting, setSuggesting] = useState(false)
  const [suggestionError, setSuggestionError] = useState("")

  const [inviteUrl, setInviteUrl] = useState("")
  const [inviteError, setInviteError] = useState("")
  const [copied, setCopied] = useState(false)
  const [copyMessage, setCopyMessage] = useState("")

  const [deleting, setDeleting] = useState(false)

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0

  const loadChainData = async () => {
    try {
      const [chainRes, contribRes] = await Promise.all([
        api.get(`/chains/${id}`),
        api.get(`/chains/${id}/contributions`),
      ])
      setChain(chainRes.data.chain)
      setContributions(contribRes.data.contributions)

      const canWriteRes = await api.get(`/chains/${id}/contributions/canWrite`)
      setCanWrite(canWriteRes.data.canWrite)
      setWriteReason(canWriteRes.data.reason || "")
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load this chain")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadChainData()
  }, [id])

  const handleSubmitContribution = async (e) => {
    e.preventDefault()
    setSubmitError("")
    setSubmitting(true)
    try {
      await api.post(`/chains/${id}/contributions`, { content })
      setContent("")
      await loadChainData()
    } catch (err) {
      setSubmitError(err.response?.data?.error || "Failed to submit")
    } finally {
      setSubmitting(false)
    }
  }

  const handleGetSuggestions = async () => {
    setSuggestionError("")
    setSuggestions([])
    setSuggesting(true)
    try {
      const response = await api.post(`/ai/chains/${id}/suggestions`)
      setSuggestions(response.data.suggestions || [])
    } catch (err) {
      setSuggestionError(err.response?.data?.error || "AI suggestions are unavailable right now.")
    } finally {
      setSuggesting(false)
    }
  }
  const handleTogglePrivacy = async () => {
    try {
      const res = await api.patch(`/chains/${id}/privacy`, { isPublic: !chain.isPublic })
      setChain(res.data.chain)
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update privacy")
    }
  }

  const handleMarkComplete = async () => {
    try {
      const res = await api.patch(`/chains/${id}/complete`)
      setChain(res.data.chain)
    } catch (err) {
      setError(err.response?.data?.error || "Failed to mark complete")
    }
  }

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this chain? This cannot be undone."
    )
    if (!confirmed) return

    setDeleting(true)
    try {
      await api.delete(`/chains/${id}`)
      navigate("/dashboard")
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete chain")
    } finally {
      setDeleting(false)
    }
  }

  const handleGenerateInvite = async () => {
    setInviteError("")
    try {
      const res = await api.post("/invites", { chainId: id })
      setInviteUrl(res.data.inviteUrl)
    } catch (err) {
      setInviteError(err.response?.data?.error || "Failed to generate invite")
    }
  }

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setCopied(true)
      setCopyMessage("Share this link with your friends!")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setInviteError("Failed to copy — please copy the link manually")
    }
  }

  const getInitials = (name) => {
    if (!name) return "?"
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase()
  }

  if (loading) return <p className="p-6 text-sm text-gray-500">Loading chain...</p>
  if (error) return <p className="p-6 text-sm text-red-500">{error}</p>
  if (!chain) return null

  return (
    <div className="max-w-2xl text-white mx-auto p-4 sm:p-6">

      {/* Header */}
      <div className="flex justify-between items-start mb-4 flex-wrap gap-3">
        <div className="min-w-0 break-words">
          <span className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-700 uppercase font-medium">
            {chain.type}
          </span>
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Starting theme</p>
          <h1 className="text-xl font-bold mb-1 bg-rose-200 border-2 rounded-lg text-pink-700 px-3 py-1 break-words">
            {chain.prompt}
          </h1>
          <p className="text-sm bg-brown-100 text-white rounded-lg">
            {chain.mode === "friends"
              ? `Friends mode · ${chain.members.length} of 6 members`
              : "Community mode"}
            {" · "}
            {chain.isPublic ? " Public" : " Private"}
          </p>
        </div>

        <div className="flex gap-2 flex-wrap">
          {chain.mode === "friends" && !chain.isComplete && (
            <>
              <button
                onClick={handleGenerateInvite}
                className="text-sm px-3 py-2 border rounded bg-rose-400 text-white hover:scale-95"
              >
                Invite friend
              </button>
              <button
                onClick={handleTogglePrivacy}
                className="text-xs px-3 py-1.5 border rounded bg-rose-400 text-white hover:scale-95"
              >
                Make {chain.isPublic ? "private" : "public"}
              </button>
            </>
          )}
          {!chain.isComplete && (
            <button
              onClick={handleMarkComplete}
              className="text-xs px-3 py-1.5 border rounded bg-rose-400 text-white hover:scale-95"
            >
              Mark complete
            </button>
          )}
          {chain.createdBy?._id === user._id && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="text-xs px-3 py-1.5 border rounded text-red-600 border-red-300 hover:scale-95"
            >
              {deleting ? "Deleting..." : " 🗑️"}
            </button>
          )}
        </div>
      </div>

      {/* Invite link box */}
      {inviteUrl && (
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-2">
          <div className="flex-1 p-3 border rounded bg-gray-50 text-sm break-all text-gray-800">
            {inviteUrl}
          </div>
          <button
            onClick={handleCopyInvite}
            className="text-xs px-3 py-2 border rounded hover:scale-105 whitespace-nowrap bg-pink-400"
          >
            {copied ? "Copied!" : "Copy"}
          </button>
          {copyMessage && <p className="text-xs text-gray-400">{copyMessage}</p>}
        </div>
      )}
      {inviteError && <p className="text-sm text-red-400 mb-4">{inviteError}</p>}

      {/* Contributions feed */}
      <div className="flex flex-col gap-3 mb-6">
        {contributions.length === 0 && (
          <p className="text-sm text-gray-500">No contributions yet — be the first to write.</p>
        )}
        {contributions.map((c, index) => {
          const authorName = c.isAnonymous ? "Anonymous" : c.authorId?.displayName || c.authorId?.username
          return (
            <div key={c._id} className="min-w-0 break-words border rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium">
                  {c.isAnonymous ? "?" : getInitials(authorName)}
                </div>
                <span className="text-sm text-white font-medium">{authorName}</span>
                <span className="text-xs text-gray-400">· para {index + 1}</span>
              </div>
              <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{c.content}</p>
            </div>
          )
        })}
      </div>

      {/* Write box */}
      {chain.isComplete ? (
        <p className="text-sm text-gray-500 text-center">This chain is complete.</p>
      ) : (
        <div className="border rounded-xl p-4 bg-gray-50">
          {!canWrite && (
            <p className="text-xs text-gray-500 mb-2">
              {writeReason || "Waiting on a friend to post next"}
            </p>
          )}
          <form onSubmit={handleSubmitContribution}>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={!canWrite || submitting}
              placeholder={canWrite ? "Continue the story..." : ""}
              rows={4}
              className="w-full border rounded p-2 text-sm resize-y text-gray-800 placeholder-gray-400 disabled:bg-gray-100 disabled:text-gray-400"
            />
            <div className="flex justify-between items-center mt-2">
              <span className={`text-xs ${wordCount > 500 ? "text-red-500" : "text-gray-400"}`}>
                {wordCount} / 500 words
              </span>
              <button
                type="submit"
                disabled={!canWrite || submitting || wordCount === 0 || wordCount > 500}
                className="bg-black text-white text-sm px-4 py-1.5 rounded disabled:opacity-40"
              >
                {submitting ? "Submitting..." : "Submit"}
              </button>
            </div>
            {submitError && <p className="text-xs text-red-500 mt-2">{submitError}</p>}
            {chain.type === "story" && canWrite && (
              <div className="mt-3 space-y-2">
                <button
                  type="button"
                  onClick={handleGetSuggestions}
                  disabled={suggesting || submitting}
                  className="text-sm px-3 py-2 rounded border border-rose-300 text-rose-700 disabled:opacity-50"
                >
                  {suggesting ? "Thinking of ideas..." : "Suggest what happens next"}
                </button>
                <p className="text-xs text-gray-500">
                  Recent story text is sent to Google Gemini. Google may use free-tier prompts and responses to improve its products, so avoid private details. Review, edit, or ignore ideas; nothing is added automatically.
                </p>
                {suggestionError && <p role="alert" className="text-xs text-red-500">{suggestionError}</p>}
                {suggestions.length > 0 && (
                  <div className="space-y-2" aria-live="polite">
                    {suggestions.map((suggestion, index) => (
                      <div key={`${index}-${suggestion.slice(0, 20)}`} className="rounded border border-rose-200 bg-white p-3 text-gray-800">
                        <p className="text-sm">{suggestion}</p>
                        <button
                          type="button"
                          onClick={() => setContent((current) => current.trim() ? `${current.trim()}\n\n${suggestion}` : suggestion)}
                          className="mt-2 text-xs font-medium text-rose-700 underline"
                        >
                          Add to my draft
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </form>
        </div>
      )}
    </div>
  )
}