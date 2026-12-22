import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { Link } from "react-router-dom"
import api from "../api/api"
import { useAuth } from "../context/AuthContext"

const TYPE_COLORS = {
  story: "bg-purple-100 text-purple-700",
  debate: "bg-amber-100 text-amber-700",
  perspective: "bg-green-100 text-green-700",
  appreciation: "bg-pink-100 text-pink-700",
}

export default function Profile() {
  const { id } = useParams()
  const { user: currentUser } = useAuth()

  const [profileUser, setProfileUser] = useState(null)
  const [chains, setChains] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // If no :id in the URL, show the logged-in user's own profile
  const profileId = id || currentUser?._id
  const isOwnProfile = profileId === currentUser?._id

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [userRes, chainsRes] = await Promise.all([
          api.get(`/users/${profileId}`),
          api.get(`/users/${profileId}/chains`),
        ])
        setProfileUser(userRes.data.user)
        setChains(chainsRes.data.chains)
      } catch (err) {
        setError(err.response?.data?.error || "Failed to load profile")
      } finally {
        setLoading(false)
      }
    }

    if (profileId) loadProfile()
  }, [profileId])

  const getInitials = (name) => {
    if (!name) return "?"
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase()
  }

  if (loading) return <p className="p-6 text-sm text-gray-500">Loading profile...</p>
  if (error) return <p className="p-6 text-sm text-red-500">{error}</p>
  if (!profileUser) return null

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6">
      <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6">

        {/* Profile header */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-6">
          <div className="w-16 h-16 shrink-0 rounded-full bg-black text-white flex items-center justify-center text-lg font-semibold">
            {getInitials(profileUser.displayName)}
          </div>
          <div>
            <h1 className="text-lg font-semibold">{profileUser.displayName}</h1>
            <p className="text-sm text-gray-500">@{profileUser.username}</p>
            <p className="text-xs text-gray-400 mt-1">
              Member since {new Date(profileUser.createdAt).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
          {isOwnProfile && (
            <Link
              to="/dashboard"
              className="sm:ml-auto text-xs border rounded px-3 py-2"
            >
              Go to Dashboard
            </Link>
          )}
        </div>

        {/* Public completed chains */}
        <h2 className="text-sm font-medium text-gray-600 mb-3">
          {isOwnProfile ? "Your public completed chains" : "Public completed chains"}
        </h2>

        {chains.length === 0 ? (
          <p className="text-sm text-gray-400">
            {isOwnProfile
              ? "You don't have any public completed chains yet."
              : "This user has no public completed chains yet."}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {chains.map((chain) => (
              <Link
                key={chain._id}
                to={`/chains/${chain._id}`}
                className="border rounded-xl p-4 hover:border-gray-400 transition"
              >
                <span className={`text-xs px-2 py-0.5 rounded ${TYPE_COLORS[chain.type] || "bg-gray-100 text-gray-700"}`}>
                  {chain.type}
                </span>
                <p className="text-sm font-medium mt-2 line-clamp-2">{chain.prompt}</p>
                <p className="text-xs text-gray-400 mt-2">
                  {chain.members.length} contributor{chain.members.length !== 1 ? "s" : ""}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}