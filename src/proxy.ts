import { NextRequest, NextResponse } from "next/server";

export default function proxy(req: NextRequest) {
  const inviteCode = req.nextUrl.searchParams.get("invite_code")?.trim();

  if (inviteCode) {
    const res = NextResponse.next();
    res.cookies.set("invite_code", inviteCode, {
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)",
  ],
};
