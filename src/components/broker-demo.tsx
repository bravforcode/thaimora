"use client";
import { demoProperties } from "@/lib/demo";
import {
  priceLabel,
  type PublicProperty,
} from "@/lib/property";
import { LocaleLink, useSettings } from "./context";

const sampleListings = demoProperties.slice(0, 6);
export function BrokerDemoDesk() {
  const { tr } = useSettings();
  return (
    <>
      <section
        className="broker-stats"
        aria-label={tr("Sample listing statistics", "สถิติประกาศตัวอย่าง")}
      >
        {[
          [tr("Sample listings", "ประกาศตัวอย่าง"), sampleListings.length],
        ].map(([label, count]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{count}</strong>
          </div>
        ))}
      </section>
      <section className="broker-desk">
        <h2>{tr("Sample properties", "ทรัพย์ตัวอย่าง")}</h2>
        <p>
          {tr(
            "Synthetic listings from the preview data set. Editing, publication review and exact coordinates open after broker accounts are connected.",
            "ประกาศจำลองจากชุดข้อมูลตัวอย่าง การแก้ไข การตรวจสอบก่อนเผยแพร่ และพิกัดจริงจะเปิดหลังเชื่อมบัญชีนายหน้า",
          )}
        </p>
        <div className="broker-listings">
          {sampleListings.map((p) => (
            <DemoListing key={p.id} p={p} />
          ))}
        </div>
      </section>

    </>
  );
}

function DemoListing({ p }: { p: PublicProperty }) {
  const { tr, locale } = useSettings();
  return (
    <article>
      <strong>{tr("Sample listing", "ประกาศตัวอย่าง")}</strong>
      <h3>{p.title[locale]}</h3>
      <p>
        {p.zone} · {priceLabel(p, locale)}
        {p.transaction === "rent" && tr(" / month", " / เดือน")}
      </p>

      <LocaleLink href={`/property/${p.slug}/`}>
        {tr("Open public page", "เปิดหน้าทรัพย์สาธารณะ")}
      </LocaleLink>
    </article>
  );
}
