import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import { useAuth } from "../context/AuthContext"

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useState("")

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(search ? `/explore?search=${encodeURIComponent(search)}` : "/explore")
  }

  return (
    <nav className="text-white" style={{ backgroundColor: "#8b4a5c" }}>
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link to="/dashboard" className="font-Zen text-xl tracking-wide shrink-0 cursive">
          Echo<span className="text-lime-300">Flow</span>
        </Link>

        <div className="hidden md:flex items-center gap-6 uppercase text-sm font-semibold tracking-wide shrink-0">
          <Link to="/dashboard" className="hover:text-lime-300">Home</Link>
          <Link to="/about" className="hover:text-lime-300">About</Link>
          <Link to="/explore" className="hover:text-lime-300">Explore</Link>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex items-center bg-white rounded overflow-hidden flex-1 max-w-xs min-w-0"
        >
          <input
            type="text"
            placeholder="Search chains..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 text-sm text-black w-full min-w-0 focus:outline-none"
          />
          <button type="submit" className="px-3 text-black shrink-0">🔍︎</button>
        </form>

        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <>
              <Link
                to="/profile"
                className="bg-white text-rose-800 text-sm font-medium px-3 py-1.5 rounded whitespace-nowrap"
              >
                {user.displayName}
              </Link>
              <button
                onClick={handleLogout}
                className="bg-white text-rose-800 text-sm font-medium px-3 py-1.5 rounded whitespace-nowrap"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="bg-white text-rose-800 text-sm font-medium px-3 py-1.5 rounded whitespace-nowrap"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="bg-white text-rose-800 text-sm font-medium px-3 py-1.5 rounded whitespace-nowrap"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}