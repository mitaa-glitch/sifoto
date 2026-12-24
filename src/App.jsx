import { Routes, Route, Link } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import BuatPesanan from "./pages/BuatPesanan";
import PesananSaya from "./pages/PesananSaya";
import Admin from "./pages/Admin";
import Fotografer from "./pages/Fotografer";
import Editor from "./pages/Editor";
import HasilFoto from "./pages/HasilFoto";

function Navbar() {
  const { session, profile, signOut } = useAuth()

  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-4 shadow-sm sm:px-8">
      <Link to="/" className="text-xl font-bold text-indigo-600">SIFOTO</Link>
      <div className="flex items-center gap-4 text-sm">
        {session ? (
          <>
            <span className="text-slate-600">{profile?.nama}</span>
            {profile?.role === "customer" && (
              <>
                <Link to="/pesan" className="text-slate-700">Pesan</Link>
                <Link to="/pesanan" className="text-slate-700">Pesanan Saya</Link>
                <Link to="/hasil" className="text-slate-700">Hasil Foto</Link>
              </>
            )}
            {profile?.role === "admin" && <Link to="/admin" className="text-slate-700">Kelola</Link>}
            {profile?.role === "fotografer" && <Link to="/fotografer" className="text-slate-700">Jadwal</Link>}
            {profile?.role === "editor" && <Link to="/editor" className="text-slate-700">Edit Foto</Link>}
            <Link to="/dashboard" className="text-slate-700">Dashboard</Link>
            <button onClick={signOut} className="rounded-lg border border-slate-300 px-3 py-1.5">
              Keluar
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-slate-700">Masuk</Link>
            <Link to="/register" className="rounded-lg bg-indigo-600 px-4 py-2 text-white">
              Daftar
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}

function App() {
  return (
    <div className="flex flex-wrap items-center gap-4 text-sm">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/pesan" element={<BuatPesanan />} />
        <Route path="/pesanan" element={<PesananSaya />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/fotografer" element={<Fotografer />} />
        <Route path="/editor" element={<Editor />} />
        <Route path="/hasil" element={<HasilFoto />} />
      </Routes>
    </div>
  )
}

export default App