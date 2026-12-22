import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import { useAuth } from "../context/AuthContext"

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useState("")
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)
  const handleLogout = () => {
    closeMenu()
    logout()
    navigate("/login")
  }

  const handleSearch = (event) => {
    event.preventDefault()
    closeMenu()
    navigate(search ? `/explore?search=${encodeURIComponent(search)}` : "/explore")
  }

  const navigation = (
    <>
      <Link to="/dashboard" onClick={closeMenu} className="flex items-center min-h-11 md:min-h-0 hover:text-lime-300">Home</Link>
      <Link to="/about" onClick={closeMenu} className="flex items-center min-h-11 md:min-h-0 hover:text-lime-300">About</Link>
      <Link to="/explore" onClick={closeMenu} className="flex items-center min-h-11 md:min-h-0 hover:text-lime-300">Explore</Link>
    </>
  )

  const accountActions = (
    <>
      {user ? (
        <>
          <Link to="/profile" onClick={closeMenu} className="bg-white text-rose-800 text-sm font-medium px-3 py-2 rounded break-words">
            {user.displayName}
          </Link>
          <button onClick={handleLogout} className="bg-white text-rose-800 text-sm font-medium px-3 py-2 rounded">
            Log out
          </button>
        </>
      ) : (
        <>
          <Link to="/login" onClick={closeMenu} className="bg-white text-rose-800 text-sm font-medium px-3 py-2 rounded">Log in</Link>
          <Link to="/register" onClick={closeMenu} className="bg-white text-rose-800 text-sm font-medium px-3 py-2 rounded">Sign up</Link>
        </>
      )}
    </>
  )

  return (
    <nav className="text-white" style={{ backgroundColor: "#8b4a5c" }} aria-label="Main navigation">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3 md:gap-4">
        <Link to="/dashboard" onClick={closeMenu} className="font-Zen text-xl tracking-wide shrink-0 cursive">
          Echo<span className="text-lime-300">Flow</span>
        </Link>

        <div className="hidden md:flex items-center gap-6 uppercase text-sm font-semibold tracking-wide shrink-0">
          {navigation}
        </div>

        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
          className="ml-auto md:hidden border border-white/60 rounded px-3 py-2 text-sm font-medium"
        >
          {menuOpen ? "Close menu" : "Menu"}
        </button>

        <form onSubmit={handleSearch} className="order-3 md:order-none flex items-center bg-white rounded overflow-hidden focus-within:ring-2 focus-within:ring-lime-300 w-full md:flex-1 md:max-w-xs min-w-0">
          <label htmlFor="nav-search" className="sr-only">Search chains</label>
          <input
            id="nav-search"
            type="search"
            placeholder="Search chains..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="px-3 py-2 text-sm text-black w-full min-w-0 focus:outline-none"
          />
          <button type="submit" aria-label="Search" className="px-3 py-2 text-black shrink-0">🔍︎</button>
        </form>

        <div className="hidden md:flex items-center gap-2 shrink-0 ml-auto">{accountActions}</div>

        {menuOpen && (
          <div id="mobile-navigation" className="order-4 w-full md:hidden flex flex-col gap-2 border-t border-white/30 pt-3">
            <div className="flex flex-col gap-1 text-sm font-semibold">
              {navigation}
            </div>
            <div className="flex flex-wrap gap-2">{accountActions}</div>
          </div>
        )}
      </div>
    </nav>
  )
}