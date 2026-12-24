import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

export default function HasilFoto() {
  const { session, loading } = useAuth();
  const [hasil, setHasil] = useState(null);
  const [pesan, setPesan] = useState("");
  const idSaya = session?.user?.id;

  useEffect(() => {
    if (!idSaya) return;
    async function muat() {
      const { data, error } = await supabase
        .from("pesanan")
        .select("*, paket(nama_paket), foto_mentah(hasil_edit(*))")
        .eq("id_user", idSaya);
      if (error) {
        setPesan(`Data gagal dimuat: ${error.message}`);
        return;
      }
      const semua = data.flatMap((p) =>
        [].concat(p.foto_mentah || []).flatMap((f) =>
          [].concat(f.hasil_edit || []).map((h) => ({ ...h, paket: p.paket?.nama_paket }))
        )
      );
      const lengkap = await Promise.all(
        semua.map(async (h) => {
          const link = await supabase.storage.from("hasil-edit").createSignedUrl(h.file_hasil, 3600);
          return { ...h, url: link.data?.signedUrl };
        })
      );
      setHasil(lengkap);
    }
    muat();
  }, [idSaya]);

    if (loading) return <p className="text-[#f3e9da]">Memuat...</p>;
  if (!session) return <Navigate to="/login" replace />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-judul text-3xl font-bold italic text-[#f3e9da]">Hasil Foto</h1>
        <p className="mt-1 font-mono text-xs uppercase tracking-widest text-[#d9b8ab]">
          Klik foto untuk membuka ukuran penuh
        </p>
      </div>
      {pesan && <p role="status" className="text-[#ffb4b4]">{pesan}</p>}
      {!pesan && hasil === null && <p className="text-[#d9b8ab]">Memuat...</p>}
      {hasil?.length === 0 && (
        <p className="rounded-sm border border-dashed border-[#d9b8ab]/60 px-4 py-10 text-center font-judul italic text-[#d9b8ab]">
          Hasil edit belum tersedia.
        </p>
      )}

      {hasil?.map((h) => (
        <article key={h.id_hasil_edit} className="space-y-3 rounded-sm bg-[#F5F4F0] p-5 text-[#3d2a24] shadow-xl">
          <h2 className="font-judul text-xl font-bold italic text-[#7a1a20]">Paket {h.paket}</h2>
          {h.url && (
            <a href={h.url} target="_blank" rel="noreferrer" className="block">
              <img src={h.url} alt="Hasil edit" className="max-h-96 w-full object-contain" />
            </a>
          )}
          {h.catatan_edit && <p className="font-mono text-sm">Catatan: {h.catatan_edit}</p>}
        </article>
      ))}
    </div>
  );
}