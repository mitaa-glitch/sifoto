import { Routes, Route, Link, NavLink, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import BuatPesanan from "./pages/BuatPesanan";
import PesananSaya from "./pages/PesananSaya";
import Admin from "./pages/Admin";
import Fotografer from "./pages/Fotografer";
import Editor from "./pages/Editor";
import HasilFoto from "./pages/HasilFoto";

function Tab({ to, children }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `rounded-t-xl border-b-2 px-4 py-2 font-judul text-sm italic text-[#f3e9da] ${
          isActive
            ? "border-[#b23a41] bg-[#68171d] font-bold"
            : "border-transparent bg-[#521015] hover:bg-[#68171d]"
        }`
      }
    >
      {children}
    </NavLink>
  );
}

function Header() {
  const { session, profile, signOut } = useAuth();

  return (
    <header className="px-4 pt-8 text-center">
      <Link to="/" className="font-logo text-6xl text-[#f3e9da] sm:text-7xl">
        Sifoto
      </Link>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.25em] text-[#d9b8ab]">
        Photography · Booking Studio · Pemesanan Jasa Fotografi
      </p>
      {session && (
        <div className="mt-4 flex items-center justify-between gap-4 border-y border-[#8f2f34] px-2 py-3 font-mono text-xs uppercase tracking-[0.2em] text-[#d9b8ab]">
          <span className="text-left">
            Halo, {profile?.nama} · {profile?.role}
          </span>
          <button
            onClick={signOut}
            className="shrink-0 cursor-pointer font-bold uppercase tracking-[0.2em] text-[#f3e9da]"
          >
            Keluar
          </button>
        </div>
      )}
    </header>
  );
}

function Tabs() {
  const { session, profile } = useAuth();

  return (
    <nav className="flex flex-wrap items-end gap-1 px-3">
      {session ? (
        <>
          {profile?.role === "customer" && (
            <>
              <Tab to="/">Paket Foto</Tab>
              <Tab to="/pesan">Buat Pesanan</Tab>
              <Tab to="/pesanan">Pesanan Saya</Tab>
              <Tab to="/hasil">Hasil Foto</Tab>
            </>
          )}
          {profile?.role === "admin" && <Tab to="/admin">Kelola</Tab>}
          {profile?.role === "fotografer" && <Tab to="/fotografer">Jadwal</Tab>}
          {profile?.role === "editor" && <Tab to="/editor">Edit Foto</Tab>}
        </>
      ) : (
        <>
          <Tab to="/login">Masuk</Tab>
          <Tab to="/register">Daftar</Tab>
          <Tab to="/paket">Paket Foto</Tab>
        </>
      )}
    </nav>
  );
}

function Beranda() {
  const { session, profile, loading } = useAuth();
  const halaman = { admin: "/admin", fotografer: "/fotografer", editor: "/editor" };

  if (loading) return <p className="text-[#f3e9da]">Memuat...</p>;
  if (!session) return <Navigate to="/login" replace />;
  if (halaman[profile?.role]) return <Navigate to={halaman[profile.role]} replace />;
  return <Home />;
}

function App() {
  const { pathname } = useLocation();
  const tanpaKotak = ["/", "/login", "/register", "/paket", "/pesan", "/pesanan", "/hasil"].includes(pathname);

  return (
    <div className="min-h-screen bg-[#2a070a] bg-[radial-gradient(ellipse_at_top,#5a1218,#2a070a_70%)]">
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Tabs />
        <div className="rounded-2xl bg-[#68171d] bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] bg-[length:6px_6px] p-4 shadow-2xl sm:p-5">
          <div className={tanpaKotak ? "" : "rounded-lg bg-[#efe6d6] text-slate-900"}>
            <Routes>
              <Route path="/" element={<Beranda />} />
              <Route path="/paket" element={<Home />} />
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
        </div>
      </main>
    </div>
  );
}

export default App;