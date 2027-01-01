export type LaunchScope = "guide" | "full";

// 'guide' opens the area guide without listings or forms. Unset means 'full', the strictest checks.
export function launchScope(env: Record<string, string | undefined>): LaunchScope {
  const value = env.NEXT_PUBLIC_LAUNCH_SCOPE || "full";
  if (value !== "guide" && value !== "full") throw new Error("invalid_launch_scope");
  return value;
}
