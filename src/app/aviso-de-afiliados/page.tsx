import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Aviso de Afiliados de Amazon — ${SITE_DOMAIN}`,
  description: `Divulgación oficial del Programa de Afiliados de Amazon en ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/aviso-de-afiliados/` },
};

export default function AffiliateDisclosurePage() {
  return (
    <section className="pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-white">
            Transparencia Comercial
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Aviso de Afiliados de Amazon
          </h1>
        </header>

        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-[16px] leading-relaxed text-[#100d0c]/85 sm:p-10">
          <p>
            <strong>En calidad de Afiliado de Amazon, {SITE_DOMAIN} obtiene ingresos por las compras adscritas que cumplen los requisitos aplicables.</strong>
          </p>
          <p>
            Este sitio web pertenece a <strong>{LEGAL_OWNER.name}</strong>, domiciliado en{" "}
            <strong>{LEGAL_OWNER.address}</strong> (correo electrónico:{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            ), y participa en el Programa de Afiliados de Amazon España (<code>amazon.es</code>) y
            Amazon Estados Unidos / Latinoamérica (<code>amazon.com</code>), diseñado para ofrecer a
            los editores una forma de financiar sus guías y herramientas gratuitas mediante enlaces
            hacia productos reales disponibles en Amazon.
          </p>
          <p>
            El uso de nuestros enlaces hacia Amazon <strong>no supone ningún coste adicional</strong>{" "}
            para el lector: el precio final del producto es exactamente el mismo que encontrarías
            accediendo directamente a la tienda. Nuestras comparativas, análisis técnicos y el
            selector interactivo de aumentos se elaboran con independencia editorial, señalando
            tanto ventajas como limitaciones reales de cada dispositivo óptico.
          </p>
          <p>
            Los precios, disponibilidad y condiciones de envío en Amazon pueden variar en cualquier
            momento; te recomendamos comprobar siempre la información vigente directamente en la
            ficha de Amazon antes de confirmar tu compra. Puedes conocer más sobre el responsable de
            esta web en{" "}
            <Link href="/carlos-eden-lingan-borja/" className="font-bold text-[#c8101a] underline">
              la página oficial del propietario
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
