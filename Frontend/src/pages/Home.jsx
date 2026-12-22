import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import api from "../api/api"
import { useAuth } from "../context/AuthContext"

const TYPE_INFO = [
  { type: "story", label: "🕮 Story Flow", desc: "Build stories, one para at a time", modes: ["friends", "community"] },
  { type: "debate", label: "⋆𓆩⚔𓆪⋆ Debate Flow", desc: "Present arguments, counter arguments and keep the conversation going", modes: ["friends", "community"] },
  { type: "perspective", label: "🗫 Perspective Flow", desc: "Explore the same event from different viewpoints", modes: ["friends", "community"] },
  { type: "appreciation", label: "𖹭𓆩❤︎𓆪 Appreciation Flow", desc: "Build the bond stronger", modes: ["friends"] },
]

export default function Home() {
  const { user } = useAuth()
  const [chains, setChains] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [filter, setFilter] = useState("all")
  const [stats, setStats] = useState({ total: 0, completed: 0, contributions: 0 })

  useEffect(() => {
    const loadChains = async () => {
      try {
        const res = await api.get("/chains/mine")
        const myChains = res.data.chains

        let myContributionCount = 0

        const enriched = await Promise.all(
          myChains.map(async (chain) => {
            try {
              const contribRes = await api.get(`/chains/${chain._id}/contributions`)
              const contributions = contribRes.data.contributions
              const last = contributions[contributions.length - 1] || null

              myContributionCount += contributions.filter(
                (c) => c.authorId?._id === user._id
              ).length

              return { ...chain, lastContribution: last }
            } catch {
              return { ...chain, lastContribution: null }
            }
          })
        )

        setChains(enriched)
        setStats({
          total: enriched.length,
          completed: enriched.filter((c) => c.isComplete).length,
          contributions: myContributionCount,
        })
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load your chains")
      } finally {
        setLoading(false)
      }
    }

    loadChains()
  }, [user._id])

  const getStatus = (chain) => {
    if (chain.isComplete) return "Complete"
    if (!chain.lastContribution) return "Start the story"
    if (chain.mode === "friends") {
      const lastAuthorId = chain.lastContribution.authorId?._id
      return lastAuthorId === user._id ? "Waiting on a friend" : "Your turn to write"
    }
    return "Community chain"
  }

  const filteredChains = filter === "all" ? chains : chains.filter((c) => c.type === filter)

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">

      {/* Welcome + actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
  <div>
    <p className="font-script text-3xl text-white italic">
      welcome {user.displayName}
    </p>
    {/* <h1 className="font-heading text-4xl font-bold text-white"> */}
    <h1 className="font-script text-3xl text-white italic">
      Create, Collaborate, Connect
    </h1>
  </div>
  <div className="flex flex-wrap gap-3">
    <Link to="/explore" className="bg-rose-300 hover:scale-95 px-4 py-2 rounded font-medium">
      Explore Chains
    </Link>
    <Link to="/chains/new" className="bg-rose-300 hover:scale-95 px-4 py-2 rounded font-medium">
      Create Chain
    </Link>
  </div>
</div>

      {/* Stats + type cards layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10 ">

        {/* Stats column */}
        <div className="space-y-4">
          <div className="bg-rose-200 rounded p-4 flex justify-between">
            <span>Total flows</span>
            <span>{stats.total} till now</span>
          </div>
          <div className="bg-rose-200 rounded p-4 flex justify-between">
            <span>Completed flows</span>
            <span>{stats.completed} till now</span>
          </div>
          <div className="bg-rose-200 rounded p-4 flex justify-between">
            <span>Contributions</span>
            <span>{stats.contributions} till now</span>
          </div>
        </div>

        {/* Static type cards */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {TYPE_INFO.map((t) => (
            <div key={t.type} className="bg-rose-300 rounded p-4">
              <h3 className="font-semibold mb-1">{t.label}</h3>
              <p className="text-sm mb-3">{t.desc}</p>
              <div className="flex items-center justify-between">
                <Link
                  to={`/chains/new?type=${t.type}`}
                  className="bg-black hover:scale-95 hover:bg-pink-600 text-white text-xs px-3 py-1 rounded"
                >
                  begin →
                </Link>
                <span className="text-xs">
                  {t.modes.includes("friends") && "𓀤𓀥 Friends mode"}{" "}
                  {t.modes.includes("community") && "𐀪𐀪𐀪 Community mode"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* My chains list */}
      <div className="flex items-center text-white justify-between mb-4">
        <h2 className="text-lg text-white font-medium">My chains</h2>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {["all", "story", "debate", "perspective", "appreciation"].map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`text-sm px-3 py-1 rounded ${filter === t ? "bg-gray-100 font-medium" : "text-gray-500"}`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {loading && <p className="text-sm text-gray-500">Loading your chains...</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && !error && filteredChains.length === 0 && (
        <p className="text-sm text-gray-500">No chains in this category yet.</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredChains.map((chain) => (
          <Link
            key={chain._id}
            to={`/chains/${chain._id}`}
            className="min-w-0 break-words border rounded-xl bg-rose-300 p-4 hover:border-gray-400 transition"
          >
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs px-2 py-0.5 rounded bg-gray-100">{chain.type}</span>
              <span className="text-white-400 text-sm">{chain.isPublic ? "𐀪𐀪𐀪 " : "𓀤𓀥"}</span>
            </div>
            <p className="text-sm font-medium mb-1 line-clamp-2">{chain.prompt}</p>
            {chain.lastContribution && (
              <p className="text-xs text-white-500 mb-2 line-clamp-2">
                "{chain.lastContribution.content}"
              </p>
            )}
            <p className="text-xs text-white-500 mb-2">
              {chain.mode === "friends"
                ? `Friends mode · ${chain.members.length} of 6 members`
                : "Community mode · Public"}
            </p>
            <div className="border-t pt-2 flex justify-between items-center">
              <span className="text-xs text-white-400">{getStatus(chain)}</span>
              <span className="text-white-400 text-sm">→</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}