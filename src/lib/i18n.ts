import "server-only";
import { cookies } from "next/headers";

export type Lang = "es" | "en";

export async function getLang(): Promise<Lang> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("lang")?.value;
  return raw === "en" ? "en" : "es";
}
