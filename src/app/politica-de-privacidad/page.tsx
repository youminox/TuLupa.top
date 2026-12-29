import type { Metadata } from "next";
import { LEGAL_OWNER, SITE_DOMAIN, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Política de Privacidad — ${SITE_DOMAIN}`,
  description: `Política de privacidad, protección de datos, cookies y publicidad de ${SITE_DOMAIN}, propiedad de ${LEGAL_OWNER.name}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-privacidad/` },
};

export default function PrivacyPolicyPage() {
  return (
    <section className="pb-24 pt-28 sm:pt-32">
      <div className="wrap max-w-4xl space-y-8">
        <header className="rounded-[2.25rem] border border-[#100d0c]/12 bg-[#100d0c] p-8 text-[#ece0d8] sm:p-11">
          <span className="inline-flex rounded-full bg-[#c8101a] px-3.5 py-1 font-mono text-[11px] font-bold uppercase text-white">
            Privacidad y Datos
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-[-0.045em] text-white sm:text-5xl">
            Política de Privacidad
          </h1>
        </header>

        <div className="space-y-5 rounded-[2rem] border border-[#100d0c]/12 bg-white p-7 text-[16px] leading-relaxed text-[#100d0c]/85 sm:p-10">
          <h2 className="text-xl font-black text-[#100d0c]">1. Responsable del Sitio Web</h2>
          <p>
            El dominio <strong>{SITE_DOMAIN}</strong> pertenece a{" "}
            <strong>{LEGAL_OWNER.name}</strong>, domiciliado en{" "}
            <strong>{LEGAL_OWNER.address}</strong>, con correo electrónico de contacto{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">2. Datos Recopilados y Finalidad</h2>
          <p>
            {SITE_DOMAIN} no exige registro de usuario ni almacena datos bancarios. Si utilizas el
            asistente de chat online, tus mensajes y un identificador técnico anónimo de sesión se
            procesan únicamente para responder tus consultas sobre lupas y microscopios y mejorar la
            calidad de nuestras guías. Asimismo, almacenamos en el navegador tu preferencia de tienda
            Amazon (España o USA/Latam) mediante <code>localStorage</code> y registramos métricas
            anónimas de clics salientes para medir qué guías resultan más útiles.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">3. Publicidad (Google AdSense) y Enlaces de Terceros</h2>
          <p>
            Este sitio puede mostrar anuncios servidos por Google AdSense y contener enlaces de
            afiliado hacia Amazon (<code>amazon.es</code> y <code>amazon.com</code>). Los
            proveedores externos como Google utilizan cookies para mostrar anuncios relevantes en
            función de tus visitas previas. Puedes administrar o desactivar la publicidad
            personalizada en la configuración de anuncios de Google o desde las opciones de tu
            navegador.
          </p>

          <h2 className="text-xl font-black text-[#100d0c]">4. Derechos del Usuario y Contacto</h2>
          <p>
            Puedes solicitar el acceso, rectificación o supresión de cualquier comunicación que nos
            hayas enviado escribiendo a{" "}
            <a href={`mailto:${LEGAL_OWNER.email}`} className="font-bold text-[#c8101a] underline">
              {LEGAL_OWNER.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
