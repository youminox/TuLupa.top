"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  setUserAmazonRegion,
  type AmazonRegion,
} from "@/lib/amazon";

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [solidBg, setSolidBg] = useState(!isHome);
  const [menuOpen, setMenuOpen] = useState(false);
  const [region, setRegion] = useState<AmazonRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") setRegion(custom.detail);
    };
    window.addEventListener(REGION_EVENT, onRegion);
    return () => window.removeEventListener(REGION_EVENT, onRegion);
  }, []);

  useEffect(() => {
    if (!isHome) {
      setSolidBg(true);
      return;
    }
    setSolidBg(window.scrollY / Math.max(1, window.innerHeight) > 6.5);

    const onFilmScroll = (e: Event) => {
      const s = (e as CustomEvent<{ s?: number }>).detail?.s ?? 0;
      setSolidBg(s > 6.5);
    };
    window.addEventListener("tulupa-film-scroll", onFilmScroll);
    return () => window.removeEventListener("tulupa-film-scroll", onFilmScroll);
  }, [isHome]);

  const navLinks = [
    { href: isHome ? "#selector" : "/selector-de-aumentos/", label: "Selector" },
    { href: isHome ? "#equipos" : "/#equipos", label: "Equipos" },
    { href: isHome ? "#analisis-visuales" : "/#analisis-visuales", label: "Comparativas" },
    { href: "/guias/", label: "Guías" },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 transition-colors duration-300 ${
        solidBg || menuOpen
          ? "border-b border-[#100d0c]/10 bg-[#ece0d8]/95 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div
        className="mx-auto flex max-w-[1440px] items-center justify-between"
        style={{ padding: "16px var(--pad)" }}
      >
        <Link
          href={isHome ? "#top" : "/"}
          className="font-black tracking-[-0.06em] text-[#100d0c] transition-colors hover:text-[#c8101a]"
          style={{ fontSize: "clamp(26px, 2.4vw, 34px)", lineHeight: 1 }}
        >
          TuLupa<span className="text-[#c8101a]">.</span>
        </Link>

        <nav className="hidden items-center md:flex" style={{ gap: "clamp(18px, 2.4vw, 38px)" }}>
          {navLinks.map((lnk) => (
            <Link
              key={lnk.label}
              href={lnk.href}
              className="text-[17px] font-bold tracking-[-0.02em] text-[#100d0c] transition-colors hover:text-[#c8101a]"
            >
              {lnk.label}
            </Link>
          ))}

          <div className="inline-flex items-center gap-1 rounded-full border border-[#100d0c]/15 bg-[#ece0d8]/85 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setUserAmazonRegion("ES")}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                region === "ES"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
              aria-label="Seleccionar Amazon España"
            >
              ES
            </button>
            <button
              type="button"
              onClick={() => setUserAmazonRegion("US")}
              className={`rounded-full px-2.5 py-1 transition-colors ${
                region === "US"
                  ? "bg-[#100d0c] text-[#ece0d8]"
                  : "text-[#100d0c]/75 hover:text-[#100d0c]"
              }`}
              aria-label="Seleccionar Amazon USA y Latinoamérica"
            >
              US
            </button>
          </div>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#100d0c]/20 bg-[#ece0d8]/85 text-[#100d0c] md:hidden"
          aria-label="Abrir menú de navegación"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-[#100d0c]/10 bg-[#ece0d8] px-5 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((lnk) => (
              <Link
                key={lnk.label}
                href={lnk.href}
                onClick={() => setMenuOpen(false)}
                className="py-1.5 text-lg font-black text-[#100d0c] hover:text-[#c8101a]"
              >
                {lnk.label}
              </Link>
            ))}
            <div className="flex items-center gap-2 pt-2">
              <span className="text-xs font-bold text-[#100d0c]/70">Tienda Amazon:</span>
              <button
                type="button"
                onClick={() => setUserAmazonRegion("ES")}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  region === "ES" ? "bg-[#100d0c] text-white" : "bg-white text-[#100d0c]"
                }`}
              >
                España
              </button>
              <button
                type="button"
                onClick={() => setUserAmazonRegion("US")}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  region === "US" ? "bg-[#100d0c] text-white" : "bg-white text-[#100d0c]"
                }`}
              >
                USA / Latam
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
