"use client";

// The guide home sends a visitor to the language stored here.
export function LanguageLink({ href, to }: { href: string; to: "en" | "th" }) {
  return <a className="lang" href={href} hrefLang={to} lang={to}
    onClick={() => { try { localStorage.setItem("thaimora-language", to); } catch { /* Storage is off, so nothing is remembered. */ } }}>{to === "th" ? "ไทย" : "EN"}</a>;
}
