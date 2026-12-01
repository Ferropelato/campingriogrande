"use server";

import { cookies } from "next/headers";

export async function setLanguage(lang: string) {
  const cookieStore = await cookies();
  cookieStore.set("lang", lang === "en" ? "en" : "es", {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}
