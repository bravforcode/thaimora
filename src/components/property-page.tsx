"use client";
import { LocaleLink as Link } from "./context";
import { useEffect, useState } from "react";
import { ArrowLeft } from "@phosphor-icons/react";
import { PropertyDetail } from "./property-detail";
import { useSettings } from "./context";
import { type PublicProperty } from "@/lib/property";
import { getProperty, api, liveMode } from "@/lib/api";
import { previewFX } from "@/lib/preview";
export function PropertyPage({ id, slug, snapshot }: { id: string; slug: string; snapshot?: PublicProperty }) {
  const { tr } = useSettings();
  const [p, setP] = useState<PublicProperty | null>(liveMode ? null : snapshot ?? null),
    [error, setError] = useState(""),
    [fx, setFx] = useState<{ date: string; rates: Record<string, number> }>(
      liveMode ? { date: "unavailable", rates: { THB: 1 } } : previewFX,
    );
  useEffect(() => {
    if (liveMode) {
      let current = true;
      setError("");
      getProperty(id)
        .then(row => { if (current && row.id === id && row.slug === slug) setP(row); else if (current) setError("unavailable"); })
        .catch(() => { if (current) setError("unavailable"); });
      api<{ date: string; rates: Record<string, number> }>(
        "/v1/fx?base=THB&quotes=USD,EUR,GBP,AUD,CNY,JPY",
      )
        .then(setFx)
        .catch(() => setFx({ date: "unavailable", rates: { THB: 1 } }));
      return () => { current = false; };
    }
  }, [id, slug]);
  return (
    <main className="property-page" id="main">
      <Link href="/" className="back-link">
        <ArrowLeft size={18} />
        {tr("Back to the map", "กลับสู่แผนที่")}
      </Link>
      {!liveMode && (
        <p className="notice">
          {tr(
            "Synthetic preview listing. Images are illustrative; no real property is offered.",
            "รายการจำลอง ภาพประกอบเท่านั้น ไม่มีการเสนออสังหาริมทรัพย์จริง",
          )}
        </p>
      )}
      {error && (
        <p className="notice error" role="alert">
          {tr("Listing unavailable. Return to the map to browse other listings.", "ประกาศนี้ไม่พร้อมแสดง กลับไปเลือกประกาศอื่นบนแผนที่")}
        </p>
      )}
      {!error && p?.id === id && p.slug === slug && <PropertyDetail property={p} rates={fx.rates} fxDate={fx.date} />}
    </main>
  );
}
