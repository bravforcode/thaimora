"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, BookmarkSimple, CaretRight, Compass, MagnifyingGlass, MapPin, MapTrifold, Camera, X } from "@phosphor-icons/react";
import { kinds, places } from "@/lib/phuket-guide";
import { placePhotos } from "@/lib/place-photos";
import { legalTitles } from "@/lib/legal-titles";

const IslandMap = dynamic(() => import("./island-map"), { ssr: false });
const key = "phuketlens-saved-areas";
const live = process.env.NEXT_PUBLIC_DATA_MODE === "live";

export function AreaGuide({ locale }: { locale: "en" | "th" }) {
  const tr = (en: string, th: string) => locale === "en" ? en : th;
  const [filter, setFilter] = useState("");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [onlySaved, setOnlySaved] = useState(false);
  const [selected, setSelected] = useState("");
  const [map, setMap] = useState(true);
  const [card, setCard] = useState<"" | "open" | "focus">("open");
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    const url = new URL(location.href);
    setSelected(url.searchParams.get("place") || "");
    setQuery(url.searchParams.get("q") || "");
    setFilter(Object.keys(kinds).find(k => k === url.searchParams.get("kind")) || "");
    setOnlySaved(url.searchParams.has("saved"));
    setMap(!url.searchParams.has("photos"));
    try {
      const ids = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(ids)) setSaved(places.map(p => p.id).filter(id => ids.includes(id)));
      if (url.pathname === "/" && localStorage.getItem("thaimora-language") === "th") {
        location.replace("/th/" + url.search);
      }
    } catch {
      setStorageError(true);
    }
  }, []);

  // A stable list keeps the map's pins, and the keyboard focus on them, between renders.
  const results = useMemo(() => places.filter(p => {
    const words = query.trim().toLowerCase().split(/\s+/);
    const terms = [...Object.values(p.name), ...Object.values(p.area), p.rentals.en, p.rentals.th, ...Object.values(kinds[p.kind])].join(" ").toLowerCase();
    return (!onlySaved || saved.includes(p.id)) && (!filter || p.kind === filter) && words.every(word => terms.includes(word));
  }), [filter, onlySaved, query, saved]);
  const current = results.find(p => p.id === selected) || results[0];
  const params = new URLSearchParams();
  if (current) params.set("place", current.id);
  if (filter) params.set("kind", filter);
  if (query) params.set("q", query);
  if (onlySaved) params.set("saved", "1");
  if (!map) params.set("photos", "1");
  const search = params.toString();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (ready) history.replaceState(history.state, "", location.pathname + (search ? "?" + search : ""));
  }, [ready, search]);

  function reset() {
    setQuery("");
    setFilter("");
    setOnlySaved(false);
  }
  function save(id: string) {
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id];
    setSaved(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setStorageError(true);
    }
  }
  function select(id: string) {
    setSelected(id);
    setCard("open");
    if (matchMedia("(max-width: 800px)").matches) {
      document.getElementById("detail")?.focus();
    } else {
      // The list is longer than the map, so bring the map back when a lower row is chosen.
      document.querySelector(".media")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }
  return <>
    <header><div className="bar">
      <Link className="logo" href={tr("/", "/th/")} onClick={reset}>
        <MapPin size={30} weight="fill" />PhuketLens<span>.</span>
      </Link>
      <button className="saved" aria-pressed={onlySaved} onClick={() => { reset(); setOnlySaved(!onlySaved); }}>
        <BookmarkSimple size={21} weight={onlySaved ? "fill" : "regular"} />
        {tr("Saved", "ที่บันทึก")} ({saved.length})
      </button>
      <a className="lang" href={tr("/th/", "/") + "?" + params}
        onClick={() => { try { localStorage.setItem("thaimora-language", tr("th","en")); } catch { setStorageError(true); } }}
        hrefLang={tr("th", "en")} lang={tr("th", "en")}>{tr("ไทย", "EN")}</a>
    </div></header>
    <main>
      <section className="browse" id="places">
        <h1>{onlySaved ? tr("Saved places", "ที่ที่บันทึกไว้") : tr("Where to live in Phuket", "เลือกย่านอยู่ในภูเก็ต")}</h1>
        <p>{tr("Explore local landmarks and compare rentals by neighbourhood on FazWaz.", "ดูสถานที่เด่นในแต่ละย่าน แล้วเปรียบเทียบบ้านเช่าบน FazWaz")}</p>
        <label className="search"><MagnifyingGlass size={22}/>
          <input type="search" aria-label={tr("Search places", "ค้นหาสถานที่")} placeholder={tr("Search by place or area", "ค้นหาชื่อสถานที่หรือย่าน")}
            value={query} onChange={e => setQuery(e.target.value)} />
          {query && <button onClick={() => setQuery("")} aria-label={tr("Clear search", "ล้างคำค้น")}><X size={18}/></button>}
        </label>
        <div className="filters">
          <button aria-pressed={!filter} onClick={() => setFilter("")}>{tr("All", "ทั้งหมด")}</button>
          {Object.entries(kinds).map(([id, label]) =>
            <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label[locale]}</button>)}
        </div>
        <div className="summary">
          <span role="status">{results.length} {tr(results.length === 1 ? "place" : "places", "แห่ง")}</span>
          {current && <button onClick={() => { setMap(!map); select(current.id); }} aria-pressed={map}>
            {map ? <Camera size={19}/> : <MapTrifold size={19}/>}
            {map ? tr("Show photos", "ดูรูปภาพ") : tr("Island map", "แผนที่เกาะ")}
          </button>}
        </div>
        {storageError && <p role="alert">{tr("Browser storage unavailable. Saves last until you leave.", "เบราว์เซอร์ปิดพื้นที่จัดเก็บ บันทึกได้จนกว่าจะออกจากหน้านี้")}</p>}
        <div className="results">
          {results.map((p, i) => <button key={p.id} style={{ "--i": i } as React.CSSProperties} onClick={() => select(p.id)} aria-pressed={current.id === p.id}>
            <i><Image src={"/images/" + p.id + ".webp"} alt="" width={104} height={74} /></i>
            <span><strong>{p.name[locale]}</strong>{p.area[locale]}</span>
            {saved.includes(p.id) ? <BookmarkSimple weight="fill" size={19}/> : <CaretRight size={17}/>}
          </button>)}
        </div>
      </section>
      {current ? <article id="detail" tabIndex={-1}>
        <div className="media">
          {map ? <IslandMap places={results} active={current.id} locale={locale} card={card}
            onSelect={id => { setSelected(id); setCard("focus"); }} onClose={() => setCard("")} onFocused={() => setCard("open")}>
            <button type="button" onClick={() => document.getElementById("about")?.focus()}>{tr("Details", "รายละเอียด")}</button>
            <button type="button" aria-pressed={saved.includes(current.id)} aria-label={saved.includes(current.id) ? tr("Saved", "บันทึกแล้ว") : tr("Save", "บันทึก")} onClick={() => save(current.id)}>
              <BookmarkSimple size={20} weight={saved.includes(current.id) ? "fill" : "regular"}/>
            </button>
          </IslandMap> :
            <Image key={current.id} priority fill sizes="(max-width:800px) 100vw, 60vw" src={"/images/" + current.id + ".webp"} alt={current.name[locale]}/>}
        </div>
        <div className="copy" id="about" tabIndex={-1}>
          <div className="location"><MapPin weight="fill" size={18}/>{current.area[locale]}</div>
          <h2>{current.name[locale]}</h2>
          <div className="actions">
            <a className="primary" href={"https://www.fazwaz.com/property-for-rent/thailand/phuket/" + current.rentals.path} target="_blank" rel="noreferrer"
              aria-describedby={live ? "rental-note" : undefined}>
              {tr("Rentals in ", "บ้านเช่าใน")}{current.rentals[locale]} · FazWaz<ArrowUpRight size={18}/>
            </a>
            <a href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(current.name.en + ", Phuket, Thailand" + (current.id === "banana" ? " Nai Thon" : ""))} target="_blank" rel="noreferrer">
              Google Maps<ArrowUpRight size={18}/>
            </a>
            <button aria-pressed={saved.includes(current.id)} onClick={() => save(current.id)}>
              <BookmarkSimple size={20} weight={saved.includes(current.id) ? "fill" : "regular"}/>
              {saved.includes(current.id) ? tr("Saved", "บันทึกแล้ว") : tr("Save", "บันทึก")}
            </button>
          </div>
          {live && <p id="rental-note">{tr("Opens FazWaz, a separate website. PhuketLens does not check or verify the listings there.", "ลิงก์นี้เปิดเว็บไซต์ FazWaz ซึ่งเป็นเว็บอื่น PhuketLens ไม่ได้ตรวจสอบหรือรับรองประกาศในเว็บนั้น")}</p>}
          <p>{current.introduction[locale]}</p>
          <aside><Compass size={24}/><div><strong>{tr("Plan your visit", "ก่อนไป")}</strong><p>{current.tip[locale]}</p></div></aside>
          <div className="credits">
            <a href={current.source} target="_blank" rel="noreferrer">{tr("Guide source", "แหล่งข้อมูล")} <ArrowUpRight/></a>
            <a href={"https://commons.wikimedia.org/wiki/File:" + current.photo.file} target="_blank" rel="noreferrer">{tr("Photo", "ภาพถ่าย")} · {current.photo.author}</a>
            <a href={"https://creativecommons.org/licenses/by-sa/" + current.photo.version + "/"} target="_blank" rel="noreferrer">CC BY-SA {current.photo.version} ({tr("resized, WebP", "ปรับขนาดเป็น WebP")})</a>
          </div>
          <a className="back" href="#places">{tr("Back to places", "กลับไปเลือกรายการ")}</a>
        </div>
      </article> : <section className="empty">
        <Compass size={44}/>
        <h2>{onlySaved && !saved.length ? tr("No places saved yet", "ยังไม่ได้บันทึกสถานที่") : tr("No matching places", "ไม่พบสถานที่ที่ตรงกัน")}</h2>
        <p>{onlySaved && !saved.length ? tr("Select a place and press Save to keep it in this browser.", "เลือกสถานที่แล้วกดบันทึกเพื่อเก็บไว้ในเบราว์เซอร์นี้") : tr("Try a different name or clear the filters.", "ลองค้นด้วยชื่ออื่นหรือล้างตัวกรอง")}</p>
        <button className="primary" onClick={reset}>{tr("Show all places", "ดูสถานที่ทั้งหมด")}</button>
      </section>}
    </main>
    <details className="photo-credits">
      <summary>{tr("Map photo credits", "เครดิตภาพบนแผนที่")}</summary>
      <p>{tr("Map photos were cropped to 640 × 420 and converted to WebP.", "ภาพบนแผนที่ครอปเป็นขนาด 640 × 420 และแปลงเป็น WebP")}</p>
      <ul>{placePhotos.map(p => <li key={p.file}>
        <a href={p.page} target="_blank" rel="noreferrer">{p[locale]}</a> · {p.artist} · <a href={p.licenseUrl || p.page} target="_blank" rel="noreferrer">{p.license}</a>
      </li>)}</ul>
    </details>
    <footer style={live ? { columnGap: 18 } : undefined}>© PhuketLens · {tr("Area guide", "คู่มือภูเก็ต")} {live && <>
      <Link href={tr("/privacy/", "/th/privacy/")}>{legalTitles.privacy[locale]}</Link>{" "}
      <Link href={tr("/terms/", "/th/terms/")}>{legalTitles.terms[locale]}</Link>{" "}
    </>}<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a></footer>
  </>;
}
