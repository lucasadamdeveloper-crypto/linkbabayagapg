import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getVisitCount, incrementVisitCount } from "@/lib/visits";

const VISIT_COOKIE_NAME = "babayaga_home_visit";
const VISIT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24; // 24h por visitante único
const BOT_USER_AGENT_REGEX =
  /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|curl|wget|python-requests|httpclient|preview|facebookexternalhit|whatsapp|telegrambot|discordbot/i;

export async function GET() {
  const stats = await getVisitCount();
  return NextResponse.json(stats, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=60",
    },
  });
}

export async function POST(request: Request) {
  const userAgent = request.headers.get("user-agent") ?? "";
  if (!userAgent || BOT_USER_AGENT_REGEX.test(userAgent)) {
    const stats = await getVisitCount();
    return NextResponse.json(
      { ...stats, counted: false },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const cookieStore = await cookies();
  const alreadyCounted = cookieStore.get(VISIT_COOKIE_NAME)?.value === "1";

  if (alreadyCounted) {
    const stats = await getVisitCount();
    return NextResponse.json(
      { ...stats, counted: false },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const stats = await incrementVisitCount();
  const response = NextResponse.json(
    { ...stats, counted: true },
    { headers: { "Cache-Control": "no-store" } }
  );

  response.cookies.set(VISIT_COOKIE_NAME, "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: VISIT_COOKIE_MAX_AGE_SECONDS,
    secure: process.env.NODE_ENV === "production",
  });

  return response;
}
