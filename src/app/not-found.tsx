import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center py-32">
      <div className="wrap max-w-xl text-center">
        <span className="inline-flex rounded-full bg-[#c8101a] px-4 py-1 font-mono text-xs font-bold uppercase text-white">
          Error 404
        </span>
        <h1 className="ravel-h mt-5 text-5xl sm:text-7xl">Fuera de foco.</h1>
        <p className="mt-5 text-base leading-relaxed text-[#100d0c]/80">
          La página que buscas no existe o cambió de ubicación. Vuelve al inicio o utiliza nuestro
          selector interactivo de aumentos y equipos ópticos.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href="/" className="btn text-base">
            Volver a TuLupa.top
          </Link>
          <Link href="/selector-de-aumentos/" className="more">
            Abrir selector de aumentos
          </Link>
        </div>
      </div>
    </section>
  );
}
