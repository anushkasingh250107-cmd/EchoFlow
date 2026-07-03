import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import api from "../api/api"
import { useAuth } from "../context/AuthContext"

const TYPE_COLORS = {
  story: { bg: "bg-purple-100", text: "text-purple-700" },
  debate: { bg: "bg-amber-100", text: "text-amber-700" },
  perspective: { bg: "bg-green-100", text: "text-green-700" },
  appreciation: { bg: "bg-pink-100", text: "text-pink-700" },
}

export default function Dashboard() {
  const { user } = useAuth()
  const [chains, setChains] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filter, setFilter] = useState("all")

  useEffect(() => {
    const loadChains = async () => {
      try {
        const res = await api.get("/chains/mine")
        const myChains = res.data.chains

        // For each chain, fetch its contributions to get the last one
        // (preview text + who wrote it last, to compute turn status)
        const enriched = await Promise.all(
          myChains.map(async (chain) => {
            try {
              const contribRes = await api.get(`/chains/${chain._id}/contributions`)
              const contributions = contribRes.data.contributions
              const last = contributions[contributions.length - 1] || null
              return { ...chain, lastContribution: last }
            } catch {
              // if contributions fail to load for one chain, don't break the whole dashboard
              return { ...chain, lastContribution: null }
            }
          })
        )

        setChains(enriched)
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load your chains")
      } finally {
        setLoading(false)
      }
    }

    loadChains()
  }, [])

  const getStatus = (chain) => {
    if (chain.isComplete) return "Complete"
    if (!chain.lastContribution) return "Start the story"

    if (chain.mode === "friends") {
      const lastAuthorId = chain.lastContribution.authorId?._id
      return lastAuthorId === user._id
        ? "Waiting on a friend"
        : "Your turn to write"
    }

    return "Community chain"
  }

  const filteredChains =
    filter === "all" ? chains : chains.filter((c) => c.type === filter)

  if (loading) return <p className="p-6 text-sm text-gray-500">Loading your chains...</p>
  if (error) return <p className="p-6 text-sm text-red-500">{error}</p>

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-lg font-medium">My chains</h1>
          <p className="text-sm text-gray-500">
            {chains.length} chain{chains.length !== 1 ? "s" : ""} you're part of
          </p>
        </div>
        <Link
          to="/chains/new"
          className="bg-black text-white text-sm px-4 py-2 rounded flex items-center gap-1"
        >
          + New chain
        </Link>
      </div>

      <div className="flex gap-2 mb-6">
        {["all", "story", "debate", "perspective", "appreciation"].map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`text-sm px-3 py-1 rounded ${
              filter === t ? "bg-gray-100 font-medium" : "text-gray-500"
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {filteredChains.length === 0 ? (
        <p className="text-sm text-gray-500">No chains in this category yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredChains.map((chain) => {
            const colors = TYPE_COLORS[chain.type] || { bg: "bg-gray-100", text: "text-gray-700" }
            return (
              <Link
                key={chain._id}
                to={`/chains/${chain._id}`}
                className="border rounded-xl p-4 hover:border-gray-400 transition"
              >
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-xs px-2 py-0.5 rounded ${colors.bg} ${colors.text}`}>
                    {chain.type}
                  </span>
                  <span className="text-gray-400 text-sm">
                    {chain.isPublic ? "🌐" : "🔒"}
                  </span>
                </div>
                <p className="text-sm font-medium mb-1 line-clamp-2">{chain.prompt}</p>
                {chain.lastContribution && (
                  <p className="text-xs text-gray-500 mb-2 line-clamp-2">
                    "{chain.lastContribution.content}"
                  </p>
                )}
                <p className="text-xs text-gray-500 mb-2">
                  {chain.mode === "friends"
                    ? `Friends mode · ${chain.members.length} of 6 members`
                    : "Community mode · Public"}
                </p>
                <div className="border-t pt-2 flex justify-between items-center">
                  <span className="text-xs text-gray-400">{getStatus(chain)}</span>
                  <span className="text-gray-400 text-sm">→</span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}