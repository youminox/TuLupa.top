"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { CHAT_ENDPOINT } from "@/lib/chat-constants";

const AMAZON_HOST_RE = /(^|\.)(amazon\.es|amazon\.com|amzn\.to)$/i;

function extractArticleSlug(pathname: string): string {
  const articleEl = document.querySelector<HTMLElement>("[data-article-slug]");
  const attrSlug = articleEl?.getAttribute("data-article-slug");
  if (attrSlug) return attrSlug;
  const clean = pathname.replace(/^\/+|\/+$/g, "");
  if (!clean) return "home";
  const segs = clean.split("/");
  return segs[segs.length - 1] || "home";
}

function sendAmazonClickBeacon(payload: Record<string, string>) {
  const serialized = JSON.stringify(payload);
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([serialized], { type: "text/plain;charset=UTF-8" });
      if (navigator.sendBeacon(CHAT_ENDPOINT, blob)) {
        return;
      }
    }
  } catch {
    // fallback to keepalive fetch
  }

  try {
    void fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: serialized,
      keepalive: true,
    });
  } catch {
    // never block navigation
  }
}

export default function ClientEffects() {
  const pathname = usePathname();

  // 1. Scroll Reveal Animations (GPU accelerated)
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (els.length === 0) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  // 2. Global 0ms Non-Blocking Amazon Affiliate Click Tracker (never alters href or blocks tab)
  useEffect(() => {
    const onCaptureClick = (ev: MouseEvent) => {
      const target = ev.target as HTMLElement | null;
      if (!target || typeof target.closest !== "function") return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || !anchor.href) return;
      if (anchor.dataset.chatTracked === "1") return;

      let parsed: URL;
      try {
        parsed = new URL(anchor.href);
      } catch {
        return;
      }

      if (!AMAZON_HOST_RE.test(parsed.hostname)) return;

      sendAmazonClickBeacon({
        action: "track_click",
        category: "amazon",
        target_url: anchor.href,
        page_url: window.location.href,
        article_slug: extractArticleSlug(window.location.pathname),
        article_title: document.title || "TuLupa.top",
        label: (anchor.textContent || "").trim().slice(0, 120),
      });
    };

    document.addEventListener("click", onCaptureClick, true);
    return () => document.removeEventListener("click", onCaptureClick, true);
  }, []);

  return null;
}
