import { useState } from "react"
import { Link } from "react-router-dom"
import api from "../api/api"

export default function ResetPassword() {
  const token = new URLSearchParams(window.location.hash.slice(1)).get("token") || ""
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage("")
    setError("")
    if (password !== confirmPassword) {
      setError("The passwords don’t match.")
      return
    }
    setLoading(true)
    try {
      const response = await api.post("/auth/reset-password", { token, password })
      setMessage(response.data.message)
      setPassword("")
      setConfirmPassword("")
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to reset your password right now.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="max-w-md mx-4 sm:mx-auto mt-6 sm:mt-16 p-4 sm:p-6 text-white border rounded-lg">
      <h1 className="text-2xl font-bold mb-4">Choose a new password</h1>
      {!token ? (
        <p className="text-sm">This reset link is missing or invalid. <Link to="/forgot-password">Request another link</Link>.</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="sr-only" htmlFor="new-password">New password</label>
          <input id="new-password" type="password" autoComplete="new-password" placeholder="New password (12+ characters)" value={password} onChange={(event) => setPassword(event.target.value)} minLength={12} maxLength={72} className="w-full border rounded px-3 py-2 text-black" required />
          <label className="sr-only" htmlFor="confirm-password">Confirm new password</label>
          <input id="confirm-password" type="password" autoComplete="new-password" placeholder="Confirm new password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={12} maxLength={72} className="w-full border rounded px-3 py-2 text-black" required />
          {message && <p role="status" className="text-sm">{message}</p>}
          {error && <p role="alert" className="text-red-300 text-sm">{error}</p>}
          {!message && <button type="submit" disabled={loading} className="w-full bg-rose-300 text-white rounded-full py-2 disabled:opacity-60">{loading ? "Updating..." : "Update password"}</button>}
        </form>
      )}
      {message && <p className="text-sm mt-4"><Link to="/login">Go to log in</Link></p>}
    </main>
  )
}
