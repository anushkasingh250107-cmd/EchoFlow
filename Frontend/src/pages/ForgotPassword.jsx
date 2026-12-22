import { useState } from "react"
import { Link } from "react-router-dom"
import api from "../api/api"

export default function ForgotPassword() {
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setMessage("")
    setError("")
    setLoading(true)
    try {
      const response = await api.post("/auth/forgot-password", { email })
      setMessage(response.data.message)
    } catch (requestError) {
      setError(requestError.response?.data?.error || "Unable to request a reset link right now.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="max-w-md mx-4 sm:mx-auto mt-6 sm:mt-16 p-4 sm:p-6 text-white border rounded-lg">
      <h1 className="text-2xl font-bold mb-4">Forgot password?</h1>
      <p className="text-sm mb-4">Enter the email address on your account and we’ll send a reset link if it matches.</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="sr-only" htmlFor="reset-email">Email</label>
        <input id="reset-email" name="email" type="email" autoComplete="email" placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} className="w-full border rounded px-3 py-2 text-black" required />
        {message && <p role="status" className="text-sm">{message}</p>}
        {error && <p role="alert" className="text-red-300 text-sm">{error}</p>}
        <button type="submit" disabled={loading} className="w-full bg-rose-300 text-white rounded-full py-2 disabled:opacity-60">
          {loading ? "Sending..." : "Send reset link"}
        </button>
      </form>
      <p className="text-sm mt-4"><Link to="/login">Back to log in</Link></p>
    </main>
  )
}
