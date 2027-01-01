export function recipient(kind: string, th: boolean) {
  if (kind === "owner") return th ? "เจ้าของทรัพย์" : "owner";
  if (kind === "agent" || kind === "broker") return th ? "ตัวแทน" : "agent";
  return null;
}
