import { AreaGuide } from "@/components/area-guide";
import { guideAddress } from "@/lib/guide-metadata";

export const metadata = guideAddress("en");

export default function Page() {
  return <AreaGuide locale="en" />;
}
