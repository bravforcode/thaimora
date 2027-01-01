import { test, expect } from "vitest";
import { recipient } from "@/lib/recipient";

test("a broker never defaults to owner and unknown recipients remain unverified", () => {
  expect(recipient("broker", false)).toBe("agent");
  expect(recipient("agent", true)).toBe("ตัวแทน");
  expect(recipient("owner", false)).toBe("owner");
  expect(recipient("", true)).toBeNull();
});
