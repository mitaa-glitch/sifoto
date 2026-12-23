import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { session, profile, loading } = useAuth()

  if (loading) return <p className="p-8 text-slate-500">Memuat...</p>
  if (!session) return <Navigate to="/login" replace />
  if (!profile) return <p className="p-8 text-red-600">Profil tidak ditemukan.</p>

  return (
    <div className="mx-auto max-w-5xl p-8">
      <h1 className="text-3xl font-bold">Halo, {profile.nama}</h1>
      <p className="mt-1 text-slate-500">Kamu masuk sebagai {profile.role}.</p>
    </div>
  )
}