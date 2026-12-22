import { useEffect, useState } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import api from "../api/api"

export default function InviteAccept() {
  const { token } = useParams()
  const navigate = useNavigate()

  const [preview, setPreview] = useState(null)
  const [contributions, setContributions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [joining, setJoining] = useState(false)
  const [joinError, setJoinError] = useState("")

  useEffect(() => {
    const loadInvite = async () => {
      try {
        const res = await api.get(`/invites/${token}`)

        // Already a member — go straight to the chain
        if (res.data.alreadyMember) {
          navigate(`/chains/${res.data.chainId}`)
          return
        }

        setPreview(res.data)

        // Fetch what's already been written, so they can read before joining
        const contribRes = await api.get(`/chains/${res.data.chainId}/contributions`)
        setContributions(contribRes.data.contributions)
      } catch (err) {
        setError(err.response?.data?.error || "This invite link is invalid")
      } finally {
        setLoading(false)
      }
    }

    loadInvite()
  }, [token, navigate])

  const handleAccept = async () => {
    setJoinError("")
    setJoining(true)
    try {
      const res = await api.post(`/invites/${token}/accept`)
      navigate(`/chains/${res.data.chainId}`)
    } catch (err) {
      setJoinError(err.response?.data?.error || "Failed to join this chain")
    } finally {
      setJoining(false)
    }
  }

  if (loading) return <p className="p-6 text-sm text-gray-500">Loading invite...</p>
  if (error) {
    return (
      <div className="max-w-md mx-4 sm:mx-auto mt-6 sm:mt-16 p-4 sm:p-6 border rounded-lg bg-white text-center">
        <p className="text-sm text-red-500 mb-4">{error}</p>
        <Link to="/dashboard" className="text-sm underline">Back to Dashboard</Link>
      </div>
    )
  }
  if (!preview) return null

  return (
    <div className="max-w-md mx-4 sm:mx-auto mt-6 sm:mt-16 p-4 sm:p-6 border rounded-lg bg-white">
      <p className="text-xs uppercase text-gray-400 mb-1">{preview.type}</p>
      <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Starting prompt</p>
<h1 className="text-lg font-semibold mb-2 text-pink-700 bg-rose-300 rounded-xl border-pink-300 px-3 py-2 break-words">
  {preview.prompt}
</h1>
      <p className="text-sm text-pink-500 mb-4">
        {preview.memberCount} of 6 members &middot; invited by{" "}
        {preview.createdBy?.displayName || preview.createdBy?.username}
      </p>

      <div className="flex -space-x-2 mb-6">
        {preview.members.map((m) => (
          <div
            key={m._id}
            title={m.displayName}
            className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-xs font-medium"
          >
            {m.displayName?.[0]?.toUpperCase() || "?"}
          </div>
        ))}
      </div>

      {contributions.length > 0 ? (
        <div className="mb-6">
          <p className="text-xs font-medium text-gray-500 mb-2">
            What's been written so far:
          </p>
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
            {contributions.map((c, index) => {
              const authorName = c.isAnonymous
                ? "Anonymous"
                : c.authorId?.displayName || c.authorId?.username
              return (
                <div key={c._id} className="border rounded-lg p-3 bg-gray-50">
                  <p className="text-xs text-gray-400 mb-1">
                    {authorName} &middot; para {index + 1}
                  </p>
                  <p className="text-sm text-gray-700">{c.content}</p>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-400 mb-6">
          No one has written anything yet — you'd be starting it off.
        </p>
      )}

      {joinError && <p className="text-sm text-red-500 mb-3">{joinError}</p>}

      <button
        onClick={handleAccept}
        disabled={joining}
        className="w-full bg-black hover:scale-95 hover:bg-pink-600 text-white rounded py-2 text-sm font-medium disabled:opacity-50"
      >
        {joining ? "Joining..." : "Join this chain"}
      </button>
    </div>
  )
}