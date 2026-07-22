import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

async function isValid(token?: string) {
  if (!token) return false;
  const secret = process.env.JWT_SECRET;
  if (!secret) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return true;
  } catch {
    return false;
  }
}

export async function proxy(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  const valid = await isValid(token);
  const { pathname } = req.nextUrl;

  const isAuthPage = pathname === "/login";
  const isDashboard = pathname.startsWith("/dashboard");

  // Rota protegida sem sessão -> login
  if (isDashboard && !valid) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Já logado tentando ver login -> dashboard
  if (isAuthPage && valid) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
