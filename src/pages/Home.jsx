import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

const foto = {
  Basic: ["/paket/basic.jpg", "object-left"],
  Standard: ["/paket/wisuda.jpg", "object-center"],
  Premium: ["/paket/prewedding.jpg", "object-[90%_center]"],
};

export default function Home() {
  const { session, profile } = useAuth();
  const [paket, setPaket] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    supabase
      .from("paket")
      .select("*")
      .order("harga")
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else setPaket(data);
      });
  }, []);

  const bisaPesan = !session || profile?.role === "customer";

  return (
    <div>
      <h1 className="font-judul text-3xl font-bold italic text-[#f3e9da]">Pilih Paket Foto</h1>
      <p className="mt-1 font-mono text-xs uppercase tracking-widest text-[#d9b8ab]">
        Sesuaikan dengan kebutuhanmu
      </p>
      {error && <p className="mt-4 text-[#ffb4b4]">Error: {error}</p>}
      {!error && paket.length === 0 && (
        <p className="mt-4 text-[#d9b8ab]">Paket belum tersedia.</p>
      )}
      <div className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {paket.map((p) => (
          <div
            key={p.id_paket}
            className="flex flex-col rounded-sm bg-[#e8dcc4] p-3 shadow-xl odd:-rotate-1 even:rotate-1"
          >
            <div className="bg-[#fffdf2] p-1 pb-3 shadow">
              {foto[p.nama_paket] ? (
                <img
                  src={foto[p.nama_paket][0]}
                  alt={`Contoh foto paket ${p.nama_paket}`}
                  className={`aspect-[4/3] w-full object-cover ${foto[p.nama_paket][1]}`}
                />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-[#d2b090] to-[#5a302c] text-3xl">
                  📷
                </div>
              )}
            </div>
            <h2 className="mt-3 font-judul text-lg font-bold italic text-[#7a1a20]">
              {p.nama_paket}
            </h2>
            <p className="font-mono text-xs text-[#8a6f62]">{p.durasi} jam</p>
            <p className="mt-3 flex-1 font-mono text-xs text-[#6b5248]">{p.deskripsi}</p>
            <div className="mt-4 flex items-center justify-between gap-2">
              <p className="font-mono text-sm font-bold text-[#7a1a20]">
                Rp {Number(p.harga).toLocaleString("id-ID")}
              </p>
              {bisaPesan && (
                <Link
                  to={session ? "/pesan" : "/login"}
                  className="rounded-sm bg-[#7a1a20] px-3 py-2 font-mono text-xs font-bold uppercase tracking-widest text-[#f3e9da]"
                >
                  Pesan
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}