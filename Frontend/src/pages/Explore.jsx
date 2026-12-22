import { useEffect, useState } from "react"
import { useSearchParams, Link } from "react-router-dom"
import api from "../api/api"

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [chains, setChains] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "")

  const activeMode = searchParams.get("mode") || "all"

  useEffect(() => {
    const loadChains = async () => {
      setLoading(true)
      try {
        const params = {}
        if (searchParams.get("search")) params.search = searchParams.get("search")
        if (searchParams.get("type")) params.type = searchParams.get("type")
        if (searchParams.get("mode")) params.mode = searchParams.get("mode")

        const res = await api.get("/chains", { params })
        setChains(res.data.chains)
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load chains")
      } finally {
        setLoading(false)
      }
    }
    loadChains()
  }, [searchParams])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const next = {}
    if (searchInput) next.search = searchInput
    if (searchParams.get("mode")) next.mode = searchParams.get("mode")
    setSearchParams(next)
  }

  const handleModeFilter = (mode) => {
    const next = {}
    if (searchParams.get("search")) next.search = searchParams.get("search")
    if (mode !== "all") next.mode = mode
    setSearchParams(next)
  }

  return (
    <div className="max-w-5xl text-white mx-auto p-4 sm:p-6">
      <h1 className="text-lg font-medium mb-4 text-white">Explore public chains</h1>

      {/* Mode filter tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {["all", "community", "friends"].map((m) => (
          <button
            key={m}
            onClick={() => handleModeFilter(m)}
            className={`text-sm px-3 py-1.5 rounded ${
              activeMode === m ? "bg-white text-black font-medium" : "text-gray-300"
            }`}
          >
            {m === "all" ? "All" : m === "community" ? "𐀪𐀪𐀪 Community" : " 𓀤𓀥Friends (public)"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSearchSubmit} className="mb-6">
        <input
          type="text"
          placeholder="Search chains..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="w-full border rounded px-3 py-2 text-sm bg-white text-gray-900"
        />
      </form>

      {loading && <p className="text-sm text-gray-300">Loading...</p>}
      {error && <p className="text-sm text-red-400">{error}</p>}

      {!loading && !error && chains.length === 0 && (
        <p className="text-sm text-gray-300">No chains found in this category.</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {chains.map((chain) => (
          <Link
            key={chain._id}
            to={`/chains/${chain._id}`}
            className="min-w-0 break-words border rounded-xl p-4 bg-rose-200 hover:border-gray-400 transition shadow-sm"
          >
            <div className="flex justify-between items-center mb-1">
              <p className="text-xs font-bold text-black uppercase">{chain.type}</p>
              <p className="text-xs text-black">
                {chain.mode === "community" ? "𐀪𐀪𐀪 Community" : " 𓀤𓀥Friends"}
              </p>
            </div>
            <p className="text-sm font-medium line-clamp-2 text-gray-800">{chain.prompt}</p>
            {chain.isComplete && (
              <p className="text-xs text-green-600 mt-2">Complete</p>
            )}
          </Link>
        ))}
      </div>
    </div>
  )
}