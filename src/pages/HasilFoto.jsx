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

  if (loading) return <p className="p-8 text-slate-500">Memuat...</p>;
  if (!session) return <Navigate to="/login" replace />;

  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-10">
      <h1 className="text-2xl font-bold">Hasil foto</h1>
      {pesan && <p role="status" className="text-red-600">{pesan}</p>}
      {!pesan && hasil === null && <p className="text-slate-500">Memuat...</p>}
      {hasil?.length === 0 && <p className="text-slate-500">Hasil edit belum tersedia.</p>}

      {hasil?.map((h) => (
        <article key={h.id_hasil_edit} className="space-y-2 rounded-2xl bg-white p-6 shadow">
          <h2 className="font-semibold">Paket {h.paket}</h2>
          {h.url && (
            <a href={h.url} target="_blank" rel="noreferrer">
              <img src={h.url} alt="Hasil edit" className="max-h-96 w-full rounded-lg object-contain" />
            </a>
          )}
          {h.catatan_edit && <p className="text-slate-600">Catatan: {h.catatan_edit}</p>}
        </article>
      ))}
    </main>
  );
}