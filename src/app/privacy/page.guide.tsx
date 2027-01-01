import { GuideLegal } from "@/components/guide-legal";
import { guideAddress } from "@/lib/guide-metadata";
import { legalTitles } from "@/lib/legal-titles";

export const metadata = { title: legalTitles.privacy.en + " · PhuketLens", ...guideAddress("en", "privacy/") };
export default function Page() {
  return <GuideLegal kind="privacy" locale="en" />;
}
