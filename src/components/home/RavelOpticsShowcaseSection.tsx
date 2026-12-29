"use client";

import { useEffect, useRef } from "react";
import { scrollToSelector } from "@/lib/chat-constants";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function RavelOpticsShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const visual1Ref = useRef<HTMLDivElement | null>(null);
  const visual2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!section || !path || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let secTop = 0;
    let secHeight = 1;
    let rafId = 0;

    function buildThread() {
      if (!section || !path || !svg || !visual1Ref.current || !visual2Ref.current) return;
      const rect = section.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      secTop = rect.top + window.scrollY;
      secHeight = Math.max(1, H);

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const strokeW = Math.max(5, W * 0.0065);
      path.setAttribute("stroke-width", strokeW.toFixed(2));

      const isMobile = W <= 760;
      const startX = isMobile ? W - 9 : W - 26;

      const r1 = visual1Ref.current.getBoundingClientRect();
      const r2 = visual2Ref.current.getBoundingClientRect();
      const p1 = { x: r1.left - rect.left + r1.width / 2, y: r1.top - rect.top + r1.height / 2 };
      const p2 = { x: r2.left - rect.left + r2.width / 2, y: r2.top - rect.top + r2.height / 2 };

      const pts: { x: number; y: number }[] = isMobile
        ? [
            { x: startX, y: 0 },
            p1,
            { x: startX, y: p1.y + (p2.y - p1.y) * 0.45 },
            p2,
            { x: startX, y: H },
          ]
        : [
            { x: startX, y: 0 },
            p1,
            p2,
            { x: W * 0.5, y: H },
          ];

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const m = (b.y - a.y) * 0.55;
        d += ` C ${a.x.toFixed(1)} ${(a.y + m).toFixed(1)}, ${b.x.toFixed(1)} ${(b.y - m).toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    }

    function updateDash() {
      if (!path || totalLen <= 0) return;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const prog = clamp((window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight, 0, 1);
      path.style.strokeDashoffset = `${(totalLen * (1 - prog)).toFixed(1)}`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDash);
    }

    buildThread();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildThread, { passive: true });
    window.addEventListener("load", buildThread, { passive: true });
    document.fonts?.ready.then(buildThread).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildThread);
      window.removeEventListener("load", buildThread);
    };
  }, []);

  return (
    <section id="equipos" ref={sectionRef}>
      {/* Self-drawing Continuous Crimson Optical Thread */}
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="equipos-inner">
        <h2
          className="ravel-h"
          style={{ fontSize: "clamp(46px, 8.6vw, 160px)" }}
        >
          Dos mundos.
          <br />
          Una misma nitidez.
        </h2>

        {/* Row 1: Óptica pura (photo/visual left, copy right) */}
        <article id="optica-pura" className="row">
          <div ref={visual1Ref} className="row-visual">
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración técnica de lupa Triplet acromática 10x y estereomicroscopio óptico con cristal sin aberración cromática"
            >
              <rect
                x="44"
                y="84"
                width="512"
                height="432"
                rx="34"
                fill="#f7efe8"
                stroke="#100d0c"
                strokeWidth="5"
              />
              {/* Optical bench calibration grid */}
              <line x1="90" y1="438" x2="510" y2="438" stroke="#100d0c" strokeWidth="3" strokeDasharray="10 10" strokeOpacity="0.24" />
              {/* Triplet Loupe Housing */}
              <g transform="translate(275 280)">
                <circle cx="0" cy="0" r="118" fill="#100d0c" />
                <circle cx="0" cy="0" r="92" fill="#e6effc" stroke="#7a4a00" strokeWidth="6" />
                {/* Optical Refraction Rings */}
                <circle cx="0" cy="0" r="64" fill="none" stroke="#0a2a9c" strokeWidth="2.5" strokeDasharray="6 6" />
                <circle cx="-26" cy="-28" r="24" fill="#ffffff" opacity="0.65" />
                {/* Reticle cross */}
                <line x1="-76" y1="0" x2="76" y2="0" stroke="#c8101a" strokeWidth="2.5" />
                <line x1="0" y1="-76" x2="0" y2="76" stroke="#c8101a" strokeWidth="2.5" />
                {/* Swivel Metallic Case */}
                <path
                  d="M 86 -54 L 186 -10 C 206 0, 206 34, 186 44 L 86 84 Z"
                  fill="#7a4a00"
                  stroke="#100d0c"
                  strokeWidth="5"
                />
                <circle cx="164" cy="17" r="14" fill="#ece0d8" stroke="#100d0c" strokeWidth="4" />
              </g>
              <text
                x="92"
                y="142"
                fill="#7a4a00"
                fontFamily="monospace"
                fontSize="18"
                fontWeight="700"
              >
                TRIPLET 10X · APLANÁTICO · 0 ms LATENCIA
              </text>
              <text
                x="92"
                y="482"
                fill="#100d0c"
                fontFamily="monospace"
                fontSize="16"
                fontWeight="700"
                opacity="0.7"
              >
                JOYERÍA · NUMISMÁTICA · RELOJERÍA · ESTEREO 3D
              </text>
            </svg>
          </div>

          <div className="row-copy">
            <h3>Óptica pura.</h3>
            <p>
              Lupas Triplet acromáticas de BelOMO y Bausch &amp; Lomb, viseras prismáticas
              OptiVISOR, lámparas lupa de cristal y estereomicroscopios 3D con percepción real de
              profundidad.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToSelector({ taskId: "joyeria-gemologia" })}
                className="btn text-base"
              >
                Configurar lupa óptica
              </button>
              <a href="/categoria/lupas-joyero-relojero-coleccionismo/" className="more">
                Explorar lupas
              </a>
            </div>
          </div>
        </article>

        {/* Row 2: Visión digital (copy left, visual right on desktop) */}
        <article id="digitales" className="row">
          <div
            className="row-copy row-alt-copy"
            style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}
          >
            <h3>Visión digital.</h3>
            <p>
              Microscopios digitales LCD y HDMI 4K de TOMLOV, Andonstar y Elikliv junto a sondas
              USB y WiFi para microsoldadura SMD, documentación de monedas y aulas STEM sin fatiga
              cervical.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToSelector({ taskId: "microsoldadura-smd" })}
                className="btn text-base"
              >
                Configurar microscopio
              </button>
              <a href="/categoria/microscopios-digitales-pantalla/" className="more">
                Ver rankings LCD/HDMI
              </a>
            </div>
          </div>

          <div ref={visual2Ref} className="row-visual row-alt-visual" style={{ order: 2 }}>
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración técnica de microscopio digital HDMI con pantalla IPS de 10 pulgadas, columna metálica alta y anillo LED"
            >
              <rect
                x="44"
                y="84"
                width="512"
                height="432"
                rx="34"
                fill="#100d0c"
                stroke="#100d0c"
                strokeWidth="5"
              />
              {/* Metal Base */}
              <rect x="130" y="424" width="340" height="26" rx="8" fill="#ece0d8" />
              {/* Vertical Column */}
              <rect x="382" y="150" width="24" height="278" rx="6" fill="#d3c5bc" />
              {/* IPS Screen */}
              <rect
                x="148"
                y="148"
                width="224"
                height="152"
                rx="16"
                fill="#0a2a9c"
                stroke="#ece0d8"
                strokeWidth="6"
              />
              {/* Circuit Graphic Inside Screen */}
              <path
                d="M 176 224 L 222 224 L 244 202 L 344 202 M 176 254 L 256 254 L 278 232 L 344 232"
                stroke="#85b5ff"
                strokeWidth="4"
                fill="none"
              />
              <rect x="234" y="210" width="52" height="44" rx="6" fill="#100d0c" stroke="#e6b84d" strokeWidth="3" />
              {/* Lens Barrel + Crimson Focus Ring */}
              <rect x="234" y="300" width="52" height="72" rx="6" fill="#3a3330" />
              <rect x="228" y="330" width="64" height="18" rx="4" fill="#c8101a" />
              {/* LED Illumination Cone */}
              <polygon points="238,372 282,372 328,424 192,424" fill="#ffffff" opacity="0.14" />
              {/* Working Distance Arrow */}
              <line x1="170" y1="372" x2="170" y2="422" stroke="#c8101a" strokeWidth="3" />
              <text x="86" y="402" fill="#ece0d8" fontFamily="monospace" fontSize="14" fontWeight="700">
                WD 150 mm
              </text>
              <text
                x="84"
                y="126"
                fill="#ece0d8"
                fontFamily="monospace"
                fontSize="16"
                fontWeight="700"
                opacity="0.85"
              >
                IPS 7&quot;–10.1&quot; · HDMI 4K · BRAZO ALTO
              </text>
            </svg>
          </div>
        </article>
      </div>
    </section>
  );
}
