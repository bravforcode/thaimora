import type { Metadata } from "next";

// Preview pages stay without canonical addresses; only the live guide is indexed.
export function guideAddress(locale: "en" | "th", path = ""): Metadata {
  if (process.env.NEXT_PUBLIC_DATA_MODE !== "live") return {};
  const en = "/" + path, th = "/th/" + path;
  return { alternates: { canonical: locale === "en" ? en : th, languages: { en, th } } };
}
