import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function Register() {
  const navigate = useNavigate()
  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [noTelp, setNoTelp] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    if (!nama.trim() || !email.trim() || !noTelp.trim() || !password) {
      setError('Data belum lengkap')
      return
    }
    setSubmitting(true)
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nama, no_telp: noTelp } },
    })
    setSubmitting(false)
    if (error) {
      if (error.message.toLowerCase().includes('already')) {
        setError('Email sudah digunakan')
      } else {
        setError(error.message)
      }
      return
    }
    navigate('/dashboard')
  }

  const input =
    'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500'

  return (
    <div className="mx-auto mt-10 max-w-md rounded-2xl bg-white p-8 shadow">
      <h1 className="text-2xl font-bold">Daftar Akun</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className="block text-sm">
          Nama
          <input className={input} value={nama} onChange={(e) => setNama(e.target.value)} />
        </label>
        <label className="block text-sm">
          Email
          <input type="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block text-sm">
          Nomor Telepon
          <input className={input} value={noTelp} onChange={(e) => setNoTelp(e.target.value)} />
        </label>
        <label className="block text-sm">
          Password
          <input type="password" className={input} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          disabled={submitting}
          className="w-full rounded-lg bg-indigo-600 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? 'Memproses...' : 'Daftar'}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        Sudah punya akun?{' '}
        <Link to="/login" className="text-indigo-600">Masuk</Link>
      </p>
    </div>
  )
}