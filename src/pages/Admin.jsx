import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

function Tombol({ teks, onClick, merah }) {
  const warna = merah ? "border border-red-600 text-red-600" : "bg-indigo-600 text-white";
  return (
    <button type="button" onClick={onClick} className={`rounded-lg px-4 py-2 text-sm ${warna}`}>
      {teks}
    </button>
  );
}

export default function Admin() {
  const [boleh, setBoleh] = useState(undefined);
  const [pesanan, setPesanan] = useState([]);
  const [pesan, setPesan] = useState("");

  const muat = useCallback(async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return setBoleh(false);

    const profil = await supabase.from("users").select("role").eq("id", auth.user.id).single();
    if (profil.data?.role !== "admin") return setBoleh(false);

    const { data, error } = await supabase
      .from("pesanan")
      .select("*, users!id_user(nama), paket(*), jadwal(*), pembayaran(*)")
      .order("tanggal_pesan", { ascending: false });

    if (error) {
      setPesan(`Data gagal dimuat: ${error.message}`);
    } else {
      const lengkap = await Promise.all(
        data.map(async (p) => {
          const bayar = [].concat(p.pembayaran || []).sort((a, b) =>
            String(b.tanggal_bayar).localeCompare(String(a.tanggal_bayar))
          )[0];
          if (!bayar) return { ...p, bayar };
          const link = await supabase.storage.from("bukti-bayar").createSignedUrl(bayar.bukti_bayar, 3600);
          return { ...p, bayar, link: link.data?.signedUrl };
        })
      );
      setPesanan(lengkap);
    }
    setBoleh(true);
  }, []);

  useEffect(() => {
    async function awal() {
      await muat();
    }
    awal();
  }, [muat]);

  async function ubah(tabel, kolomId, id, nilai) {
    setPesan("");
    const { data, error } = await supabase.from(tabel).update(nilai).eq(kolomId, id).select();
    if (error || data.length === 0) {
      setPesan(`Gagal menyimpan. ${error?.message ?? ""}`);
      return;
    }
    await muat();
  }

  if (boleh === undefined) return <p className="p-8 text-center">Memuat...</p>;
  if (!boleh) return <Navigate to="/" replace />;

  return (
    <main className="mx-auto max-w-2xl space-y-4 px-4 py-10">
      <h1 className="text-2xl font-bold">Kelola pesanan</h1>
      {pesan && <p role="status" className="text-red-600">{pesan}</p>}
      {pesanan.length === 0 && <p className="text-slate-500">Belum ada pesanan.</p>}

      {pesanan.map((p) => (
        <article key={p.id_pesanan} className="space-y-2 rounded-2xl bg-white p-6 shadow">
          <h2 className="text-lg font-semibold">{p.users?.nama}, paket {p.paket?.nama_paket}</h2>
          <p className="text-slate-600">
            {p.jadwal?.tanggal}, {p.jadwal?.jam_mulai.slice(0, 5)}, {p.lokasi}
          </p>

          <p>Status pesanan: <b>{p.status_pesanan}</b></p>
          {p.status_pesanan === "menunggu" && (
            <div className="flex gap-2">
              <Tombol teks="Konfirmasi" onClick={() => ubah("pesanan", "id_pesanan", p.id_pesanan, { status_pesanan: "dikonfirmasi" })} />
              <Tombol merah teks="Tolak" onClick={() => ubah("pesanan", "id_pesanan", p.id_pesanan, { status_pesanan: "ditolak" })} />
            </div>
          )}

          <p>Status pembayaran: <b>{p.bayar?.status_bayar ?? "belum bayar"}</b></p>
          {p.link && (
            <a href={p.link} target="_blank" rel="noreferrer" className="text-sm text-indigo-600 underline">
              Lihat bukti bayar
            </a>
          )}
          {p.bayar?.status_bayar === "menunggu" && (
            <div className="flex gap-2">
              <Tombol teks="Verifikasi bayar" onClick={() => ubah("pembayaran", "id_pembayaran", p.bayar.id_pembayaran, { status_bayar: "terverifikasi" })} />
              <Tombol merah teks="Tolak bayar" onClick={() => ubah("pembayaran", "id_pembayaran", p.bayar.id_pembayaran, { status_bayar: "ditolak" })} />
            </div>
          )}
        </article>
      ))}
    </main>
  );
}