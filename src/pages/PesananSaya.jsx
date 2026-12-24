import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

const formatTanggal = (tanggal) =>
  new Date(`${tanggal}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

function buatBuktiContoh() {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 200;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 400, 200);
  ctx.fillStyle = "#000000";
  ctx.font = "24px sans-serif";
  ctx.fillText("BUKTI BAYAR CONTOH (DEMO)", 20, 100);
  return new Promise((resolve) =>
    canvas.toBlob((blob) =>
      resolve(new File([blob], "bukti-contoh.png", { type: "image/png" }))
    )
  );
}

export default function PesananSaya() {
  const [user, setUser] = useState(undefined);
  const [pesanan, setPesanan] = useState([]);
  const [pesan, setPesan] = useState("");
  const [mengunggah, setMengunggah] = useState("");

  const muat = useCallback(async () => {
    const { data: auth } = await supabase.auth.getUser();
    setUser(auth.user);
    if (!auth.user) return;

    const { data, error } = await supabase
      .from("pesanan")
      .select("*, paket(*), jadwal(*), pembayaran(*)")
      .eq("id_user", auth.user.id)
      .order("tanggal_pesan", { ascending: false });

    if (error) {
      setPesan(`Data gagal dimuat: ${error.message}`);
      return;
    }
    setPesanan(data);
  }, []);

  useEffect(() => {
    async function awal() {
      await muat();
    }
    awal();
  }, [muat]);

  async function unggah(idPesanan, file) {
    if (!file) return;
    setPesan("");
    setMengunggah(idPesanan);

    const path = `${user.id}/${idPesanan}-${Date.now()}.${file.name.split(".").pop()}`;
    const upload = await supabase.storage.from("bukti-bayar").upload(path, file);

    if (upload.error) {
      setPesan(`Unggah gagal: ${upload.error.message}`);
      setMengunggah("");
      return;
    }

    const { error } = await supabase.from("pembayaran").insert({
      id_pesanan: idPesanan,
      bukti_bayar: path,
      tanggal_bayar: new Date().toISOString(),
      status_bayar: "menunggu",
    });

    setMengunggah("");
    setPesan(error ? `Pembayaran gagal disimpan: ${error.message}` : "Bukti bayar berhasil diunggah.");
    await muat();
  }

   if (user === undefined) return <p className="text-[#f3e9da]">Memuat...</p>;
  if (user === null) return <Navigate to="/login" replace />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-judul text-3xl font-bold italic text-[#f3e9da]">Pesanan Saya</h1>
        <p className="mt-1 font-mono text-xs uppercase tracking-widest text-[#d9b8ab]">
          Pantau status pesanan dan pembayaran
        </p>
      </div>
      {pesan && <p role="status" className="font-mono text-sm text-[#f3e9da]">{pesan}</p>}
      {pesanan.length === 0 && (
        <p className="rounded-sm border border-dashed border-[#d9b8ab]/60 px-4 py-10 text-center font-judul italic text-[#d9b8ab]">
          Belum ada pesanan. Buat pesanan dulu di tab Buat Pesanan.
        </p>
      )}

      {pesanan.map((p) => {
        const bayar = [].concat(p.pembayaran || []).sort((a, b) =>
          String(b.tanggal_bayar).localeCompare(String(a.tanggal_bayar))
        )[0];
        const bolehUnggah =
          p.status_pesanan !== "ditolak" && (!bayar || bayar.status_bayar === "ditolak");

        return (
          <article key={p.id_pesanan} className="rounded-sm bg-[#e8dcc4] p-5 font-mono text-sm text-[#3d2a24] shadow-xl">
            <h2 className="font-judul text-xl font-bold italic text-[#7a1a20]">{p.paket?.nama_paket}</h2>
            <p className="font-bold text-[#7a1a20]">Rp {Number(p.paket?.harga).toLocaleString("id-ID")}</p>
            {p.jadwal && (
              <p className="mt-2">
                {formatTanggal(p.jadwal.tanggal)}, {p.jadwal.jam_mulai.slice(0, 5)} sampai{" "}
                {p.jadwal.jam_selesai.slice(0, 5)}
              </p>
            )}
            <p>Lokasi: {p.lokasi}</p>
            <p className="mt-3 border-t border-dashed border-[#c9b393] pt-3">
              Status pesanan: <b>{p.status_pesanan}</b>
            </p>
            <p>Status pembayaran: <b>{bayar ? bayar.status_bayar : "belum bayar"}</b></p>

            {bolehUnggah && (
              <label className="mt-3 block text-xs">
                Unggah bukti bayar (JPG, PNG, atau PDF, maksimal 2 MB)
                <input
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  disabled={mengunggah !== ""}
                  onChange={(e) => unggah(p.id_pesanan, e.target.files[0])}
                  className="mt-1 block w-full rounded-sm border border-[#c9b393] bg-[#faf5ea] p-2 file:mr-3 file:rounded-sm file:border-0 file:bg-[#7a1a20] file:px-4 file:py-2 file:text-[#f3e9da]"
                />
              </label>
            )}
            {bolehUnggah && (
              <button
                type="button"
                disabled={mengunggah !== ""}
                onClick={async () => unggah(p.id_pesanan, await buatBuktiContoh())}
                className="mt-2 cursor-pointer rounded-sm border border-[#7a1a20] px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#7a1a20] disabled:opacity-60"
              >
                Pakai bukti contoh
              </button>
            )}
            {mengunggah === p.id_pesanan && <p className="mt-2 text-xs">Mengunggah...</p>}
          </article>
        );
      })}
    </div>
  );
}
