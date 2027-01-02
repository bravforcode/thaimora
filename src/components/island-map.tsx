"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { kinds, places as guide } from "@/lib/phuket-guide";
import { kmBetween, placePhotos } from "@/lib/place-photos";
import { MapCard } from "./map-card";

// Public OSM tiles are for light preview use only. The launch gate requires this style for the live site.
const liveStyle = process.env.NEXT_PUBLIC_DATA_MODE === "live" ? process.env.NEXT_PUBLIC_MAP_STYLE_URL : undefined;
const PIN = 56;
// Photographed beaches the guide has no entry for. They get a small pin and a card, not a listing.
const spots = ["nai-yang-beach", "bang-tao-beach", "nai-harn-beach"].flatMap(name =>
  placePhotos.filter(photo => photo.file.endsWith("/" + name + ".webp")));
const CAMERA = '<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M208 56h-27.7l-13.7-20.4A8 8 0 0 0 160 32H96a8 8 0 0 0-6.7 3.6L75.7 56H48a24 24 0 0 0-24 24v112a24 24 0 0 0 24 24h160a24 24 0 0 0 24-24V80a24 24 0 0 0-24-24Zm-80 120a44 44 0 1 1 44-44 44 44 0 0 1-44 44Z"/></svg>';

type Props = {
  places: typeof guide;
  active: string;
  locale: "en" | "th";
  /** Whether the chosen place shows its card, and whether the pin itself opened it. */
  card: "" | "open" | "focus";
  onSelect: (id: string) => void;
  onClose: () => void;
  onFocused: () => void;
  /** Actions inside the card of the chosen place. */
  children: ReactNode;
};

