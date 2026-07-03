import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  const initials = user?.displayName
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <nav className="flex items-center justify-between px-6 py-3 border-b">
      <Link to="/" className="font-semibold text-lg">
        EchoFlow
      </Link>

      {user && (
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="text-sm text-gray-600 hover:text-black">
            Dashboard
          </Link>
          <Link to="/chains/new" className="text-sm text-gray-600 hover:text-black">
            New chain
          </Link>
        </div>
      )}

      <div className="flex items-center gap-3">
        {user ? (
          <>
            <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-xs font-medium">
              {initials}
            </div>
            <span className="text-sm">{user.displayName}</span>
            <button
              onClick={handleLogout}
              className="text-sm border rounded px-3 py-1"
            >
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-sm">Log in</Link>
            <Link to="/register" className="text-sm font-medium">Register</Link>
          </>
        )}
      </div>
    </nav>
  )
}