import { GuideLegal } from "@/components/guide-legal";
import { guideAddress } from "@/lib/guide-metadata";
import { legalTitles } from "@/lib/legal-titles";

export const metadata = { title: legalTitles.terms.en + " · PhuketLens", ...guideAddress("en", "terms/") };
export default function Page() {
  return <GuideLegal kind="terms" locale="en" />;
}