export default function IslandMap({ places, active, locale, card, onSelect, onClose, onFocused, children }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const pins = useRef(new Map<string, HTMLButtonElement>());
  const select = useRef(onSelect), close = useRef(onClose);
  const returning = useRef(false);
  const spotPins = useRef(new Map<string, HTMLButtonElement>());
  const [map, setMap] = useState<maplibregl.Map>();
  const [failed, setFailed] = useState(false);
  const [peek, setPeek] = useState("");
  const [spot, setSpot] = useState("");
  useEffect(() => { select.current = onSelect; close.current = onClose; });
  useEffect(() => {
    if (!container.current) return;
    maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
    const thai = document.documentElement.lang === "th";
    try {
      const instance = new maplibregl.Map({
        container: container.current,
        bounds: [[98.25, 7.75], [98.41, 8.06]],
        // The foot is deeper, so that the map credit does not cover the southern pins.
        fitBoundsOptions: { padding: { top: 36, right: 36, bottom: 64, left: 36 } },
        // The map is tall, so one finger and the wheel keep scrolling the page.
        cooperativeGestures: true,
        ...(thai ? { locale: {
          "CooperativeGesturesHandler.WindowsHelpText": "กด Ctrl ค้างแล้วเลื่อนเพื่อซูมแผนที่",
          "CooperativeGesturesHandler.MacHelpText": "กด ⌘ ค้างแล้วเลื่อนเพื่อซูมแผนที่",
          "CooperativeGesturesHandler.MobileHelpText": "ใช้สองนิ้วเลื่อนแผนที่",
        } } : {}),
        style: liveStyle || {
          version: 8,
          sources: {
            osm: {
              type: "raster", tileSize: 256,
              tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
              attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
            },
          },
          layers: [{ id: "base", type: "raster", source: "osm", paint: { "raster-saturation": -0.55, "raster-contrast": -0.08 } }],
        },
      });
      instance.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-left");
      let loaded = false;
      instance.once("style.load", () => { loaded = true; setFailed(false); setMap(instance); });
      // Errors with a sourceId are single tiles. The map still works without them, but "load" never fires.
      instance.on("error", event => { if (!loaded && !("sourceId" in event)) setFailed(true); });
      const timer = setTimeout(() => { if (!loaded) setFailed(true); }, 12000);
      return () => { clearTimeout(timer); instance.remove(); };
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    if (!map || failed) return;
    const made = pins.current;
    let timer = 0;
    const show = (id: string, wait: number) => { clearTimeout(timer); timer = window.setTimeout(() => setPeek(id), wait); };
    const hide = () => { clearTimeout(timer); setPeek(""); };
    const markers = places.map(p => {
      const button = document.createElement("button"), photo = document.createElement("img"), label = document.createElement("span");
      button.type = "button";
      button.className = "pin" + (p.point[0] < 98.31 ? " to-sea" : "");
      button.setAttribute("aria-label", p.name[locale]);
      photo.src = "/images/" + p.id + ".webp";
      photo.alt = "";
      label.textContent = p.name[locale];
      button.append(photo, label);
      button.onclick = () => { hide(); setSpot(""); select.current(p.id); };
      button.onpointerenter = event => { if (event.pointerType === "mouse") show(p.id, 180); };
      button.onpointerleave = hide;
      button.onfocus = () => { if (!returning.current && button.matches(":focus-visible")) show(p.id, 180); };
      button.onblur = hide;
      made.set(p.id, button);
      return new maplibregl.Marker({ element: button, anchor: "bottom" }).setLngLat(p.point).addTo(map);
    });
    return () => { hide(); markers.forEach(marker => marker.remove()); made.clear(); };
  }, [failed, locale, map, places]);

  const whole = places.length === guide.length;
  useEffect(() => {
    if (!map || failed || !whole) return;
    const made = spotPins.current;
    const markers = spots.map(s => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "spot";
      button.setAttribute("aria-label", s[locale]);
      button.title = s[locale];
      button.innerHTML = CAMERA;
      button.onclick = () => { setSpot(s.file); close.current(); };
      made.set(s.file, button);
      return new maplibregl.Marker({ element: button }).setLngLat([s.lng, s.lat]).addTo(map);
    });
    return () => { markers.forEach(marker => marker.remove()); made.clear(); setSpot(""); };
  }, [failed, locale, map, whole]);
  useEffect(() => {
    spotPins.current.forEach((button, file) => button.setAttribute("aria-pressed", String(file === spot)));
  }, [failed, locale, map, spot, whole]);
  // Choosing a place, from the list or the map, replaces the card of a photo spot.
  useEffect(() => { if (card) setSpot(""); }, [active, card]);

  useEffect(() => {
    pins.current.forEach((button, id) => button.setAttribute("aria-pressed", String(id === active)));
    const point = places.find(p => p.id === active)?.point;
    if (map && point && !card && !spot && !map.getBounds().contains(point)) map.jumpTo({ center: point });
  }, [active, card, failed, locale, map, places, spot]);

  // The card hands the focus back to its pin. That must not open the hover card of the same pin.
  const giveBack = (pin?: HTMLElement) => {
    returning.current = true;
    pin?.focus({ preventScroll: true });
    returning.current = false;
  };
  const shown = spots.find(s => s.file === spot);
  const near = shown && guide.reduce((best, p) =>
    kmBetween(p.point, [shown.lng, shown.lat]) < kmBetween(best.point, [shown.lng, shown.lat]) ? p : best);
  const away = shown && near ? Math.max(1, Math.round(kmBetween(near.point, [shown.lng, shown.lat]))) : 0;
  const current = card && !shown ? places.find(p => p.id === active) : undefined;
  const hovered = peek && !(current && peek === active) ? places.find(p => p.id === peek) : undefined;
  const common = (p: (typeof places)[number]) => ({
    map: map!, point: p.point, lift: PIN, locale, name: p.name[locale],
    facts: <>{kinds[p.kind][locale]} · {p.area[locale].split(" · ")[0]}</>,
    photo: {
      file: "/images/" + p.id + ".webp", artist: p.photo.author, license: "CC BY-SA " + p.photo.version,
      licenseUrl: "https://creativecommons.org/licenses/by-sa/" + p.photo.version + "/",
      page: "https://commons.wikimedia.org/wiki/File:" + p.photo.file,
    },
  });

  return <>
    <div className="map" ref={container}/>
    {map && !failed && current && <MapCard key={current.id} {...common(current)} focus={card === "focus"} onFocused={onFocused}
      onClose={hadFocus => { if (hadFocus) giveBack(pins.current.get(current.id)); onClose(); }}>{children}</MapCard>}
    {map && !failed && shown && near && <MapCard key={shown.file} map={map} point={[shown.lng, shown.lat]} lift={17} locale={locale} name={shown[locale]} photo={shown} focus
      facts={locale === "en" ? `About ${away} km from ${near.name.en} in a straight line` : `ห่างจาก${near.name.th}ราว ${away} กม. ในแนวตรง`}
      onClose={hadFocus => { if (hadFocus) giveBack(spotPins.current.get(shown.file)); setSpot(""); }}>
      <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shown.en + ", Phuket, Thailand")}`} target="_blank" rel="noreferrer">Google Maps</a>
    </MapCard>}
    {map && !failed && hovered && <MapCard key={"peek-" + hovered.id} {...common(hovered)} peek onClose={() => setPeek("")}/>}
    {failed && <div role="alert" className="map-error">{locale === "en" ? "Map unavailable. Use the place list or open Google Maps below." : "โหลดแผนที่ไม่ได้ เลือกสถานที่จากรายการหรือเปิด Google Maps ด้านล่าง"}</div>}
  </>;
}
