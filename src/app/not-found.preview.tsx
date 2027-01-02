import Link from "next/link";

export default function NotFound() {
  return <main className="missing"><h1>Page not found<br /><span lang="th">ไม่พบหน้านี้</span></h1>
    <div><Link href="/">Explore Phuket</Link> <Link href="/th/" lang="th">สำรวจภูเก็ต</Link></div>
  </main>;
}
