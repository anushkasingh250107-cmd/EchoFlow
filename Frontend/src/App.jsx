import { BrowserRouter, Routes, Route } from "react-router-dom"
import { AuthProvider } from "./context/AuthContext"
import Register from "./pages/Register"
import Login from "./pages/Login"
import ForgotPassword from "./pages/ForgotPassword"
import ResetPassword from "./pages/ResetPassword"
import Home from "./pages/Home"
import Navbar from "./components/Navbar"
import bgTexture from "./assets/bg-texture.png"
import NewChain from "./pages/NewChain"
import Chain from "./pages/Chain"
import InviteAccept from "./pages/InviteAccept"
import Profile from "./pages/Profile"
import Explore from "./pages/Explore"
import About from "./pages/About"

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div
          className="min-h-dvh bg-cover bg-center md:bg-fixed"
          style={{ backgroundImage: `url(${bgTexture})` }}
        >
          <Navbar />
          <Routes>
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/dashboard" element={<Home />} />
            <Route path="/chains/new" element={<NewChain />} />
            <Route path="/chains/:id" element={<Chain />} />
            <Route path="/invite/:token" element={<InviteAccept />} />
            <Route path="/profile/:id" element={<Profile />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
