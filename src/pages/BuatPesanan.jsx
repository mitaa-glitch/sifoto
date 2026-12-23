import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

const formatTanggal = (tanggal) =>
  new Date(`${tanggal}T00:00:00`).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function BuatPesanan() {
  const [user, setUser] = useState(undefined);
  const [paket, setPaket] = useState([]);
  const [jadwal, setJadwal] = useState([]);
  const [idPaket, setIdPaket] = useState("");
  const [idJadwal, setIdJadwal] = useState("");
  const [lokasi, setLokasi] = useState("");
  const [pesan, setPesan] = useState("");
  const [mengirim, setMengirim] = useState(false);

  useEffect(() => {
    async function muat() {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
      if (!data.user) return;

      const hasilPaket = await supabase.from("paket").select("*").order("harga");
      const hasilJadwal = await supabase
        .from("jadwal")
        .select("*")
        .eq("status", "tersedia")
        .order("tanggal");

      if (hasilPaket.error || hasilJadwal.error) {
        setPesan("Data gagal dimuat. Coba refresh halaman.");
        return;
      }
      setPaket(hasilPaket.data);
      setJadwal(hasilJadwal.data);
    }
    muat();
  }, []);

  async function kirim(e) {
    e.preventDefault();
    setMengirim(true);
    setPesan("");

    const { error } = await supabase.from("pesanan").insert({
      id_user: user.id,
      id_paket: idPaket,
      id_jadwal: idJadwal,
      lokasi: lokasi.trim(),
      tanggal_pesan: new Date().toISOString(),
      status_pesanan: "menunggu",
    });

    setMengirim(false);

    if (error) {
      setPesan(`Pesanan gagal dibuat: ${error.message}`);
      return;
    }
    setJadwal((lama) => lama.filter((j) => String(j.id_jadwal) !== idJadwal));
    setIdJadwal("");
    setLokasi("");
    setPesan("Pesanan berhasil dibuat. Status: menunggu konfirmasi.");
  }

  if (user === undefined) return <p className="p-8 text-center">Memuat...</p>;
  if (user === null) return <Navigate to="/login" replace />;

  const input = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2";

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <form onSubmit={kirim} className="space-y-4 rounded-2xl bg-white p-8 shadow">
        <h1 className="text-2xl font-bold">Buat pesanan</h1>

        <label className="block">
          Paket
          <select required value={idPaket} onChange={(e) => setIdPaket(e.target.value)} className={input}>
            <option value="">Pilih paket</option>
            {paket.map((p) => (
              <option key={p.id_paket} value={p.id_paket}>
                {p.nama_paket} - Rp {Number(p.harga).toLocaleString("id-ID")}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          Jadwal
          <select required value={idJadwal} onChange={(e) => setIdJadwal(e.target.value)} className={input}>
            <option value="">Pilih jadwal</option>
            {jadwal.map((j) => (
              <option key={j.id_jadwal} value={j.id_jadwal}>
                {formatTanggal(j.tanggal)}, {j.jam_mulai.slice(0, 5)} sampai {j.jam_selesai.slice(0, 5)}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          Lokasi
          <input required value={lokasi} onChange={(e) => setLokasi(e.target.value)} className={input} />
        </label>

        <button
          disabled={mengirim}
          className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white disabled:opacity-60"
        >
          {mengirim ? "Mengirim..." : "Buat pesanan"}
        </button>

        {pesan && <p role="status" className="text-center text-slate-600">{pesan}</p>}
      </form>
    </main>
  );
}