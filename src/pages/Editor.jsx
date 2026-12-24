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
  const [berkas, setBerkas] = useState({});
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [pesanUntuk, setPesanUntuk] = useState(null);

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

  if (loading) return <p className="text-[#f3e9da]">Memuat...</p>;
  if (!session) return <Navigate to="/login" replace />;
  if (profile?.role !== "editor") return <Navigate to="/dashboard" replace />;

  async function unggah(f) {
    const file = berkas[f.id_foto_mentah];
    if (!file) {
      setPesan("Pilih file hasil edit dulu.");
      return;
    }
    setPesanUntuk(f.id_foto_mentah);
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
    if (!error) {
      setBerkas((lama) => ({ ...lama, [f.id_foto_mentah]: null }));
      setCatatan((lama) => ({ ...lama, [f.id_foto_mentah]: "" }));
    }
    await muat();
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-judul text-3xl font-bold italic text-[#f3e9da]">Foto Mentah</h1>
        <p className="mt-1 font-mono text-xs uppercase tracking-widest text-[#d9b8ab]">
          Unggah hasil edit beserta catatannya
        </p>
      </div>
      {foto.length === 0 && <p className="rounded-sm border border-dashed border-[#d9b8ab]/60 px-4 py-10 text-center font-judul italic text-[#d9b8ab]">{pesan || "Belum ada foto mentah."}</p>}

      {foto.map((f) => (
        <article key={f.id_foto_mentah} className="space-y-3 rounded-sm bg-[#e8dcc4] p-5 font-mono text-sm text-[#3d2a24] shadow-xl">
          {f.url && (
            <a href={f.url} target="_blank" rel="noreferrer">
              <img src={f.url} alt="Foto mentah" className="max-h-72 w-full rounded-lg object-contain" />
            </a>
          )}
          <p>Hasil edit terunggah: {[].concat(f.hasil_edit || []).length}</p>
          <textarea
            placeholder="Catatan edit"
            value={catatan[f.id_foto_mentah] || ""}
            onChange={(e) => setCatatan({ ...catatan, [f.id_foto_mentah]: e.target.value })}
            className="mt-1 w-full rounded-sm border border-[#c9b393] bg-[#faf5ea] px-3 py-2 text-sm text-[#3d2a24] outline-none focus:border-[#7a1a20]"
          />
          <label className="block text-sm">
            Unggah hasil edit (JPG atau PNG, maksimal 5 MB)
            <input
              type="file"
              accept="image/jpeg,image/png"
              disabled={sibuk}
              key={f.hasil_edit?.length}
              onChange={(e) => setBerkas({ ...berkas, [f.id_foto_mentah]: e.target.files[0] })}
              className="mt-1 block w-full rounded-sm border border-[#c9b393] bg-[#faf5ea] p-2 file:mr-3 file:rounded-sm file:border-0 file:bg-[#7a1a20] file:px-4 file:py-2 file:text-[#f3e9da]"
            />
          </label>
          <button
            type="button"
            disabled={sibuk || !berkas[f.id_foto_mentah]}
            onClick={() => unggah(f)}
            className="cursor-pointer rounded-sm bg-[#7a1a20] px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-[#f3e9da] disabled:opacity-60"
          >
            Simpan
          </button>
          {pesanUntuk === f.id_foto_mentah && <p role="status" className="text-xs">{pesan}</p>}
        </article>
      ))}
    </div>
  );
}