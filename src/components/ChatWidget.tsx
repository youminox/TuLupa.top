"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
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
          rel={isAmazon ? "nofollow sponsored" : "noopener noreferrer"}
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
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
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
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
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
          className="mb-3 flex h-[500px] w-[min(390px,calc(100vw-24px))] flex-col overflow-hidden rounded-3xl border border-[#100d0c]/20 bg-[#ece0d8] shadow-2xl"
        >
          <div className="flex items-center justify-between bg-[#100d0c] px-5 py-4 text-white">
            <div>
              <p className="text-sm font-black tracking-tight">Asesor Óptico · TuLupa.top</p>
              <p className="text-[11px] text-[#ece0d8]/75">
                Lupas, dioptrías y microscopios · Español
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
              <div
                key={idx}
                className={`max-w-[88%] rounded-2xl px-4 py-3 leading-relaxed ${
                  m.role === "user"
                    ? "ml-auto bg-[#c8101a] text-white"
                    : "border border-[#100d0c]/12 bg-white text-[#100d0c]"
                }`}
              >
                {m.role === "assistant" ? renderMessageWithLinks(m.content) : m.content}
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
