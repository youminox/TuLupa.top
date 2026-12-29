import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Términos y Condiciones — ${SITE_DOMAIN}`,
  description: `Condiciones de uso del sitio web ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TermsPage() {
  return (
    <section className="pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-white">
            Condiciones de Uso
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Términos y Condiciones
          </h1>
        </header>

        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-[16px] leading-relaxed text-[#100d0c]/85 sm:p-10">
          <h2 className="text-xl font-black text-[#100d0c]">1. Titularidad y Objeto</h2>
          <p>
            <strong>{SITE_DOMAIN}</strong> es un portal informativo y comparativo propiedad de{" "}
            <strong>{LEGAL_OWNER.name}</strong>, domiciliado en{" "}
            <strong>{LEGAL_OWNER.address}</strong> (contacto:{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            ). Al navegar por el sitio aceptas estos términos de uso.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">2. Naturaleza Informativa y Óptica Médica</h2>
          <p>
            Las guías, tablas de dioptrías, cálculos de aumento y recomendaciones sobre baja visión
            de {SITE_DOMAIN} tienen finalidad estrictamente informativa y divulgativa. En casos de
            patologías oculares (como degeneración macular, glaucoma o cataratas), consulta siempre
            con un oftalmólogo u optometrista especialista en baja visión antes de adquirir ayudas
            clínicas específicas.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">3. Propiedad Intelectual y Compras en Amazon</h2>
          <p>
            Todos los textos, herramientas interactivas y comparativas originales de {SITE_DOMAIN}{" "}
            están protegidos por derechos de autor. {SITE_DOMAIN} no vende productos directamente ni
            gestiona pagos o garantías: cualquier compra realizada mediante enlaces salientes se
            celebra directamente con Amazon o sus vendedores bajo sus propias condiciones.
          </p>
        </div>
      </div>
    </section>
  );
}
