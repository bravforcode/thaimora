import Link from "next/link";
import { MapPin } from "@phosphor-icons/react/dist/ssr";
import { approvedLegal } from "@/lib/legal";
import { legalTitles } from "@/lib/legal-titles";
import { LanguageLink } from "./language-link";

export function GuideLegal({ kind, locale }: { kind: "privacy" | "terms"; locale: "en" | "th" }) {
  const copy = approvedLegal(kind);
  if (!copy) throw new Error("Live guide requires approved legal copy: " + kind);
  const home = locale === "en" ? "/" : "/th/";
  const next = kind === "privacy" ? "terms" : "privacy";
  const other = locale === "en" ? "th" : "en";
  return <>
    <header><div className="bar">
      <Link className="logo" href={home}><MapPin size={30} weight="fill" />PhuketLens<span>.</span></Link>
      <LanguageLink href={(locale === "en" ? "/th/" : "/") + kind + "/"} to={other} />
    </div></header>
    <main lang={locale} style={{ display: "block", maxWidth: 760 }}>
      <h1>{legalTitles[kind][locale]}</h1>
      <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{copy[locale]}</p>
    </main>
    <footer style={{ columnGap: 18 }}>© PhuketLens <Link href={home + next + "/"}>{legalTitles[next][locale]}</Link> <Link href={home}>{locale === "en" ? "Back to the area guide" : "กลับไปหน้าคู่มือภูเก็ต"}</Link></footer>
  </>;
}
