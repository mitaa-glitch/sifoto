import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

const buatPath = (idPesanan, file) =>
  `${idPesanan}/${Date.now()}.${file.name.split(".").pop()}`;

const input = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2";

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

  if (loading) return <p className="p-8 text-slate-500">Memuat...</p>;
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
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-10">
      <h1 className="text-2xl font-bold">Jadwal fotografer</h1>

      <form onSubmit={tambah} className="space-y-3 rounded-2xl bg-white p-6 shadow">
        <h2 className="font-semibold">Kirim ketersediaan</h2>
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
        <button disabled={sibuk} className="rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-60">
          Simpan
        </button>
      </form>

      {pesan && <p role="status" className="text-slate-600">{pesan}</p>}

      <label className="block">
        Cari berdasarkan tanggal
        <input type="date" value={filter} onChange={(e) => setFilter(e.target.value)} className={input} />
      </label>

      {tampil.length === 0 && <p className="text-slate-500">Tidak ada jadwal.</p>}

      {tampil.map((j) => {
        const p = [].concat(j.pesanan || []).find((x) => x.status_pesanan === "dikonfirmasi");
        return (
          <article key={j.id_jadwal} className="rounded-2xl bg-white p-6 shadow">
            <h2 className="font-semibold">
              {j.tanggal}, {j.jam_mulai.slice(0, 5)} sampai {j.jam_selesai.slice(0, 5)}
            </h2>
            <p className="text-slate-600">Status: {j.status}</p>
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
                    className="mt-1 block w-full file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-white"
                  />
                </label>
                {status.id === p.id_pesanan && (
                  <p role="status" className="text-sm text-slate-600">{status.teks}</p>
                )}
              </div>
            )}
          </article>
        );
      })}
    </main>
  );
}