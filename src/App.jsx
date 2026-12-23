import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

function App() {
  const [paket, setPaket] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    supabase
      .from('paket')
      .select('*')
      .order('harga')
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setPaket(data)
      })
  }, [])

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <h1 className="text-3xl font-bold text-slate-900">SIFOTO</h1>
      <p className="mt-1 text-slate-500">Tes koneksi database</p>
      {error && <p className="mt-4 text-red-600">Error: {error}</p>}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {paket.map((p) => (
          <div key={p.id_paket} className="rounded-2xl bg-white p-6 shadow">
            <h2 className="text-xl font-semibold">{p.nama_paket}</h2>
            <p className="mt-2 text-sm text-slate-600">{p.deskripsi}</p>
            <p className="mt-4 font-bold text-indigo-600">
              Rp {Number(p.harga).toLocaleString('id-ID')}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App