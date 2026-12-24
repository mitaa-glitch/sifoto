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

  if (user === undefined) return <p className="text-[#f3e9da]">Memuat...</p>;
  if (user === null) return <Navigate to="/login" replace />;

  const input =
    "mt-1 w-full rounded-sm border border-[#c9b393] bg-[#faf5ea] px-3 py-2 text-sm normal-case tracking-normal text-[#3d2a24] outline-none focus:border-[#7a1a20]";
  const label = "block font-mono text-xs uppercase tracking-widest text-[#8a6f62]";

  return (
    <div>
      <h1 className="font-judul text-3xl font-bold italic text-[#f3e9da]">Buat Pesanan</h1>
      <p className="mt-1 font-mono text-xs uppercase tracking-widest text-[#d9b8ab]">
        Pilih paket, jadwal, dan lokasi sesi
      </p>
      <form onSubmit={kirim} className="mt-5 max-w-md space-y-4 rounded-sm bg-[#e8dcc4] p-5 shadow-xl">
        <label className={label}>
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

        <label className={label}>
          Jadwal Tersedia
          <select required value={idJadwal} onChange={(e) => setIdJadwal(e.target.value)} className={input}>
            <option value="">Pilih tanggal dan jam</option>
            {jadwal.map((j) => (
              <option key={j.id_jadwal} value={j.id_jadwal}>
                {formatTanggal(j.tanggal)}, {j.jam_mulai.slice(0, 5)} sampai {j.jam_selesai.slice(0, 5)}
              </option>
            ))}
          </select>
        </label>

        <label className={label}>
          Lokasi Sesi
          <input required placeholder="Contoh: Taman Kencana, Bogor" value={lokasi} onChange={(e) => setLokasi(e.target.value)} className={input} />
        </label>

        <button
          disabled={mengirim}
          className="cursor-pointer rounded-sm bg-[#7a1a20] px-5 py-2 font-mono text-xs font-bold uppercase tracking-widest text-[#f3e9da] disabled:opacity-60"
        >
          {mengirim ? "Mengirim..." : "Kirim Pesanan"}
        </button>

        {pesan && <p role="status" className="font-mono text-xs text-[#7a1a20]">{pesan}</p>}
      </form>
    </div>
  );
}