import { ContentPage } from "@/components/content-page";
import { approvedLegal } from "@/lib/legal";
export const metadata = {
  title: "ความเป็นส่วนตัว",
  alternates: process.env.NEXT_PUBLIC_DATA_MODE !== "live" ? undefined : {
    canonical: "/th/privacy/",
    languages: { en: "/privacy/", th: "/th/privacy/" },
  },
};
export default function Page() {
  return <ContentPage kind="privacy" approvedCopy={approvedLegal("privacy")} />;
}
