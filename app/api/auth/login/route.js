import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { createSession, verifyPassword, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { email, password } = await request.json();
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || typeof password !== "string") {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const db = await getDb();
    const user = await db.collection("users").findOne({ email: cleanEmail });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const response = NextResponse.json({
      user: { id: user._id.toString(), name: user.name, email: user.email },
    });
    response.cookies.set(SESSION_COOKIE, createSession(user._id), sessionCookieOptions);
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Unable to log in. Check your server configuration." }, { status: 500 });
  }
}
