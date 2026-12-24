import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

const buatPath = (foto, file) =>
  `${foto.id_pesanan}/${Date.now()}.${file.name.split(".").pop()}`;

export default function Editor() {
  const { session, profile, loading } = useAuth();
  const [foto, setFoto] = useState([]);
  const [catatan, setCatatan] = useState({});
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);

  const muat = useCallback(async () => {
    if (profile?.role !== "editor") return;
    const { data, error } = await supabase
      .from("foto_mentah")
      .select("*, hasil_edit(*)")
      .order("tanggal_upload", { ascending: false });
    if (error) {
      setPesan(`Data gagal dimuat: ${error.message}`);
      return;
    }
    const lengkap = await Promise.all(
      data.map(async (f) => {
        const link = await supabase.storage.from("foto-mentah").createSignedUrl(f.file_foto, 3600);
        return { ...f, url: link.data?.signedUrl };
      })
    );
    setFoto(lengkap);
  }, [profile?.role]);

  useEffect(() => {
    async function awal() {
      await muat();
    }
    awal();
  }, [muat]);

  if (loading) return <p className="p-8 text-slate-500">Memuat...</p>;
  if (!session) return <Navigate to="/login" replace />;
  if (profile?.role !== "editor") return <Navigate to="/dashboard" replace />;

  async function unggah(f, file) {
    if (!file) return;
    setSibuk(true);
    setPesan("Mengunggah...");
    const path = buatPath(f, file);
    let { error } = await supabase.storage.from("hasil-edit").upload(path, file);
    if (!error) {
      ({ error } = await supabase.from("hasil_edit").insert({
        id_foto_mentah: f.id_foto_mentah,
        file_hasil: path,
        tanggal_edit: new Date().toISOString(),
        catatan_edit: catatan[f.id_foto_mentah] || null,
      }));
    }
    setSibuk(false);
    setPesan(error ? `Unggah gagal: ${error.message}` : "Hasil edit tersimpan.");
    await muat();
  }

  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-10">
      <h1 className="text-2xl font-bold">Foto mentah</h1>
      {pesan && <p role="status" className="text-slate-600">{pesan}</p>}
      {foto.length === 0 && <p className="text-slate-500">Belum ada foto mentah.</p>}

      {foto.map((f) => (
        <article key={f.id_foto_mentah} className="space-y-3 rounded-2xl bg-white p-6 shadow">
          {f.url && (
            <a href={f.url} target="_blank" rel="noreferrer">
              <img src={f.url} alt="Foto mentah" className="max-h-72 w-full rounded-lg object-contain" />
            </a>
          )}
          <p className="text-slate-600">Hasil edit terunggah: {[].concat(f.hasil_edit || []).length}</p>
          <textarea
            placeholder="Catatan edit"
            value={catatan[f.id_foto_mentah] || ""}
            onChange={(e) => setCatatan({ ...catatan, [f.id_foto_mentah]: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
          <label className="block text-sm">
            Unggah hasil edit (JPG atau PNG, maksimal 5 MB)
            <input
              type="file"
              accept="image/jpeg,image/png"
              disabled={sibuk}
              onChange={(e) => {
                unggah(f, e.target.files[0]);
                e.target.value = "";
              }}
              className="mt-1 block w-full file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-white"
            />
          </label>
        </article>
      ))}
    </main>
  );
}