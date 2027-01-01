import { snapshots } from "@/lib/snapshot";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PropertyPage } from "@/components/property-page";
export function generateStaticParams() {
  return snapshots().map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = snapshots().find((p) => p.slug === slug);
  if (!p) return {};
  if (process.env.NEXT_PUBLIC_DATA_MODE !== "live")
    return { title: p.title.en, description: p.description.en };
  return {
    title: "Property details",
    alternates: {
      canonical: `/property/${slug}/`,
      languages: { en: `/property/${slug}/`, th: `/th/property/${slug}/` },
    },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = snapshots().find((p) => p.slug === slug);
  if (!p) notFound();
  return <PropertyPage id={p.id} slug={slug} snapshot={process.env.NEXT_PUBLIC_DATA_MODE === "live" ? undefined : p} />;
}
