const foto = [
  ["/paket/basic.jpg", "object-left", "-rotate-6"],
  ["/paket/wisuda.jpg", "object-center", "-translate-y-4 rotate-3"],
  ["/paket/prewedding.jpg", "object-[90%_center]", "-rotate-3 translate-y-2"],
];

export default function AuthLayout({ children }) {
  return (
    <div className="grid items-start gap-6 md:grid-cols-2">
      <div className="pt-4">
        <h1 className="font-judul text-4xl font-bold italic text-[#f3e9da]">Selamat datang</h1>
        <p className="mt-3 font-mono text-sm leading-6 text-[#f3e9da]">
          Masuk untuk memesan sesi foto, memantau pembayaran, dan menerima hasil edit dalam satu tempat.
        </p>
        <div className="mt-8 flex justify-center pb-4">
          {foto.map(([src, posisi, gaya]) => (
            <div key={src} className={`-mx-2 bg-[#fffdf2] p-2 pb-6 shadow-xl ${gaya}`}>
              <img
                src={src}
                alt="Contoh hasil foto"
                className={`h-20 w-24 object-cover sm:h-24 sm:w-32 ${posisi}`}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-sm bg-[#e8dcc4] p-5 text-[#3d2a24] shadow-xl">{children}</div>
    </div>
  );
}