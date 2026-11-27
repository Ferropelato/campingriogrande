import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(
  process.env.SESSION_SECRET ?? "dev-secret-change-in-production-32chars-min"
);

export async function middleware(req: NextRequest) {
  const token = req.cookies.get("session")?.value;

  if (!token) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const { payload } = await jwtVerify(token, secret);

    const ownerOnlyPaths = ["/admin/proveeduria/productos", "/admin/finanzas"];
    const ownerOnly = ownerOnlyPaths.some((p) =>
      req.nextUrl.pathname.startsWith(p)
    );
    if (ownerOnly && payload.role !== "DUENO") {
      return NextResponse.redirect(new URL("/admin/proveeduria/pos", req.url));
    }

    return NextResponse.next();
  } catch {
    const loginUrl = new URL("/login", req.url);
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: ["/admin/:path*"],
};
