import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

const buatPath = (idPesanan, file) =>
  `${idPesanan}/${Date.now()}.${file.name.split(".").pop()}`;

const input = "mt-1 w-full rounded-sm border border-[#c9b393] bg-[#faf5ea] px-3 py-2 text-sm text-[#3d2a24] outline-none focus:border-[#7a1a20]";

export default function Fotografer() {
  const { session, profile, loading } = useAuth();
  const [jadwal, setJadwal] = useState([]);
  const [form, setForm] = useState({ tanggal: "", jam_mulai: "", jam_selesai: "" });
  const [filter, setFilter] = useState("");
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [status, setStatus] = useState({ id: null, teks: "" });
  const idSaya = session?.user?.id;

  const muat = useCallback(async () => {
    if (!idSaya) return;
    const { data, error } = await supabase
      .from("jadwal")
      .select("*, pesanan(*, paket(*), users(nama, no_telp), foto_mentah(*))")
      .eq("id_fotografer", idSaya)
      .order("tanggal")
      .order("jam_mulai");
    if (error) setPesan(`Data gagal dimuat: ${error.message}`);
    else setJadwal(data);
  }, [idSaya]);

  useEffect(() => {
    async function awal() {
      await muat();
    }
    awal();
  }, [muat]);

  if (loading) return <p className="text-[#f3e9da]">Memuat...</p>;
  if (!session) return <Navigate to="/login" replace />;
  if (profile?.role !== "fotografer") return <Navigate to="/dashboard" replace />;

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function tambah(e) {
    e.preventDefault();
    if (form.jam_selesai <= form.jam_mulai) {
      setPesan("Jam selesai harus setelah jam mulai.");
      return;
    }
    const bentrok = jadwal.some(
      (j) =>
        j.tanggal === form.tanggal &&
        form.jam_mulai < j.jam_selesai.slice(0, 5) &&
        form.jam_selesai > j.jam_mulai.slice(0, 5)
    );
    if (bentrok) {
      setPesan("Jadwal bentrok dengan jadwal yang sudah ada.");
      return;
    }
    setSibuk(true);
    const { error } = await supabase
      .from("jadwal")
      .insert({ ...form, id_fotografer: idSaya, status: "tersedia" });
    setSibuk(false);
    setPesan(error ? `Gagal: ${error.message}` : "Ketersediaan tersimpan.");
    if (!error) setForm({ tanggal: "", jam_mulai: "", jam_selesai: "" });
    await muat();
  }

  async function unggah(idPesanan, file) {
    if (!file) return;
    setSibuk(true);
    setStatus({ id: idPesanan, teks: "Mengunggah..." });
    const path = buatPath(idPesanan, file);
    let { error } = await supabase.storage.from("foto-mentah").upload(path, file);
    if (!error) {
      ({ error } = await supabase.from("foto_mentah").insert({
        id_pesanan: idPesanan,
        file_foto: path,
        tanggal_upload: new Date().toISOString(),
      }));
    }
    setSibuk(false);
    await muat();
    setStatus({ id: idPesanan, teks: error ? `Unggah gagal: ${error.message}` : "Foto mentah tersimpan." });
  }

  const tampil = jadwal.filter((j) => !filter || j.tanggal === filter);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-judul text-3xl font-bold italic text-[#f3e9da]">Jadwal dan Detail Sesi</h1>
        <p className="mt-1 font-mono text-xs uppercase tracking-widest text-[#d9b8ab]">
          Kirim ketersediaan dan unggah foto mentah
        </p>
      </div>

      <form onSubmit={tambah} className="max-w-md space-y-3 rounded-sm bg-[#e8dcc4] p-5 font-mono text-sm text-[#3d2a24] shadow-xl">
        <h2 className="font-judul text-xl font-bold italic text-[#7a1a20]">Kirim ketersediaan</h2>
        <label className="block">
          Tanggal
          <input type="date" name="tanggal" required value={form.tanggal} onChange={ubah} className={input} />
        </label>
        <label className="block">
          Jam mulai
          <input type="time" name="jam_mulai" required value={form.jam_mulai} onChange={ubah} className={input} />
        </label>
        <label className="block">
          Jam selesai
          <input type="time" name="jam_selesai" required value={form.jam_selesai} onChange={ubah} className={input} />
        </label>
        <button disabled={sibuk} className="cursor-pointer rounded-sm bg-[#7a1a20] px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-[#f3e9da] disabled:opacity-60">
          Simpan
        </button>
      </form>

      {pesan && <p role="status" className="font-mono text-sm text-[#f3e9da]">{pesan}</p>}

      <label className="block max-w-md font-mono text-xs uppercase tracking-widest text-[#d9b8ab]">
        Cari berdasarkan tanggal
        <input type="date" value={filter} onChange={(e) => setFilter(e.target.value)} className={input} />
      </label>

      {tampil.length === 0 && <p className="rounded-sm border border-dashed border-[#d9b8ab]/60 px-4 py-10 text-center font-judul italic text-[#d9b8ab]">Tidak ada jadwal.</p>}

      {tampil.map((j) => {
        const p = [].concat(j.pesanan || []).find((x) => x.status_pesanan === "dikonfirmasi");
        return (
          <article key={j.id_jadwal} className="rounded-sm bg-[#e8dcc4] p-5 font-mono text-sm text-[#3d2a24] shadow-xl">
            <h2 className="font-judul text-lg font-bold italic text-[#7a1a20]">
              {j.tanggal}, {j.jam_mulai.slice(0, 5)} sampai {j.jam_selesai.slice(0, 5)}
            </h2>
            <p>Status: {j.status}</p>
            {p && (
              <div className="mt-3 space-y-1">
                <p>Customer: {p.users?.nama} ({p.users?.no_telp})</p>
                <p>Paket: {p.paket?.nama_paket}</p>
                <p>Lokasi: {p.lokasi}</p>
                <p>Foto mentah terunggah: {[].concat(p.foto_mentah || []).length}</p>
                <label className="block text-sm">
                  Unggah foto mentah (JPG atau PNG, maksimal 5 MB)
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    disabled={sibuk}
                    onChange={(e) => {
                      unggah(p.id_pesanan, e.target.files[0]);
                      e.target.value = "";
                    }}
                    className="mt-1 block w-full rounded-sm border border-[#c9b393] bg-[#faf5ea] p-2 file:mr-3 file:rounded-sm file:border-0 file:bg-[#7a1a20] file:px-4 file:py-2 file:text-[#f3e9da]"
                  />
                </label>
                {status.id === p.id_pesanan && (
                  <p role="status" className="text-xs">{status.teks}</p>
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}