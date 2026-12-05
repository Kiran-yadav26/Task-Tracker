import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { createSession, hashPassword, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();

    if (cleanName.length < 2) {
      return NextResponse.json({ error: "Please enter your name (at least 2 characters)." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (typeof password !== "string" || password.length < 8) {
      return NextResponse.json({ error: "Password must contain at least 8 characters." }, { status: 400 });
    }

    const db = await getDb();
    const users = db.collection("users");
    await users.createIndex({ email: 1 }, { unique: true });
    const existing = await users.findOne({ email: cleanEmail });
    if (existing) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    let result;
    try {
      result = await users.insertOne({
        name: cleanName,
        email: cleanEmail,
        passwordHash,
        createdAt: new Date(),
      });
    } catch (insertError) {
      if (insertError.code === 11000) {
        return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
      }
      throw insertError;
    }

    const response = NextResponse.json({
      user: { id: result.insertedId.toString(), name: cleanName, email: cleanEmail },
    }, { status: 201 });
    response.cookies.set(SESSION_COOKIE, createSession(result.insertedId), sessionCookieOptions);
    return response;
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Unable to create your account. Check your server configuration." }, { status: 500 });
  }
}
