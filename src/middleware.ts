// middleware.ts

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const PUBLIC_PATHS = ["/login", "/"];

function decodeJWT(token: string) {
  try {
    const payload = token.split(".")[1];
    const decoded = JSON.parse(atob(payload));
    return decoded;
  } catch {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get("jwt-token")?.value;
  const path = request.nextUrl.pathname;

  const isPublicPath = PUBLIC_PATHS.includes(path);

  // Si NO hay token → permitir rutas públicas, bloquear privadas
  if (!token) {
    if (!isPublicPath) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  // Si hay token → verificar si está expirado
  const decoded = decodeJWT(token);
  const now = Math.floor(Date.now() / 1000);

  if (!decoded || decoded.exp < now) {
    // Token vencido → borrar cookie y enviar a login
    const res = NextResponse.redirect(new URL("/login", request.url));
    res.cookies.set("jwt-token", "", { expires: new Date(0) });
    return res;
  }

  // Si el token existe y es válido → no dejar entrar al login
  if (path === "/login") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
