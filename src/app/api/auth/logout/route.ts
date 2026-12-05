import { NextResponse } from "next/server";
import {
  clearSessionCookies,
  getCurrentSession,
  logoutEverywhere,
} from "@/lib/auth/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const session = await getCurrentSession();

  if (body?.everywhere && session) {
    await logoutEverywhere(session);
    return NextResponse.json({ ok: true, everywhere: true });
  }

  await clearSessionCookies();
  return NextResponse.json({ ok: true });
}
