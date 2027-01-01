"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import { formatAmazonFetchedAt } from "@/lib/amazon-creators-client";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatRecommendedProduct {
  asin?: string | null;
  title: string;
  badge?: string | null;
  best_for?: string | null;
  image_url?: string | null;
  url: string;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  is_out_of_stock?: boolean | null;
  fetched_at?: string | null;
  live?: boolean;
  country?: "ES" | "US";
  article_slug?: string | null;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor óptico de TuLupa.top. Dime qué necesitas observar (electrónica SMD, monedas, joyas, lectura, biología o miniaturas), tu distancia de trabajo y presupuesto, y te recomiendo el aumento real y modelos exactos en Amazon.";

const INITIAL_SUGGESTIONS = [
  "¿Qué microscopio digital recomiendas para microsoldadura SMD con buena distancia de trabajo?",
  "¿Lupa Triplet 10x de BelOMO o lupa 40x LED para revisar monedas y joyas?",
  "¿Cuántos aumentos y dioptrías necesito para leer letra pequeña con baja visión?",
];

function renderMessageWithLinks(content: string) {
  const parts = content.split(/(https?:\/\/[^\s)]+)/g);
  return parts.map((part, idx) => {
    if (/^https?:\/\//.test(part)) {
      const isAmazon = /(amazon\.es|amazon\.com|amzn\.to)/i.test(part);
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel={isAmazon ? "nofollow sponsored noopener noreferrer" : "noopener noreferrer"}
          className="font-bold text-[#c8101a] underline break-all hover:text-[#100d0c]"
        >
          {isAmazon ? "Ver en Amazon ↗" : part}
        </a>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("tulupa-visitor");
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const onRegion = (e: Event) => {
      const custom = e as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") setRegion(custom.detail);
    };
    window.addEventListener(REGION_EVENT, onRegion);

    try {
      let vid = localStorage.getItem("tulupa_visitor_id");
      if (!vid) {
        vid = `tlp-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("tulupa_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener(REGION_EVENT, onRegion);
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function trackChatProductClick(prod: ChatRecommendedProduct) {
    try {
      const payload = JSON.stringify({
        action: "track_click",
        session_id: sessionId,
        visitor_id: visitorId,
        category: "chat_amazon_card",
        article_slug: prod.article_slug || "chat-widget",
        article_title: prod.title.slice(0, 120),
        target_url: prod.url,
        page_url: window.location.href,
      });
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        navigator.sendBeacon(
          CHAT_ENDPOINT,
          new Blob([payload], { type: "text/plain;charset=UTF-8" })
        );
      }
    } catch {
      // never block navigation
    }
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const currentRegion = detectUserAmazonRegion();
      setRegion(currentRegion);

      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: currentRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        const recProducts = Array.isArray(data.recommended_products)
          ? (data.recommended_products as ChatRecommendedProduct[])
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recProducts,
          },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Prueba de nuevo en unos segundos o usa nuestro Selector de Aumentos en TuLupa.top/selector-de-aumentos/.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Hubo un problema de conexión temporal. Puedes repetir tu consulta o probar nuestro Selector Interactivo de Aumentos.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {open && (
        <div
          role="dialog"
          aria-label="Asesor óptico de TuLupa.top"
          className="mb-3 flex h-[540px] w-[min(410px,calc(100vw-24px))] flex-col overflow-hidden rounded-3xl border border-[#100d0c]/20 bg-[#ece0d8] shadow-2xl"
        >
          <div className="flex items-center justify-between bg-[#100d0c] px-5 py-4 text-white">
            <div>
              <p className="text-sm font-black tracking-tight">Asesor Óptico · TuLupa.top</p>
              <p className="text-[11px] text-[#ece0d8]/75">
                Lupas, dioptrías y microscopios · Amazon {region === "ES" ? "España" : "USA/Latam"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold text-white hover:bg-[#c8101a]"
              aria-label="Cerrar chat"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => (
              <div key={idx} className="space-y-2">
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "ml-auto bg-[#c8101a] text-white"
                      : "border border-[#100d0c]/12 bg-white text-[#100d0c]"
                  }`}
                >
                  {m.role === "assistant" ? renderMessageWithLinks(m.content) : m.content}
                </div>

                {/* Visual Recommended Amazon Product Cards */}
                {m.role === "assistant" &&
                  m.recommended_products &&
                  m.recommended_products.length > 0 && (
                    <div className="space-y-2 pl-0.5">
                      {m.recommended_products.map((prod, pIdx) => {
                        const imgKey = `${idx}-${pIdx}-${prod.asin || prod.title}`;
                        const showStrictLivePrice = Boolean(
                          region === "ES" &&
                            prod.country !== "US" &&
                            prod.live === true &&
                            prod.price_display &&
                            !prod.is_out_of_stock
                        );
                        const fetchedLabel = showStrictLivePrice
                          ? formatAmazonFetchedAt(prod.fetched_at)
                          : null;

                        return (
                          <div
                            key={imgKey}
                            className="rounded-2xl border border-[#100d0c]/14 bg-white p-3 shadow-xs transition-colors hover:border-[#c8101a]/55"
                          >
                            <div className="flex items-start gap-3">
                              {prod.image_url && !failedImages[imgKey] && (
                                <a
                                  href={prod.url}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  data-chat-tracked="1"
                                  onClick={() => trackChatProductClick(prod)}
                                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5"
                                >
                                  <img
                                    src={prod.image_url}
                                    alt={prod.title}
                                    loading="lazy"
                                    onError={() =>
                                      setFailedImages((prev) => ({ ...prev, [imgKey]: true }))
                                    }
                                    className="max-h-13 max-w-13 object-contain"
                                  />
                                </a>
                              )}

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {prod.badge && (
                                    <span className="rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#c8101a]">
                                      {prod.badge}
                                    </span>
                                  )}
                                  {showStrictLivePrice && prod.in_stock && (
                                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-800">
                                      ✓ En stock
                                    </span>
                                  )}
                                  {region === "ES" && prod.live && prod.is_out_of_stock && (
                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[9px] font-bold text-amber-900">
                                      Sin stock
                                    </span>
                                  )}
                                </div>

                                <p className="mt-1 line-clamp-2 text-xs font-black leading-snug text-[#100d0c]">
                                  {prod.title}
                                </p>

                                {prod.best_for && (
                                  <p className="mt-0.5 line-clamp-1 text-[11px] text-[#7a4a00]">
                                    {prod.best_for}
                                  </p>
                                )}

                                {showStrictLivePrice && (
                                  <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
                                    <span className="text-sm font-black text-[#100d0c]">
                                      {prod.price_display}
                                    </span>
                                    {prod.list_price_display &&
                                      prod.list_price_display !== prod.price_display && (
                                        <span className="text-[11px] text-[#100d0c]/45 line-through">
                                          {prod.list_price_display}
                                        </span>
                                      )}
                                    {prod.savings_percentage && prod.savings_percentage > 0 && (
                                      <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
                                        -{prod.savings_percentage}%
                                      </span>
                                    )}
                                  </div>
                                )}

                                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                  <a
                                    href={prod.url}
                                    target="_blank"
                                    rel="nofollow sponsored noopener noreferrer"
                                    data-chat-tracked="1"
                                    onClick={() => trackChatProductClick(prod)}
                                    className="inline-flex items-center gap-1 rounded-full bg-[#c8101a] px-3 py-1 text-[11px] font-black text-white transition-colors hover:bg-[#a90c15]"
                                  >
                                    <span>
                                      {showStrictLivePrice
                                        ? "Ver en Amazon.es"
                                        : region === "ES"
                                          ? "Ver precio en Amazon.es"
                                          : "Ver en Amazon"}
                                    </span>
                                    <span aria-hidden="true">↗</span>
                                  </a>

                                  {fetchedLabel && (
                                    <span className="font-mono text-[9px] text-[#100d0c]/50">
                                      Act. {fetchedLabel}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="max-w-[75%] rounded-2xl border border-[#100d0c]/12 bg-white px-4 py-3 text-xs font-bold text-[#100d0c]/70">
                Calculando recomendación óptica…
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && !loading && (
            <div className="flex gap-1.5 overflow-x-auto border-t border-[#100d0c]/10 bg-[#f6eee9] px-3 py-2">
              {suggestions.slice(0, 3).map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => void sendMessage(sug)}
                  className="shrink-0 rounded-full border border-[#100d0c]/15 bg-white px-3 py-1 text-[11px] font-bold text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a]"
                >
                  {sug.length > 44 ? `${sug.slice(0, 44)}…` : sug}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#100d0c]/12 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ej: lupa para microsoldadura o monedas..."
              className="flex-1 rounded-full border border-[#100d0c]/20 bg-[#f6eee9] px-4 py-2.5 text-sm text-[#100d0c] outline-none focus:border-[#c8101a]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-[#c8101a] px-4 py-2.5 text-xs font-black text-white transition-colors hover:bg-[#a90c15] disabled:opacity-50"
            >
              Enviar
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2.5 rounded-full bg-[#100d0c] px-5 py-3.5 text-sm font-black text-white shadow-xl ring-2 ring-[#c8101a] transition-transform hover:scale-105"
        aria-label="Abrir chat asesor de TuLupa.top"
      >
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#c8101a]" />
        <span>{open ? "Cerrar asesor" : "Asesor Óptico IA"}</span>
      </button>
    </div>
  );
}
