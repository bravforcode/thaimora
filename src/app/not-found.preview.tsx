import Link from "next/link";

export default function NotFound() {
  return <main className="missing"><h1>Page not found · ไม่พบหน้านี้</h1>
    <Link href="/">Explore Phuket</Link> · <Link href="/th/">สำรวจภูเก็ต</Link>
  </main>;
}
