import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import AuthLayout from "../components/AuthLayout";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [lihat, setLihat] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setSubmitting(false);
    if (error) setError("Email atau password salah");
    else navigate("/");
  }

  const input =
    "mt-1 w-full rounded-sm border border-[#c9b393] bg-[#faf5ea] px-3 py-2 text-sm normal-case tracking-normal outline-none focus:border-[#7a1a20]";
  const label = "block font-mono text-xs uppercase tracking-widest text-[#8a6f62]";

  return (
    <AuthLayout>
      <h2 className="font-judul text-2xl font-bold italic text-[#7a1a20]">Masuk ke akun</h2>
      <p className="mt-1 font-mono text-xs text-[#8a6f62]">Gunakan email dan kata sandi yang terdaftar.</p>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <label className={label}>
          Email
          <input type="email" placeholder="nama@email.com" className={input} value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className={label}>
          Kata Sandi
          <div className="relative">
            <input type={lihat ? "text" : "password"} className={`${input} pr-24`} value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setLihat(!lihat)} className="absolute right-3 top-1/2 -translate-y-1/3 cursor-pointer text-xs uppercase text-[#7a1a20]">
              {lihat ? "Tutup" : "Lihat"}
            </button>
          </div>
        </label>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button disabled={submitting} className="cursor-pointer rounded-sm bg-[#7a1a20] px-5 py-2 font-mono text-xs font-bold uppercase tracking-widest text-[#f3e9da] disabled:opacity-60">
          {submitting ? "Memproses..." : "Masuk"}
        </button>
      </form>
      <p className="mt-4 border-t border-dashed border-[#c9b393] pt-3 font-mono text-xs">
        Belum punya akun?{" "}
        <Link to="/register" className="text-[#7a1a20] underline">Daftar sekarang</Link>
      </p>
    </AuthLayout>
  );
}