import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import api from "../api/api"
import { useAuth } from "../context/AuthContext"

export default function Register() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    username: "",
    displayName: "",
    email: "",
    password: "",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const res = await api.post("/auth/register", form)
      login(res.data.token, res.data.user)
      navigate("/dashboard")
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-4 sm:mx-auto mt-6 sm:mt-16 p-4 sm:p-6 text-white border rounded-lg">
      <h1 className="text-2xl font-bold text-white mb-4">Create your account</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="username"
          placeholder="Username"
          value={form.username}
          onChange={handleChange}
          className="w-full border rounded px-3 py-2"
          required
        />
        <input
          name="displayName"
          placeholder="Display name"
          value={form.displayName}
          onChange={handleChange}
          className="w-full border rounded px-3 py-2"
          required
        />
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          className="w-full border rounded px-3 py-2"
          required
        />
        <input
          name="password"
          type="password"
          placeholder="Password (min 12 characters)"
          value={form.password}
          onChange={handleChange}
          className="w-full border rounded px-3 py-2"
          minLength={12}
          required
        />
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-rose-300 hover:scale-90  text-white rounded-full py-2"
        >
          {loading ? "Creating account..." : "Register"}
        </button>
      </form>
      <p className="text-sm mt-4">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </div>
  )
}