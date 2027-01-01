import { ContentPage } from "@/components/content-page";
import { approvedLegal } from "@/lib/legal";
export const metadata = {
  title: "ข้อกำหนดและข้อจำกัด",
  alternates: process.env.NEXT_PUBLIC_DATA_MODE !== "live" ? undefined : {
    canonical: "/th/terms/",
    languages: { en: "/terms/", th: "/th/terms/" },
  },
};
export default function Page() {
  return <ContentPage kind="terms" approvedCopy={approvedLegal("terms")} />;
}
