"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import * as maplibregl from "maplibre-gl";
import { X } from "@phosphor-icons/react";
import { liveMode } from "@/lib/api";
import { nearestPhoto, type PlacePhoto } from "@/lib/place-photos";
import type { PublicProperty } from "@/lib/property";

type Shot = Pick<PlacePhoto, "file"> & Partial<Pick<PlacePhoto, "artist" | "license" | "licenseUrl" | "page">>;

/** A live listing shows its own first photo. Sample listings keep the photo of the area. */
export const listingPhoto = ({ images: [first] }: PublicProperty): Shot | undefined =>
  liveMode && first ? { file: first.url, artist: first.credit } : undefined;

type Props = {
  map: maplibregl.Map;
  /** The pin's longitude and latitude. */
  point: [number, number];
  /** Pixels from the point to the top of its pin. */
  lift: number;
  locale: "en" | "th";
  name: string;
  /** English name, to tell a photo of this place from a photo of a neighbour. */
  place?: string;
  /** Where to look for the nearest photo, when the pin is not the best spot. */
  around?: [number, number];
  /** A photo known to show this place. Without one, the nearest documented photo is used. */
  photo?: Shot;
  facts: ReactNode;
  /** Hover version: photo and name only, never moves the map. */
  peek?: boolean;
  /** Opened from the pin itself, so the keyboard continues inside the card. */
  focus?: boolean;
  /** Called once the card has taken the focus, so that a later card does not take it again. */
  onFocused?: () => void;
  /** Space at the top of the map that belongs to its own controls. */
  top?: number;
  onClose?: (hadFocus: boolean) => void;
  children?: ReactNode;
};

const GAP = 11; // room for the pointer between card and pin
const EDGE = 12;
const FOOT = 64; // keeps the pin clear of the map credit

/** Photo card that stands on a map pin. Every map in the app uses this one. */
export function MapCard({ map, point, lift, locale, name, place, around = point, photo, facts, peek = false, focus = false, onFocused, top: inset = EDGE, onClose, children }: Props) {
  const title = useId();
  const [host] = useState(() => {
    const node = document.createElement("div");
    node.className = "map-card-anchor" + (peek ? " is-peek" : "");
    if (peek) node.setAttribute("aria-hidden", "true");
    else {
      node.setAttribute("role", "dialog");
      node.setAttribute("aria-labelledby", title);
      node.tabIndex = -1;
      // The map must not zoom, move or choose an area from a press on the card. Closing empties the card
      // before the click would reach the map, so the map could not tell where that click came from.
      for (const type of ["click", "dblclick", "mousedown", "touchstart"]) node.addEventListener(type, event => event.stopPropagation(), { passive: true });
    }
    return node;
  });
  const close = useRef(onClose), focused = useRef(onFocused);
  useEffect(() => { close.current = onClose; focused.current = onFocused; });
  const [lng, lat] = point;

  useEffect(() => {
    const marker = new maplibregl.Marker({ element: host, anchor: "bottom", offset: [0, -lift - GAP] }).setLngLat([lng, lat]).addTo(map);
    // MapLibre names markers "Map marker"; the card is named by its own heading.
    host.removeAttribute("aria-label");
    const box = map.getContainer();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) close.current?.(host.contains(document.activeElement));
    };
    document.addEventListener("keydown", onKey);

    if (peek) {
      const at = map.project([lng, lat]), w = host.offsetWidth, h = host.offsetHeight;
      const left = Math.min(Math.max(at.x - w / 2, EDGE), Math.max(EDGE, box.clientWidth - EDGE - w));
      const shift = left - (at.x - w / 2), below = at.y - lift - GAP - h < EDGE;
      host.style.setProperty("--tip", -shift + "px");
      host.classList.toggle("is-below", below);
      marker.setOffset([shift, below ? h + GAP : -lift - GAP]);
      return () => { document.removeEventListener("keydown", onKey); marker.remove(); };
    }

    // Bring the whole card into view, after any flight the map is already on.
    const fit = () => {
      const at = map.project([lng, lat]), w = host.offsetWidth, h = host.offsetHeight;
      const top = at.y - lift - GAP - h, left = at.x - w / 2;
      const within = (value: number, low: number, high: number) => Math.min(Math.max(value, low), Math.max(low, high));
      const x = left - within(left, EDGE, box.clientWidth - EDGE - w);
      const y = top - within(top, inset, box.clientHeight - FOOT - lift - GAP - h);
      if (Math.abs(x) > 1 || Math.abs(y) > 1) map.panBy([x, y], { duration: 450 });
    };
    const frame = requestAnimationFrame(() => { if (map.isMoving()) map.once("moveend", fit); else fit(); });
    const onMap = (event: maplibregl.MapMouseEvent) => {
      if (!(event.originalEvent.target as Element).closest(".maplibregl-marker")) close.current?.(false);
    };
    map.on("click", onMap);
    map.on("resize", fit);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
      map.off("moveend", fit);
      map.off("click", onMap);
      map.off("resize", fit);
      marker.remove();
    };
  }, [host, inset, lat, lift, lng, map, peek]);

  useEffect(() => {
    if (!focus || peek) return;
    host.focus({ preventScroll: true });
    focused.current?.();
  }, [focus, host, peek]);

  const near = photo ? null : nearestPhoto(around, place);
  const shot = photo ?? near!.photo;
  const shows = near && !near.same ? near.photo[locale] : "";
  return createPortal(
    <div className="map-card" key={name}>
      <div className="map-card-photo">
        <img src={shot.file} alt={shows || name} width={260} height={150} />
        {!peek && onClose && <button type="button" className="map-card-close" aria-label={locale === "th" ? "ปิด" : "Close"}
          onClick={() => onClose(true)}><X size={18} /></button>}
      </div>
      <div className="map-card-body">
        <strong id={title}>{name}</strong>
        <p>{facts}</p>
        {!peek && children && <div className="map-card-actions">{children}</div>}
        {shows && <small>{locale === "th" ? "ภาพบริเวณใกล้เคียง: " : "Nearby: "}{shows}</small>}
        {!peek && shot.artist && <small>
          {shot.page ? <><a href={shot.page} target="_blank" rel="noreferrer">{locale === "th" ? "ภาพ: " : "Photo: "}{shot.artist}</a>{" · "}
            <a href={shot.licenseUrl || shot.page} target="_blank" rel="noreferrer">{shot.license}</a></> : shot.artist}
        </small>}
      </div>
    </div>, host);
}
