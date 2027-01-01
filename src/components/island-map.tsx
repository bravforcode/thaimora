"use client";

import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { places as guide } from "@/lib/phuket-guide";

// Public OSM tiles are for light preview use only. The launch gate requires this style for the live site.
const liveStyle = process.env.NEXT_PUBLIC_DATA_MODE === "live" ? process.env.NEXT_PUBLIC_MAP_STYLE_URL : undefined;

type Props = {
  places: typeof guide;
  active: string;
  locale: "en" | "th";
  onSelect: (id: string) => void;
};

export default function IslandMap({ places, active, locale, onSelect }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<maplibregl.Map>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!container.current) return;
    maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
    try {
      const instance = new maplibregl.Map({
        container: container.current,
        bounds: [[98.25, 7.75], [98.41, 8.06]],
        fitBoundsOptions: { padding: 36 },
        scrollZoom: false,
        style: liveStyle || {
          version: 8,
          sources: {
            osm: {
              type: "raster", tileSize: 256,
              tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
              attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
            },
          },
          layers: [{ id: "base", type: "raster", source: "osm" }],
        },
      });
      instance.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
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
    const pins = places.map(p => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pin";
      button.setAttribute("aria-label", p.name[locale]);
      button.setAttribute("aria-pressed", String(p.id === active));
      button.title = p.name[locale];
      button.onclick = () => onSelect(p.id);
      return new maplibregl.Marker({ element: button }).setLngLat(p.point).addTo(map);
    });
    const point = places.find(p => p.id === active)?.point;
    if (point && !map.getBounds().contains(point)) map.jumpTo({ center: point });
    return () => { pins.forEach(pin => pin.remove()); };
  }, [active, failed, locale, map, onSelect, places]);

  return <>
    <div className="map" ref={container}/>
    {failed && <div role="alert" className="map-error">{locale === "en" ? "Map unavailable. Use the place list or open Google Maps below." : "โหลดแผนที่ไม่ได้ เลือกสถานที่จากรายการหรือเปิด Google Maps ด้านล่าง"}</div>}
  </>;
}
