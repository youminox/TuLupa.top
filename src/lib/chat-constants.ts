export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/tulupa-chat";

export const OPEN_CHAT_EVENT = "tulupa-open-chat";
export const SELECTOR_PRESET_EVENT = "tulupa-selector-preset";

export function openChatWithPrompt(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
}

export function scrollToSelector(preset?: { taskId?: string }) {
  if (typeof window === "undefined") return;
  if (preset) {
    window.dispatchEvent(new CustomEvent(SELECTOR_PRESET_EVENT, { detail: preset }));
  }
  const el = document.getElementById("selector");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = "/selector-de-aumentos/";
  }
}
