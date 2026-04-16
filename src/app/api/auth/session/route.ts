import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AUTH_COOKIE } from "@/lib/auth/constants";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    accessToken?: string;
    maxAge?: number;
  };

  if (!body.accessToken || typeof body.maxAge !== "number") {
    return NextResponse.json({ message: "Paramètres invalides." }, { status: 400 });
  }

  const jar = await cookies();
  jar.set(AUTH_COOKIE, body.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: body.maxAge,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const jar = await cookies();
  jar.delete(AUTH_COOKIE);
  return NextResponse.json({ ok: true });
}
