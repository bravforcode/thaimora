import { GuideLegal } from "@/components/guide-legal";
import { guideAddress } from "@/lib/guide-metadata";
import { legalTitles } from "@/lib/legal-titles";

export const metadata = { title: legalTitles.privacy.th + " · PhuketLens", ...guideAddress("th", "privacy/") };
export default function Page() {
  return <GuideLegal kind="privacy" locale="th" />;
}
