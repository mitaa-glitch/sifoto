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

  if (user === undefined) return <p className="p-8 text-center">Memuat...</p>;
  if (user === null) return <Navigate to="/login" replace />;

  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-10">
      <h1 className="text-2xl font-bold">Pesanan saya</h1>
      {pesan && <p role="status" className="text-slate-600">{pesan}</p>}
      {pesanan.length === 0 && <p className="text-slate-500">Belum ada pesanan.</p>}

      {pesanan.map((p) => {
        const bayar = [].concat(p.pembayaran || []).sort((a, b) =>
          String(b.tanggal_bayar).localeCompare(String(a.tanggal_bayar))
        )[0];
        const bolehUnggah =
          p.status_pesanan !== "ditolak" && (!bayar || bayar.status_bayar === "ditolak");

        return (
          <article key={p.id_pesanan} className="rounded-2xl bg-white p-6 shadow">
            <h2 className="text-lg font-semibold">
              {p.paket?.nama_paket} - Rp {Number(p.paket?.harga).toLocaleString("id-ID")}
            </h2>
            {p.jadwal && (
              <p className="text-slate-600">
                {formatTanggal(p.jadwal.tanggal)}, {p.jadwal.jam_mulai.slice(0, 5)} sampai{" "}
                {p.jadwal.jam_selesai.slice(0, 5)}
              </p>
            )}
            <p className="text-slate-600">Lokasi: {p.lokasi}</p>
            <p className="mt-3">Status pesanan: <b>{p.status_pesanan}</b></p>
            <p>Status pembayaran: <b>{bayar ? bayar.status_bayar : "belum bayar"}</b></p>

            {bolehUnggah && (
              <label className="mt-3 block text-sm">
                Unggah bukti bayar (JPG, PNG, atau PDF, maksimal 2 MB)
                <input
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  disabled={mengunggah !== ""}
                  onChange={(e) => unggah(p.id_pesanan, e.target.files[0])}
                  className="mt-1 block w-full file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-white"
                />
              </label>
            )}
            {bolehUnggah && (
              <button
                type="button"
                disabled={mengunggah !== ""}
                onClick={async () => unggah(p.id_pesanan, await buatBuktiContoh())}
                className="mt-2 rounded-lg border border-indigo-600 px-4 py-2 text-sm text-indigo-600 disabled:opacity-60"
              >
                Pakai bukti contoh
              </button>
            )}
            {mengunggah === p.id_pesanan && <p className="text-sm">Mengunggah...</p>}
          </article>
        );
      })}
    </main>
  );
}