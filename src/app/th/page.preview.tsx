import { AreaGuide } from "@/components/area-guide";
import { guideAddress } from "@/lib/guide-metadata";

export const metadata = {
  ...guideAddress("th"),
  title: "คู่มือสำรวจภูเก็ต · PhuketLens",
  description: "ค้นหาชายหาด ย่านเมืองเก่า และจุดชมวิวในภูเก็ต พร้อมแผนที่และภาพถ่ายจริง",
};
export default function Page() {
  return <AreaGuide locale="th" />;
}
