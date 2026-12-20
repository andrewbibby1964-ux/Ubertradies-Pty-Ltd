import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const DURABLE_HOST = "app.ubertradies.site";
const APEX_HOSTS = new Set(["ubertradies.site", "www.ubertradies.site"]);
const STORAGE_ENV = [
  "DATABASE_URL",
  "POSTGRES_URL",
  "DATABASE_URL_UNPOOLED",
  "POSTGRES_URL_NON_POOLING",
  "POSTGRES_PRISMA_URL",
];

function hasPersistentStorage(): boolean {
  return STORAGE_ENV.some((name) => (process.env[name]?.trim() ?? "") !== "");
}

export function middleware(request: NextRequest) {
  if (process.env.VERCEL_ENV !== "production" || hasPersistentStorage()) {
    return NextResponse.next();
  }

  const host = request.headers.get("host")?.split(":")[0]?.toLowerCase() ?? "";
  if (!APEX_HOSTS.has(host)) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.protocol = "https:";
  url.hostname = DURABLE_HOST;
  url.port = "";
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
