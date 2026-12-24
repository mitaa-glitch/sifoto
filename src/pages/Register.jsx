import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import AuthLayout from "../components/AuthLayout";

export default function Register() {
  const navigate = useNavigate();
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [noTelp, setNoTelp] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!nama.trim() || !email.trim() || !noTelp.trim() || !password) {
      setError("Data belum lengkap");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nama, no_telp: noTelp } },
    });
    setSubmitting(false);
    if (error) {
      if (error.message.toLowerCase().includes("already")) {
        setError("Email sudah digunakan");
      } else {
        setError(error.message);
      }
      return;
    }
    navigate("/");
  }

  const input =
    "mt-1 w-full rounded-sm border border-[#c9b393] bg-[#faf5ea] px-3 py-2 text-sm normal-case tracking-normal outline-none focus:border-[#7a1a20]";
  const label = "block font-mono text-xs uppercase tracking-widest text-[#8a6f62]";

  return (
    <AuthLayout>
      <h2 className="font-judul text-2xl font-bold italic text-[#7a1a20]">Daftar akun</h2>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <label className={label}>
          Nama
          <input className={input} value={nama} onChange={(e) => setNama(e.target.value)} />
        </label>
        <label className={label}>
          Email
          <input type="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className={label}>
          Nomor Telepon
          <input className={input} value={noTelp} onChange={(e) => setNoTelp(e.target.value)} />
        </label>
        <label className={label}>
          Kata Sandi
          <input type="password" className={input} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button disabled={submitting} className="cursor-pointer rounded-sm bg-[#7a1a20] px-5 py-2 font-mono text-xs font-bold uppercase tracking-widest text-[#f3e9da] disabled:opacity-60">
          {submitting ? "Memproses..." : "Daftar"}
        </button>
      </form>
      <p className="mt-4 border-t border-dashed border-[#c9b393] pt-3 font-mono text-xs">
        Sudah punya akun?{" "}
        <Link to="/login" className="text-[#7a1a20] underline">Masuk</Link>
      </p>
    </AuthLayout>
  );
}