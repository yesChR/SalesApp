import {NextResponse} from "next/server";
import type {NextRequest} from "next/server";

const PUBLICAS = ["/login", "/registro", "/recuperar"];

export function proxy(request: NextRequest) {
  const {pathname} = request.nextUrl;
  const tieneSesion = request.cookies.has("salesapp_session");
  const esPublica = PUBLICAS.some((p) => pathname.startsWith(p));

  if (!tieneSesion && !esPublica) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|.*\\..*).*)"],
};
