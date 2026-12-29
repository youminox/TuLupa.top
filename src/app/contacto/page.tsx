import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso Legal y Contacto — ${SITE_DOMAIN}`,
  description: `Datos identificativos del titular y canal directo de contacto de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/contacto/` },
};

export default function ContactLegalPage() {
  return (
    <section className="pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-white">
            Aviso Legal y Contacto
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Contacto y Datos del Propietario
          </h1>
        </header>

        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-[16px] leading-relaxed text-[#100d0c]/85 sm:p-10">
          <p>
            <strong>Titular y propietario legal:</strong> {LEGAL_OWNER.name}
          </p>
          <p>
            <strong>Domicilio:</strong> {LEGAL_OWNER.address}
          </p>
          <p>
            <strong>Dominio:</strong> {SITE_DOMAIN} ({SITE_URL})
          </p>
          <p>
            <strong>Correo electrónico de contacto:</strong>{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
          </p>
          <p>
            Si deseas proponer la revisión de una lupa o microscopio digital, reportar una ficha
            desactualizada o realizar cualquier consulta legal o editorial, escribe directamente a
            nuestro correo electrónico o visita la{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              página oficial de {LEGAL_OWNER.name}
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
